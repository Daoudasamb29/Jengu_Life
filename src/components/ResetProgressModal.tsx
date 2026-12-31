import { AlertTriangle, Check, Download, RotateCcw } from 'lucide-react';
import { ModalSheet } from './Overlays';

interface ResetProgressModalProps {
  open: boolean;
  onClose: () => void;
  onConfirmReset: () => void;
  onExportBackup: () => void;
}

export function ResetProgressModal({
  open,
  onClose,
  onConfirmReset,
  onExportBackup,
}: ResetProgressModalProps) {
  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title="Tout recommencer à zéro"
    >
      <div className="flex flex-col gap-4">
        <div className="rounded-[14px] bg-red-500/10 border border-red-500/25 p-3.5 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
          <p className="text-[13px] text-ink leading-relaxed">
            Cette action remet toute votre progression à zéro pour démarrer sur de
            nouvelles bases. Pensez à sauvegarder avant si vous voulez garder une
            trace.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-[14px] bg-surface-low border border-outline-soft/40 p-3.5 flex flex-col gap-2">
            <span className="text-[12px] font-semibold text-primary inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              Conservé
            </span>
            <ul className="text-[12px] text-ink-muted flex flex-col gap-1 leading-snug">
              <li>• Tâches à faire &amp; alarmes</li>
              <li>• Programmes &amp; thèmes</li>
              <li>• Profil (nom &amp; photo)</li>
              <li>• Réglages &amp; ville</li>
              <li>• Livres &amp; récompenses créées</li>
            </ul>
          </div>

          <div className="rounded-[14px] bg-surface-low border border-outline-soft/40 p-3.5 flex flex-col gap-2">
            <span className="text-[12px] font-semibold text-red-600 dark:text-red-400 inline-flex items-center gap-1.5">
              <RotateCcw className="w-3.5 h-3.5" />
              Remis à zéro
            </span>
            <ul className="text-[12px] text-ink-muted flex flex-col gap-1 leading-snug">
              <li>• XP, niveau (Niveau 1)</li>
              <li>• Série, record &amp; focus</li>
              <li>• Graphiques &amp; 6 domaines</li>
              <li>• Badges, lectures &amp; bilan</li>
              <li>• Cases cochées &amp; pages lues</li>
            </ul>
          </div>
        </div>

        <button
          type="button"
          onClick={onExportBackup}
          className="min-h-[44px] w-full px-4 rounded-full bg-surface-low hover:bg-surface-container border border-outline-soft/60 text-primary text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Sauvegarder d’abord (JSON)</span>
        </button>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] rounded-full bg-surface-low hover:bg-surface-container text-ink text-[14px] font-semibold transition-colors cursor-pointer"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirmReset();
              onClose();
            }}
            className="min-h-[46px] rounded-full bg-red-600 hover:bg-red-700 text-white text-[14px] font-semibold inline-flex items-center justify-center gap-1.5 shadow-sm transition-transform active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Confirmer</span>
          </button>
        </div>
      </div>
    </ModalSheet>
  );
}
