import {
  CheckCircle2,
  Copy,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
} from 'lucide-react';
import { useState } from 'react';
import { ModalSheet } from './Overlays';

interface InstallAppModalProps {
  open: boolean;
  onClose: () => void;
  isInstallable: boolean;
  isIOS: boolean;
  isInstalled: boolean;
  onNativeInstall: () => Promise<boolean>;
  onToast: (msg: string) => void;
}

export function InstallAppModal({
  open,
  onClose,
  isInstallable,
  isIOS,
  isInstalled,
  onNativeInstall,
  onToast,
}: InstallAppModalProps) {
  const [installing, setInstalling] = useState(false);

  const handleInstallClick = async () => {
    setInstalling(true);
    try {
      const accepted = await onNativeInstall();
      if (accepted) {
        onToast('Application installée sur votre appareil');
        onClose();
      }
    } finally {
      setInstalling(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      onToast('Lien copié dans le presse-papiers');
    } catch {
      onToast('Impossible de copier le lien');
    }
  };

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title="Installer sur mobile"
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-4 rounded-[18px] bg-surface-low p-4 border border-outline-soft/40">
          <img
            src="/pwa-192x192.png"
            alt="Icône de Sérénité & Élan"
            className="w-16 h-16 rounded-[16px] shadow-sm shrink-0 object-cover"
          />
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="font-headline text-[20px] font-semibold text-ink leading-tight">
              Sérénité &amp; Élan
            </span>
            <span className="text-[12px] text-ink-muted leading-snug">
              Accès rapide en plein écran depuis votre écran d’accueil, même hors ligne.
            </span>
          </div>
        </div>

        {isInstalled ? (
          <div className="flex items-center gap-3 rounded-[14px] bg-secondary-container text-on-secondary-container p-4 text-[13px] font-semibold">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>L’application est déjà installée sur cet appareil.</span>
          </div>
        ) : isInstallable ? (
          <button
            type="button"
            disabled={installing}
            onClick={handleInstallClick}
            className="min-h-[48px] w-full rounded-full bg-primary text-on-primary text-[15px] font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-95 cursor-pointer disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            <span>{installing ? 'Installation…' : 'Installer maintenant'}</span>
          </button>
        ) : (
          <div className="flex flex-col gap-3">
            {/* Guide iPhone / iPad */}
            <div
              className={`rounded-[16px] p-4 border flex flex-col gap-2.5 ${
                isIOS
                  ? 'bg-surface-variant/60 border-primary/40'
                  : 'bg-surface-low border-outline-soft/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-ink inline-flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-primary" />
                  <span>iPhone / iPad (Safari)</span>
                </span>
                {isIOS && (
                  <span className="text-[11px] font-semibold text-primary">
                    Votre appareil
                  </span>
                )}
              </div>
              <ol className="flex flex-col gap-2 text-[13px] text-ink-muted leading-snug">
                <li className="flex items-start gap-2">
                  <Share className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>
                    Touchez le bouton <strong className="text-ink">Partager</strong> dans la barre de Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <PlusSquare className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>
                    Choisissez <strong className="text-ink">Sur l’écran d’accueil</strong>, puis <strong className="text-ink">Ajouter</strong>.
                  </span>
                </li>
              </ol>
            </div>

            {/* Guide Android */}
            <div
              className={`rounded-[16px] p-4 border flex flex-col gap-2.5 ${
                !isIOS
                  ? 'bg-surface-variant/60 border-primary/40'
                  : 'bg-surface-low border-outline-soft/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-ink inline-flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-primary" />
                  <span>Android (Chrome / Edge)</span>
                </span>
              </div>
              <ol className="flex flex-col gap-2 text-[13px] text-ink-muted leading-snug">
                <li className="flex items-start gap-2">
                  <MoreVertical className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>
                    Ouvrez le menu <strong className="text-ink">⋮</strong> en haut à droite du navigateur.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Download className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>
                    Touchez <strong className="text-ink">Installer l’application</strong> ou <strong className="text-ink">Ajouter à l’écran d’accueil</strong>.
                  </span>
                </li>
              </ol>
            </div>

            <button
              type="button"
              onClick={handleCopyLink}
              className="min-h-[44px] w-full rounded-full bg-surface-low hover:bg-surface-container border border-outline-soft/50 text-primary text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>Copier le lien pour l’ouvrir sur mobile</span>
            </button>
          </div>
        )}
      </div>
    </ModalSheet>
  );
}
