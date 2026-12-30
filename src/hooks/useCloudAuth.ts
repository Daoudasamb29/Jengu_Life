import { onAuthStateChanged, type User } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { auth, logOut, signInWithGoogle } from '../lib/firebase';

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
      () => {
        setAuthReady(true);
      }
    );
    return unsubscribe;
  }, []);

  const signIn = useCallback(async (): Promise<User | null> => {
    setAuthError(null);
    setSigningIn(true);
    try {
      const result = await signInWithGoogle();
      return result.user;
    } catch (error: unknown) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError(null);
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          'La fenêtre de connexion Google a été bloquée. Autorisez les fenêtres contextuelles puis réessayez.'
        );
      } else {
        setAuthError('Connexion impossible pour le moment. Veuillez réessayer.');
      }
      return null;
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    try {
      await logOut();
    } catch {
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
