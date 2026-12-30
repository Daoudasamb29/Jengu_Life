import { onAuthStateChanged, type User } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import {
  auth,
  logOut,
  resolveGoogleRedirectResult,
  signInWithGoogle,
  signInWithGoogleRedirect,
} from '../lib/firebase';

function getFirebaseErrorCode(error: unknown): string {
  return typeof error === 'object' && error !== null && 'code' in error
    ? String((error as { code?: unknown }).code)
    : '';
}

function formatAuthError(error: unknown): string | null {
  const code = getFirebaseErrorCode(error);
  if (
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/cancelled-popup-request'
  ) {
    return null;
  }

  console.error('Firebase Auth error:', error);

  if (code === 'auth/unauthorized-domain') {
    const host =
      typeof window !== 'undefined' ? window.location.hostname : 'ce domaine';
    return `Le domaine « ${host} » n’est pas autorisé dans Firebase Console (Authentication → Settings → Authorized domains).`;
  }
  if (code === 'auth/operation-not-allowed') {
    return 'La connexion Google n’est pas activée dans Firebase Console (Authentication → Sign-in method).';
  }
  if (code === 'auth/configuration-not-found') {
    return 'Configuration Firebase Authentication introuvable sur ce projet.';
  }
  if (
    code === 'auth/invalid-api-key' ||
    code === 'auth/api-key-not-valid.-please-pass-a-valid-api-key.'
  ) {
    return 'Clé API Firebase invalide ou restreinte. Vérifiez la configuration du projet Firebase.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Erreur réseau lors de la connexion Google. Vérifiez votre connexion internet et réessayez.';
  }
  if (code === 'auth/account-exists-with-different-credential') {
    return 'Un compte existe déjà avec cette adresse e-mail via une autre méthode de connexion.';
  }
  if (code === 'auth/popup-blocked') {
    return 'La fenêtre de connexion Google a été bloquée. Autorisez les fenêtres contextuelles puis réessayez.';
  }
  if (code) {
    return `Connexion Google impossible (${code}).`;
  }
  return 'Connexion impossible pour le moment. Veuillez réessayer.';
}

export function useCloudAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (nextUser) => {
        setUser(nextUser);
        setAuthReady(true);
      },
      (err) => {
        console.error('Firebase auth state error:', err);
        setAuthReady(true);
      }
    );

    void resolveGoogleRedirectResult().catch((err) => {
      const msg = formatAuthError(err);
      if (msg) setAuthError(msg);
    });

    return unsubscribe;
  }, []);

  const signIn = useCallback(async (): Promise<User | null> => {
    setAuthError(null);
    setSigningIn(true);
    try {
      const result = await signInWithGoogle();
      return result.user;
    } catch (error: unknown) {
      const code = getFirebaseErrorCode(error);
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          await signInWithGoogleRedirect();
          return null;
        } catch (redirectError) {
          const msg = formatAuthError(redirectError);
          if (msg) setAuthError(msg);
          return null;
        }
      }

      const msg = formatAuthError(error);
      setAuthError(msg);
      return null;
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    try {
      await logOut();
    } catch (error) {
      console.error('Firebase sign-out error:', error);
      setAuthError('Impossible de vous déconnecter pour le moment.');
    }
  }, []);

  const clearError = useCallback(() => setAuthError(null), []);

  return {
    user,
    authReady,
    signingIn,
    authError,
    signIn,
    signOut,
    clearError,
  };
}
