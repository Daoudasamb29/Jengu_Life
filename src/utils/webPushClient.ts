import type { DailyTask } from '../types';

const PUSH_META_KEY = 'serenite_elan_push_meta_v1';

interface StoredPushMeta {
  endpoint: string;
  manageToken: string;
}

export interface PushAlarmPayload {
  id: string;
  title: string;
  prayer: string;
  durationMin: number;
  done: boolean;
  alarmEnabled: boolean;
  alarmTime: string;
}

export function isWebPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export function getDeviceTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export function serializeTaskAlarms(tasks: DailyTask[]): PushAlarmPayload[] {
  return tasks
    .filter((t) => Boolean(t.alarmTime))
    .slice(0, 150)
    .map((t) => ({
      id: t.id,
      title: t.title.slice(0, 200),
      prayer: t.prayer,
      durationMin: t.durationMin,
      done: t.done,
      alarmEnabled: Boolean(t.alarmEnabled),
      alarmTime: t.alarmTime as string,
    }));
}

function loadPushMeta(): StoredPushMeta | null {
  try {
    const raw = window.localStorage.getItem(PUSH_META_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredPushMeta>;
    if (
      typeof parsed.endpoint === 'string' &&
      parsed.endpoint &&
      typeof parsed.manageToken === 'string' &&
      parsed.manageToken
    ) {
      return { endpoint: parsed.endpoint, manageToken: parsed.manageToken };
    }
    return null;
  } catch {
    return null;
  }
}

function savePushMeta(meta: StoredPushMeta): void {
  try {
    window.localStorage.setItem(PUSH_META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage errors
  }
}

function clearPushMeta(): void {
  try {
    window.localStorage.removeItem(PUSH_META_KEY);
  } catch {
    // Ignore storage errors
  }
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function getActiveRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (!isWebPushSupported()) return null;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg) return null;
    if (reg.active) return reg;
    const ready = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 2500)),
    ]);
    return ready;
  } catch {
    return null;
  }
}

async function fetchVapidPublicKey(): Promise<string | null> {
  try {
    const res = await fetch('/api/push/public-key', { cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as { publicKey?: unknown };
    return typeof data.publicKey === 'string' && data.publicKey.trim()
      ? data.publicKey.trim()
      : null;
  } catch {
    return null;
  }
}

export async function getCurrentPushStatus(): Promise<boolean> {
  const reg = await getActiveRegistration();
  if (!reg) return false;
  try {
    const existing = await reg.pushManager.getSubscription();
    const meta = loadPushMeta();
    return Boolean(existing && meta && existing.endpoint === meta.endpoint);
  } catch {
    return false;
  }
}

export async function subscribeWebPush(tasks: DailyTask[]): Promise<{
  ok: boolean;
  reason?: 'unsupported' | 'no-sw' | 'failed';
}> {
  if (!isWebPushSupported() || Notification.permission !== 'granted') {
    return { ok: false, reason: 'unsupported' };
  }

  const reg = await getActiveRegistration();
  if (!reg) {
    return { ok: false, reason: 'no-sw' };
  }

  const publicKey = await fetchVapidPublicKey();
  if (!publicKey) {
    return { ok: false, reason: 'failed' };
  }

  try {
    let subscription = await reg.pushManager.getSubscription();
    if (!subscription) {
      subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });
    }

    const meta = loadPushMeta();
    const payload = {
      subscription: subscription.toJSON(),
      manageToken:
        meta && meta.endpoint === subscription.endpoint
          ? meta.manageToken
          : undefined,
      timezone: getDeviceTimezone(),
      enabled: true,
      alarms: serializeTaskAlarms(tasks),
    };

    let res = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.status === 409) {
      await subscription.unsubscribe().catch(() => {});
      clearPushMeta();
      const freshSub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });
      subscription = freshSub;
      res = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription: freshSub.toJSON(),
          timezone: getDeviceTimezone(),
          enabled: true,
          alarms: serializeTaskAlarms(tasks),
        }),
      });
    }

    if (!res.ok) {
      return { ok: false, reason: 'failed' };
    }

    const data = (await res.json()) as { manageToken?: unknown };
    if (typeof data.manageToken === 'string' && data.manageToken) {
      savePushMeta({
        endpoint: subscription.endpoint,
        manageToken: data.manageToken,
      });
      return { ok: true };
    }
    return { ok: false, reason: 'failed' };
  } catch {
    return { ok: false, reason: 'failed' };
  }
}

export async function syncWebPushAlarms(
  tasks: DailyTask[],
  enabled: boolean
): Promise<boolean> {
  const meta = loadPushMeta();
  if (!meta) return false;

  try {
    const res = await fetch('/api/push/sync', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        endpoint: meta.endpoint,
        manageToken: meta.manageToken,
        timezone: getDeviceTimezone(),
        enabled,
        alarms: serializeTaskAlarms(tasks),
      }),
    });

    if (res.status === 404 || res.status === 401) {
      clearPushMeta();
      if (enabled && Notification.permission === 'granted') {
        const resub = await subscribeWebPush(tasks);
        return resub.ok;
      }
      return false;
    }

    return res.ok;
  } catch {
    return false;
  }
}

export async function sendTestWebPush(): Promise<boolean> {
  const meta = loadPushMeta();
  if (!meta) return false;
  try {
    const res = await fetch('/api/push/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        endpoint: meta.endpoint,
        manageToken: meta.manageToken,
      }),
    });
    if (res.status === 404 || res.status === 410 || res.status === 401) {
      clearPushMeta();
      return false;
    }
    return res.ok;
  } catch {
    return false;
  }
}

export async function unsubscribeWebPush(): Promise<void> {
  const meta = loadPushMeta();
  if (meta) {
    await fetch('/api/push/unsubscribe', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        endpoint: meta.endpoint,
        manageToken: meta.manageToken,
      }),
    }).catch(() => {});
  }

  const reg = await getActiveRegistration();
  if (reg) {
    const existing = await reg.pushManager.getSubscription().catch(() => null);
    if (existing) {
      await existing.unsubscribe().catch(() => {});
    }
  }
  clearPushMeta();
}
