import { Check, Flame } from 'lucide-react';
import { useState } from 'react';
import { TimeTrackingCard } from '../components/TimeTrackingCard';
import { DOMAIN_LIST } from '../data/seedData';
import type {
  DailyTask,
  DomainName,
  FocusModeId,
  FocusSessionLog,
  ProgramDay,
} from '../types';
import { getWeekDayIndex, useDeviceDate } from '../utils/dates';

interface ProgresScreenProps {
  streakDays: number;
  bestStreak: number;
  tasks: DailyTask[];
  programDays: ProgramDay[];
  weeklyHistory: number[];
  monthlyHistory: number[];
  domainBaseStats: Record<DomainName, number>;
  focusMinutesByMode: Record<FocusModeId, number>;
  focusSessions: FocusSessionLog[];
  sundayNote: string;
  onAddManualSession: (minutes: number, mode: FocusModeId, note?: string) => void;
  onUpdateSundayNote: (note: string) => void;
  onToast: (msg: string) => void;
}

const WEEK_LABELS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const MONTH_LABELS = ['Sem. 1', 'Sem. 2', 'Sem. 3', 'Sem. 4'];

export function ProgresScreen({
  streakDays,
  bestStreak,
  tasks,
  programDays,
  weeklyHistory,
  monthlyHistory,
  domainBaseStats,
  focusMinutesByMode,
  focusSessions,
  sundayNote,
  onAddManualSession,
  onUpdateSundayNote,
  onToast,
}: ProgresScreenProps) {
  const [period, setPeriod] = useState<'semaine' | 'mois'>('semaine');
  const [selectedBar, setSelectedBar] = useState<number | null>(null);
  const [showSundayDetails, setShowSundayDetails] = useState(false);
  const [draftNote, setDraftNote] = useState(sundayNote);

  const deviceDate = useDeviceDate();
  const todayWeekIndex = getWeekDayIndex(deviceDate);

  // Sync today's completion live with the real device weekday
  const doneCount = tasks.filter((t) => t.done).length;
  const todayPct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;
  const todayValidated = todayPct >= 70;

  const liveWeekly = weeklyHistory.map((val, idx) =>
    idx === todayWeekIndex ? todayPct : val
  );

  const activeData = period === 'semaine' ? liveWeekly : monthlyHistory;
  const activeLabels = period === 'semaine' ? WEEK_LABELS : MONTH_LABELS;
  const avgPct = Math.round(
    activeData.reduce((acc, v) => acc + v, 0) / Math.max(1, activeData.length)
  );

  // Blend base domain stats slightly with today's completed challenges/tasks
  const todayChallenges = programDays[todayWeekIndex]?.challenges ?? [];
  const domainStats = DOMAIN_LIST.map((domain) => {
    const base = domainBaseStats[domain] ?? 70;
    const ch = todayChallenges.find((c) => c.domain === domain);
    const taskForDomain = tasks.find((t) => t.domain === domain);
    let score = base;
    if (ch?.done) score += 2;
    if (taskForDomain?.done) score += 2;
    return {
      domain,
      pct: Math.min(100, Math.max(0, score)),
    };
  }).sort((a, b) => b.pct - a.pct);

  const topDomain = domainStats[0];
  const focusDomain = domainStats[domainStats.length - 1];

  return (
    <div className="flex flex-col gap-6">
      {/* En-tête */}
      <header className="flex flex-col gap-1">
        <span className="text-[12px] font-semibold tracking-wide text-secondary">
          Constance · Seuil 70 %
        </span>
        <h1 className="font-headline text-[34px] lg:text-[40px] leading-[1.12] font-semibold text-ink">
          Progrès
        </h1>
        <p className="text-[14px] lg:text-[15px] text-ink-muted">
          Rater un jour n&apos;efface rien. Ta régularité se construit sur la durée.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 flex flex-col gap-6">
          {/* Carte Série de jours */}
          <section
            aria-label="Série de jours"
            className="rounded-[22px] bg-surface-lowest p-6 shadow-sm border border-outline-soft/40 flex flex-col gap-5"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold tracking-wide text-secondary">
                  Série actuelle
                </span>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="font-headline text-[30px] font-semibold text-primary tabular-nums leading-none">
                    {streakDays} jours
                  </span>
                  <span className="text-[12px] font-semibold text-ink-muted tabular-nums">
                    Record : {bestStreak} j
                  </span>
                </div>
              </div>
              <span className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container inline-flex items-center justify-center shrink-0">
                <Flame className="w-6 h-6 fill-current animate-flame" />
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center">
              {WEEK_LABELS.map((letter, idx) => {
                const isToday = idx === todayWeekIndex;
                const completed = isToday ? todayValidated : liveWeekly[idx] >= 70;
                return (
                  <div key={idx} className="flex flex-col items-center gap-1.5">
                    <span
                      className={`w-9 h-9 rounded-full inline-flex items-center justify-center transition-colors ${
                        completed
                          ? isToday
                            ? 'bg-primary-container text-white ring-2 ring-secondary-container'
                            : 'bg-primary text-on-primary'
                          : isToday
                          ? 'bg-secondary-container text-on-secondary-container font-mono text-[13px] font-semibold'
                          : 'bg-surface-container text-ink-muted font-mono text-[14px]'
                      }`}
                    >
                      {completed ? (
                        <Check className="w-4 h-4" strokeWidth={2.6} />
                      ) : (
                        '·'
                      )}
                    </span>
                    <span
                      className={`text-[12px] font-semibold ${
                        isToday ? 'text-primary' : 'text-ink-muted'
                      }`}
                    >
                      {letter}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Graphique Semaine & Mois */}
          <section
            aria-label="Graphique de progression"
            className="rounded-[22px] bg-surface-lowest p-6 shadow-sm border border-outline-soft/40 flex flex-col gap-5"
          >
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex flex-col gap-0.5">
                <h2 className="text-[18px] font-semibold text-ink">Régularité</h2>
                <span className="font-mono text-[14px] font-semibold text-primary tabular-nums">
                  {selectedBar !== null
                    ? `${activeLabels[selectedBar]} : ${activeData[selectedBar]} %`
                    : period === 'semaine'
                    ? `${avgPct} % en moyenne`
                    : `${avgPct} % sur 30 jours`}
                </span>
              </div>

              <div
                role="tablist"
                aria-label="Période"
                className="inline-flex p-1 rounded-full bg-surface-container border border-outline-soft/40 gap-1"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={period === 'semaine'}
                  onClick={() => {
                    setPeriod('semaine');
                    setSelectedBar(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    period === 'semaine'
                      ? 'bg-primary text-on-primary'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  Semaine
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={period === 'mois'}
                  onClick={() => {
                    setPeriod('mois');
                    setSelectedBar(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    period === 'mois'
                      ? 'bg-primary text-on-primary'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  Mois
                </button>
              </div>
            </div>

            <div
              key={period}
              className="relative h-44 flex items-end justify-between gap-2 sm:gap-3 pt-6"
            >
              {/* Ligne repère 70 % */}
              <div
                aria-hidden="true"
                className="absolute left-0 right-0 bottom-[calc(26px+(100%-50px)*0.7)] border-t border-dashed border-secondary/60 pointer-events-none flex justify-end"
              >
                <span className="text-[11px] font-semibold text-secondary -mt-4 bg-surface-lowest px-1 tabular-nums">
                  70 %
                </span>
              </div>

              {activeData.map((value, idx) => {
                const isHighlight =
                  (period === 'semaine' && idx === todayWeekIndex) ||
                  (period === 'mois' && idx === 3);
                const isSelected = selectedBar === idx;
                const meetsGoal = value >= 70;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setSelectedBar((prev) => (prev === idx ? null : idx))
                    }
                    className="flex-1 h-full flex flex-col items-center justify-end gap-2 group cursor-pointer"
                    aria-label={`${activeLabels[idx]} : ${value} pourcent`}
                  >
                    <div className="relative w-full h-full flex items-end justify-center">
                      <div
                        style={{
                          height: `${value === 0 ? 4 : Math.max(8, value)}%`,
                          animationDelay: `${idx * 45}ms`,
                        }}
                        className={`w-full ${
                          period === 'semaine' ? 'max-w-[26px]' : 'max-w-[44px]'
                        } rounded-t-[8px] transition-all duration-300 animate-bar-y ${
                          isSelected
                            ? 'bg-lavender-accent'
                            : isHighlight
                            ? 'bg-primary-container'
                            : meetsGoal
                            ? 'bg-primary'
                            : 'bg-surface-variant'
                        }`}
                      />
                    </div>
                    <span
                      className={`text-[12px] font-semibold whitespace-nowrap ${
                        isHighlight || isSelected ? 'text-primary' : 'text-ink-muted'
                      }`}
                    >
                      {activeLabels[idx]}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div className="lg:col-span-6 flex flex-col gap-6">
          {/* Temps par activité (Travail, Sport, Respire, Lecture) */}
          <TimeTrackingCard
            focusMinutesByMode={focusMinutesByMode}
            focusSessions={focusSessions}
            onAddManualSession={onAddManualSession}
            onToast={onToast}
          />

          {/* Équilibre entre domaines */}
          <section
            aria-label="Équilibre entre domaines"
            className="rounded-[22px] bg-surface-lowest p-6 shadow-sm border border-outline-soft/40 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[18px] font-semibold text-ink">
                Équilibre des 6 domaines
              </h2>
              <span className="text-[12px] font-semibold text-ink-muted">
                7 derniers jours
              </span>
            </div>

            <div className="flex flex-col gap-3.5">
              {domainStats.map(({ domain, pct }, idx) => (
                <div key={domain} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] text-ink font-medium">{domain}</span>
                    <span
                      className={`font-mono text-[14px] font-semibold tabular-nums ${
                        pct >= 70 ? 'text-primary' : 'text-ink-muted'
                      }`}
                    >
                      {pct} %
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-surface-container overflow-hidden">
                    <div
                      style={{
                        width: `${pct}%`,
                        animationDelay: `${idx * 55}ms`,
                      }}
                      className={`h-full rounded-full transition-all duration-300 animate-bar-x ${
                        pct >= 70 ? 'bg-primary' : 'bg-secondary/70'
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Bilan du dimanche */}
          <article className="rounded-[22px] bg-primary-container text-white p-6 shadow-sm flex flex-col gap-4">
            <header className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold tracking-wide text-on-primary-container">
                Bilan du dimanche
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[12px] font-semibold">
                Prêt
              </span>
            </header>

            <div className="flex flex-col gap-1.5">
              <h2 className="font-headline text-[24px] font-semibold text-white">
                {topDomain.pct === 0 && avgPct === 0
                  ? 'Nouveau départ prêt'
                  : 'Une semaine solide et apaisée'}
              </h2>
              <p className="text-[14px] text-on-primary-container leading-relaxed">
                {topDomain.pct === 0 && avgPct === 0
                  ? 'Accomplis tes premières actions de la semaine pour voir apparaître tes points forts et tes progrès ici.'
                  : `Point fort : ${topDomain.domain} (${topDomain.pct} %). Pour la semaine prochaine, garde ${focusDomain.domain} à 5 min par jour.`}
              </p>
            </div>

            {showSundayDetails && (
              <div className="rounded-[14px] bg-black/20 p-4 flex flex-col gap-2.5">
                <label
                  htmlFor="sunday-note-input"
                  className="text-[12px] font-semibold text-white"
                >
                  Note enregistrée
                </label>
                <textarea
                  id="sunday-note-input"
                  rows={3}
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  className="w-full rounded-[10px] bg-white/10 border border-white/20 px-3 py-2 text-[14px] text-white placeholder:text-white/60 focus:outline-none focus:border-white/50 resize-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateSundayNote(draftNote.trim());
                      onToast('Note du dimanche enregistrée');
                    }}
                    className="px-4 py-1.5 rounded-full bg-white text-[#260491] text-[12px] font-semibold cursor-pointer"
                  >
                    Enregistrer
                  </button>
                </div>
              </div>
            )}

            <footer>
              <button
                type="button"
                onClick={() => {
                  setDraftNote(sundayNote);
                  setShowSundayDetails((v) => !v);
                }}
                className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-[#E4DFFF] text-[#260491] text-[14px] font-semibold transition-transform active:scale-95 cursor-pointer"
              >
                {showSundayDetails ? 'Masquer le bilan' : 'Lire le bilan complet'}
              </button>
            </footer>
          </article>
        </div>
      </div>
    </div>
  );
}
