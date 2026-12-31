import crypto from 'crypto';
import { eq } from 'drizzle-orm';
import * as webpush from 'web-push';
import { db } from '../db/index.ts';
import {
  pushConfig,
  pushSubscriptions,
  type PushAlarmTask,
} from '../db/schema.ts';

const VAPID_ROW_KEY = 'vapid';
const ALARM_WINDOW_MINUTES = 2;
const SCHEDULER_INTERVAL_MS = 20_000;
const TEST_COOLDOWN_MS = 5_000;

const ALLOWED_PUSH_HOST_SUFFIXES = [
  'fcm.googleapis.com',
  'android.googleapis.com',
  'updates.push.services.mozilla.com',
  'push.services.mozilla.com',
  'updates-autopush.stage.mozaws.net',
  'notify.windows.com',
  'push.apple.com',
];

const BASE64URL_RE = /^[A-Za-z0-9_-]+$/;
const HHMM_RE = /^([01]?\d|2[0-3]):([0-5]\d)$/;

let cachedVapidPublicKey: string | null = null;
let vapidInitPromise: Promise<string> | null = null;
let schedulerTimer: NodeJS.Timeout | null = null;
let isTicking = false;
const lastTestSentByEndpoint = new Map<string, number>();

export interface ValidatedPushSubscription {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export function hashManageToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function generateManageToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function verifyManageToken(token: string, expectedHash: string): boolean {
  if (!token || typeof token !== 'string' || !expectedHash) return false;
  const actualBuf = Buffer.from(hashManageToken(token), 'hex');
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function isAllowedPushHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower === '169.254.169.254' ||
    /^\d{1,3}(\.\d{1,3}){3}$/.test(lower)
  ) {
    return false;
  }
  return ALLOWED_PUSH_HOST_SUFFIXES.some(
    (allowed) => lower === allowed || lower.endsWith(`.${allowed}`)
  );
}

export function validatePushEndpoint(endpoint: unknown): string | null {
  if (typeof endpoint !== 'string') return null;
  const trimmed = endpoint.trim();
  if (!trimmed || trimmed.length > 2048) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
    return null;
  }
  if (!isAllowedPushHost(parsed.hostname)) {
    return null;
  }
  return parsed.toString();
}

export function validatePushSubscription(
  input: unknown
): ValidatedPushSubscription | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const raw = input as {
    endpoint?: unknown;
    keys?: { p256dh?: unknown; auth?: unknown };
  };
  const endpoint = validatePushEndpoint(raw.endpoint);
  if (!endpoint) return null;
  const p256dh = raw.keys?.p256dh;
  const auth = raw.keys?.auth;
  if (
    typeof p256dh !== 'string' ||
    p256dh.length < 40 ||
    p256dh.length > 256 ||
    !BASE64URL_RE.test(p256dh)
  ) {
    return null;
  }
  if (
    typeof auth !== 'string' ||
    auth.length < 16 ||
    auth.length > 128 ||
    !BASE64URL_RE.test(auth)
  ) {
    return null;
  }
  return { endpoint, p256dh, auth };
}

export function sanitizeTimezone(input: unknown): string {
  if (typeof input !== 'string' || !input.trim() || input.length > 64) {
    return 'UTC';
  }
  const candidate = input.trim();
  try {
    Intl.DateTimeFormat('en-GB', { timeZone: candidate });
    return candidate;
  } catch {
    return 'UTC';
  }
}

export function sanitizeAlarms(input: unknown): PushAlarmTask[] | null {
  if (input === undefined) return [];
  if (!Array.isArray(input) || input.length > 150) return null;
  const sanitized: PushAlarmTask[] = [];
  for (const item of input) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
    const t = item as Partial<PushAlarmTask>;
    if (
      typeof t.id !== 'string' ||
      !t.id.trim() ||
      t.id.length > 100 ||
      typeof t.title !== 'string' ||
      t.title.length > 200 ||
      typeof t.prayer !== 'string' ||
      t.prayer.length > 32 ||
      typeof t.alarmTime !== 'string' ||
      !HHMM_RE.test(t.alarmTime.trim()) ||
      typeof t.done !== 'boolean' ||
      typeof t.alarmEnabled !== 'boolean' ||
      typeof t.durationMin !== 'number' ||
      !Number.isFinite(t.durationMin) ||
      t.durationMin < 0 ||
      t.durationMin > 1440
    ) {
      continue;
    }
    const [hh, mm] = t.alarmTime.trim().split(':');
    sanitized.push({
      id: t.id.trim(),
      title: t.title.trim().slice(0, 200),
      prayer: t.prayer.trim().slice(0, 32),
      durationMin: Math.round(t.durationMin),
      done: t.done,
      alarmEnabled: t.alarmEnabled,
      alarmTime: `${hh.padStart(2, '0')}:${mm}`,
    });
  }
  return sanitized;
}

function resolveVapidSubject(): string {
  const envSubject = process.env['VAPID_SUBJECT']?.trim();
  if (
    envSubject &&
    (envSubject.startsWith('mailto:') || envSubject.startsWith('https://'))
  ) {
    return envSubject;
  }
  const appUrl = process.env['APP_URL']?.trim();
  if (appUrl && appUrl.startsWith('https://')) {
    return appUrl;
  }
  return 'mailto:notifications@serenite-elan.app';
}

export async function ensureVapidConfigured(): Promise<string> {
  if (cachedVapidPublicKey) return cachedVapidPublicKey;
  if (vapidInitPromise) return vapidInitPromise;

  vapidInitPromise = (async () => {
    const envPublic = process.env['VAPID_PUBLIC_KEY']?.trim();
    const envPrivate = process.env['VAPID_PRIVATE_KEY']?.trim();
    const subject = resolveVapidSubject();

    if (envPublic && envPrivate) {
      webpush.setVapidDetails(subject, envPublic, envPrivate);
      cachedVapidPublicKey = envPublic;
      return envPublic;
    }

    const existing = await db
      .select({
        publicKey: pushConfig.publicKey,
        privateKey: pushConfig.privateKey,
      })
      .from(pushConfig)
      .where(eq(pushConfig.key, VAPID_ROW_KEY))
      .limit(1);

    if (existing[0]) {
      webpush.setVapidDetails(
        subject,
        existing[0].publicKey,
        existing[0].privateKey
      );
      cachedVapidPublicKey = existing[0].publicKey;
      return existing[0].publicKey;
    }

    const generated = webpush.generateVAPIDKeys();
    await db
      .insert(pushConfig)
      .values({
        key: VAPID_ROW_KEY,
        publicKey: generated.publicKey,
        privateKey: generated.privateKey,
      })
      .onConflictDoNothing({ target: pushConfig.key });

    const stored = await db
      .select({
        publicKey: pushConfig.publicKey,
        privateKey: pushConfig.privateKey,
      })
      .from(pushConfig)
      .where(eq(pushConfig.key, VAPID_ROW_KEY))
      .limit(1);

    const active = stored[0] ?? generated;
    webpush.setVapidDetails(subject, active.publicKey, active.privateKey);
    cachedVapidPublicKey = active.publicKey;
    return active.publicKey;
  })();

  try {
    return await vapidInitPromise;
  } catch (err) {
    vapidInitPromise = null;
    throw err;
  }
}

export function canSendTestPush(endpoint: string): boolean {
  const now = Date.now();
  const prev = lastTestSentByEndpoint.get(endpoint) ?? 0;
  if (now - prev < TEST_COOLDOWN_MS) return false;
  lastTestSentByEndpoint.set(endpoint, now);
  if (lastTestSentByEndpoint.size > 1000) {
    for (const [k, ts] of lastTestSentByEndpoint) {
      if (now - ts > TEST_COOLDOWN_MS * 4) lastTestSentByEndpoint.delete(k);
    }
  }
  return true;
}

export async function sendWebPushPayload(
  sub: ValidatedPushSubscription,
  payload: { title: string; body: string; tag: string; url?: string }
): Promise<{ ok: boolean; expired: boolean }> {
  await ensureVapidConfigured();
  try {
    await webpush.sendNotification(
      {
        endpoint: sub.endpoint,
        keys: { p256dh: sub.p256dh, auth: sub.auth },
      },
      JSON.stringify({
        title: payload.title.slice(0, 120),
        body: payload.body.slice(0, 240),
        tag: payload.tag.slice(0, 120),
        url: payload.url && payload.url.startsWith('/') ? payload.url : '/',
      }),
      { TTL: 300, urgency: 'high' }
    );
    return { ok: true, expired: false };
  } catch (err) {
    const statusCode =
      typeof err === 'object' && err !== null && 'statusCode' in err
        ? Number((err as { statusCode?: unknown }).statusCode)
        : 0;
    if (statusCode === 404 || statusCode === 410) {
      return { ok: false, expired: true };
    }
    console.error('Web Push delivery failed with status:', statusCode || 'unknown');
    return { ok: false, expired: false };
  }
}

function getLocalDateAndMinutes(
  now: Date,
  timezone: string
): { todayKey: string; currentMinutes: number } {
  const safeTz = sanitizeTimezone(timezone);
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: safeTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);

  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== 'literal') map[part.type] = part.value;
  }
  const todayKey = `${map['year']}-${map['month']}-${map['day']}`;
  const hour = Number(map['hour'] ?? '0');
  const minute = Number(map['minute'] ?? '0');
  return { todayKey, currentMinutes: hour * 60 + minute };
}

function parseMinutes(hhmm: string): number | null {
  const match = hhmm.match(HHMM_RE);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export async function runPushSchedulerTick(): Promise<void> {
  if (isTicking) return;
  isTicking = true;

  try {
    const rows = await db
      .select()
      .from(pushSubscriptions)
      .where(eq(pushSubscriptions.enabled, true));

    if (rows.length === 0) return;

    const now = new Date();
    for (const row of rows) {
      const alarms = Array.isArray(row.alarmsJson) ? row.alarmsJson : [];
      if (alarms.length === 0) continue;

      const { todayKey, currentMinutes } = getLocalDateAndMinutes(
        now,
        row.timezone
      );
      const prevFired = Array.isArray(row.firedKeysJson) ? row.firedKeysJson : [];
      const firedToday = new Set(
        prevFired.filter(
          (k): k is string => typeof k === 'string' && k.startsWith(`${todayKey}|`)
        )
      );

      let didChange = firedToday.size !== prevFired.length;
      let sentAny = false;
      let expired = false;

      for (const task of alarms) {
        if (task.done || !task.alarmEnabled || !task.alarmTime) continue;
        const alarmMinutes = parseMinutes(task.alarmTime);
        if (alarmMinutes === null) continue;
        const diff = currentMinutes - alarmMinutes;
        if (diff < 0 || diff > ALARM_WINDOW_MINUTES) continue;

        const firedKey = `${todayKey}|${task.id}|${task.alarmTime}`;
        if (firedToday.has(firedKey)) continue;

        const result = await sendWebPushPayload(
          { endpoint: row.endpoint, p256dh: row.p256dh, auth: row.auth },
          {
            title: `Rappel · ${task.prayer}`,
            body: `${task.title} (${task.durationMin} min)`,
            tag: `task-alarm-${task.id}-${task.alarmTime}`,
            url: '/',
          }
        );

        if (result.expired) {
          expired = true;
          break;
        }
        if (result.ok) {
          firedToday.add(firedKey);
          didChange = true;
          sentAny = true;
        }
      }

      if (expired) {
        await db
          .delete(pushSubscriptions)
          .where(eq(pushSubscriptions.id, row.id));
        continue;
      }

      if (didChange) {
        await db
          .update(pushSubscriptions)
          .set({
            firedKeysJson: [...firedToday].slice(-100),
            ...(sentAny ? { lastSentAt: now } : {}),
            updatedAt: now,
          })
          .where(eq(pushSubscriptions.id, row.id));
      }
    }
  } catch (err) {
    console.error('Push scheduler tick failed:', err);
  } finally {
    isTicking = false;
  }
}

export function startPushScheduler(): void {
  if (schedulerTimer) return;
  void ensureVapidConfigured().catch((err) => {
    console.error('Initial VAPID setup deferred:', err instanceof Error ? err.message : err);
  });
  setTimeout(() => {
    void runPushSchedulerTick();
  }, 5_000);
  schedulerTimer = setInterval(() => {
    void runPushSchedulerTick();
  }, SCHEDULER_INTERVAL_MS);
}
