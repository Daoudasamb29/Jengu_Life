import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import type { AppState } from '../types';
import { authFetch, db, usesCustomFirebaseProject } from './firebase';

const explicitBackend = import.meta.env.VITE_CLOUD_BACKEND?.trim().toLowerCase();

export const isFirestoreCloudEnabled =
  explicitBackend === 'firestore' ||
  (explicitBackend !== 'api' && usesCustomFirebaseProject);

function stripUndefined<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export async function loadCloudState(
  uid: string
): Promise<Partial<AppState> | null> {
  if (isFirestoreCloudEnabled) {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const data = snap.data() as { state?: unknown };
    if (data.state && typeof data.state === 'object') {
      return data.state as Partial<AppState>;
    }
    return null;
  }

  const res = await authFetch('/api/state');
  if (!res.ok) {
    throw new Error('Impossible de récupérer vos données.');
  }
  const data = (await res.json()) as {
    state: Partial<AppState> | null;
  };
  return data.state && typeof data.state === 'object' ? data.state : null;
}

export async function saveCloudState(
  uid: string,
  state: AppState,
  options?: { keepalive?: boolean }
): Promise<void> {
  if (isFirestoreCloudEnabled) {
    const ref = doc(db, 'users', uid);
    await setDoc(
      ref,
      {
        state: stripUndefined(state),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return;
  }

  const body = JSON.stringify({ state });
  const res = await authFetch('/api/state', {
    method: 'PUT',
    body,
    keepalive: options?.keepalive ? body.length < 60_000 : false,
  });
  if (!res.ok) {
    throw new Error('Sauvegarde refusée.');
  }
}
