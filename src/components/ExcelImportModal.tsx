import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
} from 'lucide-react';
import type { ChangeEvent, DragEvent } from 'react';
import { useRef, useState } from 'react';
import type { DailyTask, ProgramDay } from '../types';
import {
  downloadCurrentPlanningExcel,
  downloadPrefilledCsvTemplate,
  downloadPrefilledExcelTemplate,
  parsePlanningFile,
  type ImportParseResult,
  type ImportedChallenge,
  type ImportedDailyTask,
} from '../utils/planningSpreadsheet';
import { ModalSheet } from './Overlays';

interface ExcelImportModalProps {
  open: boolean;
  onClose: () => void;
  tasks: DailyTask[];
  programDays: ProgramDay[];
  onConfirmImport: (
    newTasks: ImportedDailyTask[],
    newChallenges: ImportedChallenge[]
  ) => void;
  onToast: (msg: string) => void;
}

export function ExcelImportModal({
  open,
  onClose,
  tasks,
  programDays,
  onConfirmImport,
  onToast,
}: ExcelImportModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [preview, setPreview] = useState<ImportParseResult | null>(null);

  const resetState = () => {
    setFileName(null);
    setPreview(null);
    setParsing(false);
    setDragging(false);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const processFile = async (file: File) => {
    setParsing(true);
    setFileName(file.name);
    const parsed = await parsePlanningFile(file, tasks, programDays);
    setPreview(parsed);
    setParsing(false);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void processFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void processFile(file);
  };

  const totalToAdd = preview
    ? preview.newTasks.length + preview.newChallenges.length
    : 0;
  const totalDuplicates = preview
    ? preview.duplicateTasksCount + preview.duplicateChallengesCount
    : 0;

  return (
    <ModalSheet
      open={open}
      onClose={handleClose}
      title="Import Excel / CSV"
    >
      <div className="flex flex-col gap-5">
        {/* Étape 1 : Modèles pré-remplis */}
        <section className="flex flex-col gap-2.5">
          <div className="flex flex-col gap-0.5">
            <h4 className="text-[13px] font-semibold text-ink">
              1. Télécharger un modèle pré-rempli
            </h4>
            <p className="text-[12px] text-ink-muted leading-relaxed">
              Le classeur Excel inclut 3 onglets prêts à modifier : une journée
              type, la semaine complète (7 × 6 domaines) et le guide des valeurs.
            </p>
          </div>

          <button
            type="button"
            onClick={async () => {
              await downloadPrefilledExcelTemplate();
              onToast('Modèle Excel pré-rempli téléchargé');
            }}
            className="min-h-[44px] w-full px-4 rounded-full bg-primary text-on-primary text-[13px] font-semibold inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Modèle pré-rempli Excel (.xlsx)</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={async () => {
                await downloadCurrentPlanningExcel(tasks, programDays);
                onToast('Planning actuel exporté en Excel');
              }}
              className="min-h-[44px] px-3 rounded-full bg-surface-low text-primary border border-outline-soft/60 text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-surface-container transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0" />
              <span className="truncate">Mon planning (.xlsx)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                downloadPrefilledCsvTemplate();
                onToast('Modèle CSV téléchargé');
              }}
              className="min-h-[44px] px-3 rounded-full bg-surface-low text-ink border border-outline-soft/60 text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-surface-container transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span className="truncate">Modèle CSV (.csv)</span>
            </button>
          </div>
        </section>

        {/* Étape 2 : Charger le fichier complété */}
        <section className="flex flex-col gap-2.5 pt-3 border-t border-outline-soft/30">
          <h4 className="text-[13px] font-semibold text-ink">
            2. Importer votre fichier rempli
          </h4>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`rounded-[16px] border border-dashed p-5 text-center flex flex-col items-center gap-2.5 transition-colors ${
              dragging
                ? 'border-primary bg-secondary-container/40'
                : 'border-outline-soft bg-surface-low'
            }`}
          >
            <Upload className="w-5 h-5 text-primary" />
            <div className="flex flex-col gap-0.5">
              <span className="text-[13px] font-semibold text-ink">
                {parsing
                  ? 'Lecture en cours…'
                  : fileName || 'Glissez un fichier .xlsx, .xls ou .csv'}
              </span>
              <span className="text-[12px] text-ink-muted">
                Ajout sans suppression · Doublons exacts ignorés
              </span>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[40px] px-4 rounded-full bg-surface-lowest border border-outline-soft/60 text-primary text-[12px] font-semibold hover:bg-surface-container transition-colors cursor-pointer"
            >
              Choisir un fichier
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </section>

        {/* Étape 3 : Aperçu avant validation */}
        {preview && (
          <section className="flex flex-col gap-3 pt-3 border-t border-outline-soft/30">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-[12px] bg-surface-low p-2.5">
                <span className="font-mono text-[16px] font-semibold text-primary tabular-nums block">
                  +{preview.newTasks.length}
                </span>
                <span className="text-[11px] font-medium text-ink-muted">
                  Objectifs jour
                </span>
              </div>
              <div className="rounded-[12px] bg-surface-low p-2.5">
                <span className="font-mono text-[16px] font-semibold text-primary tabular-nums block">
                  +{preview.newChallenges.length}
                </span>
                <span className="text-[11px] font-medium text-ink-muted">
                  Défis semaine
                </span>
              </div>
              <div className="rounded-[12px] bg-surface-low p-2.5">
                <span className="font-mono text-[16px] font-semibold text-ink-muted tabular-nums block">
                  {totalDuplicates}
                </span>
                <span className="text-[11px] font-medium text-ink-muted">
                  Doublons ignorés
                </span>
              </div>
            </div>

            {preview.newTasks.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-ink">
                  Aperçu objectifs du jour
                </span>
                <ul className="max-h-28 overflow-y-auto flex flex-col gap-1 pr-1">
                  {preview.newTasks.slice(0, 8).map((t, idx) => (
                    <li
                      key={`${t.title}-${idx}`}
                      className="flex items-center justify-between gap-2 text-[12px] bg-surface-low rounded-[10px] px-3 py-1.5"
                    >
                      <span className="text-ink truncate flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span className="truncate">{t.title}</span>
                      </span>
                      <span className="font-mono text-[11px] text-ink-muted shrink-0 tabular-nums">
                        {t.prayer} · {t.durationMin}m
                      </span>
                    </li>
                  ))}
                  {preview.newTasks.length > 8 && (
                    <li className="text-[11px] text-ink-muted px-2">
                      + {preview.newTasks.length - 8} autre(s) objectif(s)
                    </li>
                  )}
                </ul>
              </div>
            )}

            {preview.newChallenges.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-ink">
                  Aperçu défis semaine
                </span>
                <ul className="max-h-28 overflow-y-auto flex flex-col gap-1 pr-1">
                  {preview.newChallenges.slice(0, 8).map((c, idx) => (
                    <li
                      key={`${c.title}-${idx}`}
                      className="flex items-center justify-between gap-2 text-[12px] bg-surface-low rounded-[10px] px-3 py-1.5"
                    >
                      <span className="text-ink truncate flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span className="truncate">{c.title}</span>
                      </span>
                      <span className="font-mono text-[11px] text-ink-muted shrink-0">
                        {c.dayLabel} · {c.domain}
                      </span>
                    </li>
                  ))}
                  {preview.newChallenges.length > 8 && (
                    <li className="text-[11px] text-ink-muted px-2">
                      + {preview.newChallenges.length - 8} autre(s) défi(s)
                    </li>
                  )}
                </ul>
              </div>
            )}

            {preview.errors.length > 0 && (
              <div className="rounded-[12px] bg-surface-low border border-outline-soft/60 p-3 flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
                  <AlertCircle className="w-4 h-4 text-primary shrink-0" />
                  <span>
                    {preview.errors.length} ligne(s) ignorée(s) à vérifier
                  </span>
                </div>
                <ul className="max-h-24 overflow-y-auto text-[11px] text-ink-muted flex flex-col gap-1">
                  {preview.errors.slice(0, 6).map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                  {preview.errors.length > 6 && (
                    <li>+ {preview.errors.length - 6} autre(s) message(s)</li>
                  )}
                </ul>
              </div>
            )}

            <button
              type="button"
              disabled={totalToAdd === 0}
              onClick={() => {
                onConfirmImport(preview.newTasks, preview.newChallenges);
                handleClose();
              }}
              className="min-h-[48px] w-full rounded-full bg-primary text-on-primary text-[15px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer hover:opacity-95 transition-opacity"
            >
              {totalToAdd > 0
                ? `Ajouter au planning (${totalToAdd})`
                : 'Aucun nouvel élément à ajouter'}
            </button>
          </section>
        )}
      </div>
    </ModalSheet>
  );
}
