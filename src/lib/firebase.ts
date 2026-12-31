import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import exampleFirebaseConfig from '../../firebase-applet-config.example.json';

type FirebaseClientConfig = {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
};

const localFirebaseConfigs = import.meta.glob<FirebaseClientConfig>(
  '../../firebase-applet-config.json',
  { eager: true, import: 'default' }
);
const defaultFirebaseConfig: FirebaseClientConfig =
  localFirebaseConfigs['../../firebase-applet-config.json'] ?? exampleFirebaseConfig;

const envProjectId = import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim();
const envApiKey = import.meta.env.VITE_FIREBASE_API_KEY?.trim();

export const usesCustomFirebaseProject = Boolean(envProjectId && envApiKey);

const firebaseConfig = usesCustomFirebaseProject
  ? {
      apiKey: envApiKey,
      authDomain:
        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() ||
        `${envProjectId}.firebaseapp.com`,
      projectId: envProjectId,
      storageBucket:
        import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() ||
        `${envProjectId}.firebasestorage.app`,
      messagingSenderId:
        import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
      appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '',
    }
  : defaultFirebaseConfig;

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleAuthProvider = new GoogleAuthProvider();

export const signInWithGoogle = () => signInWithPopup(auth, googleAuthProvider);
export const signInWithGoogleRedirect = () => signInWithRedirect(auth, googleAuthProvider);
export const resolveGoogleRedirectResult = () => getRedirectResult(auth);
export const logOut = () => signOut(auth);

export async function authFetch(
  input: string,
  init: RequestInit = {}
): Promise<Response> {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Utilisateur non connecté.');
  }
  const token = await user.getIdToken();
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(input, { ...init, headers });
}
