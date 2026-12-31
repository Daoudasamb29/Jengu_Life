import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Dumbbell,
  Plus,
  Timer,
  Wind,
} from 'lucide-react';
import { useState } from 'react';
import { FOCUS_MODES } from '../data/seedData';
import type { FocusModeId, FocusSessionLog } from '../types';
import { formatHours } from '../utils/helpers';
import { useDeviceDate } from '../utils/dates';
import { getLocalDateKey } from '../utils/notifications';
import { ModalSheet } from './Overlays';

interface TimeTrackingCardProps {
  focusMinutesByMode: Record<FocusModeId, number>;
  focusSessions: FocusSessionLog[];
  onAddManualSession: (minutes: number, mode: FocusModeId, note?: string) => void;
  onToast: (msg: string) => void;
}

const MODE_ORDER: FocusModeId[] = ['travail', 'sport', 'respiration', 'lecture'];
const QUICK_MINUTES = [10, 20, 30, 45];

function ModeIcon({ mode, className = 'w-4 h-4' }: { mode: FocusModeId; className?: string }) {
  switch (mode) {
    case 'travail':
      return <Timer className={className} />;
    case 'sport':
      return <Dumbbell className={className} />;
    case 'respiration':
      return <Wind className={className} />;
    case 'lecture':
    default:
      return <BookOpen className={className} />;
  }
}

function formatDurationCompact(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  return formatHours(minutes);
}

function formatSessionDate(iso: string, todayKey: string, dateKey: string): string {
  if (dateKey === todayKey) {
    try {
      const d = new Date(iso);
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      return `Aujourd’hui · ${hh}:${mm}`;
    } catch {
      return 'Aujourd’hui';
    }
  }
  const parts = dateKey.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}`;
  }
  return dateKey;
}

export function TimeTrackingCard({
  focusMinutesByMode,
  focusSessions,
  onAddManualSession,
  onToast,
}: TimeTrackingCardProps) {
  const [scope, setScope] = useState<'total' | 'aujourdhui'>('total');
  const [showHistory, setShowHistory] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const [manualMode, setManualMode] = useState<FocusModeId>('travail');
  const [manualMinutes, setManualMinutes] = useState(20);
  const [manualNote, setManualNote] = useState('');

  const deviceDate = useDeviceDate();
  const todayKey = getLocalDateKey(deviceDate);

  const todayTotals: Record<FocusModeId, number> = {
    travail: 0,
    sport: 0,
    respiration: 0,
    lecture: 0,
  };
  for (const session of focusSessions) {
    if (session.dateKey === todayKey) {
      todayTotals[session.mode] = (todayTotals[session.mode] || 0) + session.minutes;
    }
  }

  const activeTotals = scope === 'aujourdhui' ? todayTotals : focusMinutesByMode;
  const sumMinutes = MODE_ORDER.reduce(
    (acc, m) => acc + (activeTotals[m] || 0),
    0
  );
  const maxMinutes = Math.max(
    1,
    ...MODE_ORDER.map((m) => activeTotals[m] || 0)
  );

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const safeMin = Math.max(1, Math.min(480, Math.round(Number(manualMinutes) || 0)));
    if (!safeMin) return;
    onAddManualSession(safeMin, manualMode, manualNote.trim() || undefined);
    onToast(`+${safeMin} min ajoutées en ${FOCUS_MODES[manualMode].label}`);
    setManualNote('');
    setManualMinutes(20);
    setAddOpen(false);
  };

  const recentSessions = focusSessions.slice(0, 6);

  return (
    <section
      aria-label="Temps par activité"
      className="rounded-[22px] bg-surface-lowest p-6 shadow-sm border border-outline-soft/40 flex flex-col gap-5"
    >
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <h2 className="text-[18px] font-semibold text-ink">
              Temps par activité
            </h2>
          </div>
          <span className="font-mono text-[14px] font-semibold text-primary tabular-nums">
            {sumMinutes === 0
              ? '0 min enregistrée'
              : `${formatDurationCompact(sumMinutes)} ${
                  scope === 'aujourdhui' ? 'aujourd’hui' : 'au total'
                }`}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div
            role="tablist"
            aria-label="Période des temps"
            className="inline-flex p-1 rounded-full bg-surface-container border border-outline-soft/40 gap-1"
          >
            <button
              role="tab"
              type="button"
              aria-selected={scope === 'aujourdhui'}
              onClick={() => setScope('aujourdhui')}
              className={`px-3 py-1 rounded-full text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                scope === 'aujourdhui'
                  ? 'bg-primary text-on-primary'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Jour
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={scope === 'total'}
              onClick={() => setScope('total')}
              className={`px-3 py-1 rounded-full text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                scope === 'total'
                  ? 'bg-primary text-on-primary'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Total
            </button>
          </div>

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajouter</span>
          </button>
        </div>
      </div>

      {/* Répartition des 4 catégories */}
      <div className="flex flex-col gap-3.5">
        {MODE_ORDER.map((mode, idx) => {
          const mins = activeTotals[mode] || 0;
          const pct = sumMinutes > 0 ? Math.round((mins / maxMinutes) * 100) : 0;
          return (
            <div key={mode} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-[14px] font-medium text-ink">
                  <span className="w-7 h-7 rounded-[9px] bg-surface-low text-primary inline-flex items-center justify-center shrink-0">
                    <ModeIcon mode={mode} className="w-4 h-4" />
                  </span>
                  <span>{FOCUS_MODES[mode].label}</span>
                </span>
                <span
                  className={`font-mono text-[13px] font-semibold tabular-nums ${
                    mins > 0 ? 'text-primary' : 'text-ink-muted'
                  }`}
                >
                  {formatDurationCompact(mins)}
                </span>
              </div>
              <div className="h-2 rounded-full bg-surface-container overflow-hidden">
                <div
                  style={{
                    width: `${mins === 0 ? 0 : Math.max(4, pct)}%`,
                    animationDelay: `${idx * 50}ms`,
                  }}
                  className="h-full rounded-full bg-primary transition-all duration-300 animate-bar-x"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* État vide ou historique récent */}
      {recentSessions.length === 0 ? (
        <div className="rounded-[14px] bg-surface-low p-3.5 text-[12px] text-ink-muted flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-primary shrink-0" />
          <span>
            Lance une session dans <strong>Focus</strong> ou clique sur{' '}
            <strong>Ajouter</strong> pour suivre tes heures d’entraînement, travail et
            lecture.
          </span>
        </div>
      ) : (
        <div className="pt-3 border-t border-outline-soft/40 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="flex items-center justify-between text-[12px] font-semibold text-primary cursor-pointer"
          >
            <span>Dernières sessions enregistrées ({focusSessions.length})</span>
            {showHistory ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          {showHistory && (
            <div className="flex flex-col divide-y divide-outline-soft/25">
              {recentSessions.map((session) => (
                <div
                  key={session.id}
                  className="py-2 first:pt-1 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-[9px] bg-surface-low text-primary inline-flex items-center justify-center shrink-0">
                      <ModeIcon mode={session.mode} className="w-3.5 h-3.5" />
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[13px] font-medium text-ink truncate">
                        {session.note || FOCUS_MODES[session.mode].label}
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        {FOCUS_MODES[session.mode].label} ·{' '}
                        {formatSessionDate(
                          session.recordedAt,
                          todayKey,
                          session.dateKey
                        )}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-[13px] font-semibold text-primary tabular-nums whitespace-nowrap">
                    +{session.minutes} min
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modale d'ajout manuel */}
      <ModalSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Ajouter un temps"
      >
        <form onSubmit={handleManualSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold text-ink">Catégorie</span>
            <div className="grid grid-cols-2 gap-2">
              {MODE_ORDER.map((m) => {
                const selected = manualMode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setManualMode(m)}
                    className={`min-h-[44px] px-3 rounded-[14px] border text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-low text-ink border-outline-soft/50 hover:text-primary'
                    }`}
                  >
                    <ModeIcon mode={m} className="w-4 h-4" />
                    <span>{FOCUS_MODES[m].label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="manual-duration" className="text-[13px] font-semibold text-ink">
              Durée (minutes)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_MINUTES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setManualMinutes(preset)}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-semibold tabular-nums transition-colors cursor-pointer ${
                    manualMinutes === preset
                      ? 'bg-secondary-container text-on-secondary-container'
                      : 'bg-surface-low text-ink-muted hover:text-ink'
                  }`}
                >
                  {preset} min
                </button>
              ))}
            </div>
            <input
              id="manual-duration"
              type="number"
              min={1}
              max={480}
              required
              value={manualMinutes}
              onChange={(e) => setManualMinutes(Number(e.target.value))}
              className="rounded-[12px] border border-outline-soft bg-surface-canvas px-4 py-2.5 text-[14px] font-mono tabular-nums text-ink focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="manual-note" className="text-[13px] font-semibold text-ink">
              Détail (optionnel)
            </label>
            <input
              id="manual-note"
              type="text"
              maxLength={60}
              value={manualNote}
              onChange={(e) => setManualNote(e.target.value)}
              placeholder="Ex. Entraînement, chapitre 3, dossier..."
              className="rounded-[12px] border border-outline-soft bg-surface-canvas px-4 py-2.5 text-[14px] text-ink focus:border-primary focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="min-h-[48px] rounded-full bg-primary text-on-primary text-[15px] font-semibold transition-transform active:scale-95 cursor-pointer"
          >
            Enregistrer +{Math.max(1, Math.min(480, Math.round(Number(manualMinutes) || 0)))} min
          </button>
        </form>
      </ModalSheet>
    </section>
  );
}
