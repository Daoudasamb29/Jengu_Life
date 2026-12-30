import type { User } from 'firebase/auth';
import { Cloud, LogOut } from 'lucide-react';

interface GoogleAccountCardProps {
  user: User | null;
  authReady: boolean;
  signingIn: boolean;
  error: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function GoogleAccountCard({
  user,
  authReady,
  signingIn,
  error,
  onSignIn,
  onSignOut,
}: GoogleAccountCardProps) {
  return (
    <section
      aria-label="Compte Google"
      className="rounded-[22px] bg-surface-lowest p-6 shadow-sm border border-outline-soft/40 flex flex-col gap-4 card-hover"
    >
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 rounded-[12px] bg-surface-variant text-primary inline-flex items-center justify-center shrink-0">
          <Cloud className="w-5 h-5" />
        </span>
        <div className="flex flex-col gap-0.5 min-w-0">
          <h2 className="text-[18px] font-semibold text-ink leading-tight">
            {user ? 'Compte connecté' : 'Sauvegarde sur tous vos appareils'}
          </h2>
          <p className="text-[13px] text-ink-muted leading-snug">
            {user
              ? 'Vos tâches, votre programme, vos progrès et votre profil sont sauvegardés sur votre compte.'
              : 'Connectez votre compte Google pour conserver et retrouver toutes vos données partout.'}
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-[12px] bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 px-3.5 py-2.5 text-[13px] font-medium"
        >
          {error}
        </div>
      )}

      {!authReady ? (
        <div className="h-11 rounded-full bg-surface-low animate-pulse" />
      ) : user ? (
        <div className="flex items-center justify-between gap-3 pt-1 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || user.email || 'Compte Google'}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-outline-soft/50 shrink-0"
              />
            ) : (
              <span className="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container text-[13px] font-semibold inline-flex items-center justify-center shrink-0">
                {(user.email || 'G')[0].toUpperCase()}
              </span>
            )}
            <div className="flex flex-col min-w-0">
              {user.displayName && (
                <span className="text-[13px] font-semibold text-ink truncate">
                  {user.displayName}
                </span>
              )}
              <span className="text-[12px] text-ink-muted truncate">
                {user.email}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="min-h-[40px] px-4 rounded-full bg-surface-low hover:bg-surface-container text-ink text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>Se déconnecter</span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onSignIn}
          disabled={signingIn}
          className="min-h-[48px] w-full rounded-full bg-primary text-on-primary text-[14px] font-semibold inline-flex items-center justify-center gap-2.5 shadow-sm transition-transform active:scale-[0.98] disabled:opacity-60 cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="w-6 h-6 rounded-full bg-white text-[#4285F4] font-bold text-[13px] inline-flex items-center justify-center shrink-0"
          >
            G
          </span>
          <span>
            {signingIn ? 'Connexion en cours…' : 'Continuer avec Google'}
          </span>
        </button>
      )}
    </section>
  );
}
