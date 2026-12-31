import {
  BookOpen,
  Brain,
  CheckCircle2,
  Circle,
  Dumbbell,
  FileSpreadsheet,
  Mic,
  PenLine,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { ModalSheet } from '../components/Overlays';
import type {
  DailyTask,
  DomainName,
  FocusLaunchPreset,
  PrayerName,
  ProgramDay,
} from '../types';
import {
  extractDurationMinutes,
  mapDomainToFocusMode,
  normalizeTextKey,
} from '../utils/helpers';
import {
  getCurrentWeekDayNumbers,
  getIsoWeekNumber,
  getWeekDayIndex,
  useDeviceDate,
} from '../utils/dates';

interface ProgrammeScreenProps {
  programDays: ProgramDay[];
  selectedDayIndex: number;
  tasks: DailyTask[];
  onSelectDay: (dayIndex: number) => void;
  onToggleChallenge: (dayIndex: number, challengeId: string) => boolean;
  onResetChallenges: (dayIndex?: number) => number;
  onOpenFullReset: () => void;
  onUpdateChallengeTitle: (dayIndex: number, challengeId: string, title: string) => void;
  onAddChallengeToToday: (domain: DomainName, title: string, prayer: PrayerName) => void;
  onApplyDayToToday: (dayIndex: number) => number;
  onLaunchFocus: (preset: FocusLaunchPreset) => void;
  onOpenImportModal: () => void;
  onToast: (msg: string) => void;
}

function DomainIcon({ domain }: { domain: DomainName }) {
  switch (domain) {
    case 'Spirituel':
      return <Sparkles className="w-5 h-5" />;
    case 'Corps':
      return <Dumbbell className="w-5 h-5" />;
    case 'Mental':
      return <Brain className="w-5 h-5" />;
    case 'Parole & Confiance':
      return <Mic className="w-5 h-5" />;
    case 'Lecture':
      return <BookOpen className="w-5 h-5" />;
    case 'Création':
    default:
      return <PenLine className="w-5 h-5" />;
  }
}

export function ProgrammeScreen({
  programDays,
  selectedDayIndex,
  tasks,
  onSelectDay,
  onToggleChallenge,
  onResetChallenges,
  onOpenFullReset,
  onUpdateChallengeTitle,
  onAddChallengeToToday,
  onApplyDayToToday,
  onLaunchFocus,
  onOpenImportModal,
  onToast,
}: ProgrammeScreenProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [justCompletedId, setJustCompletedId] = useState<string | null>(null);
  const deviceDate = useDeviceDate();
  const isoWeek = getIsoWeekNumber(deviceDate);
  const weekDayNumbers = getCurrentWeekDayNumbers(deviceDate);
  const todayWeekIndex = getWeekDayIndex(deviceDate);
  const currentDay = programDays[selectedDayIndex] || programDays[todayWeekIndex] || programDays[0];
  const currentDayNumber = weekDayNumbers[currentDay.dayIndex] ?? currentDay.dayNumber;
  const doneCount = currentDay.challenges.filter((c) => c.done).length;
  const totalDoneCount = programDays.reduce(
    (sum, day) => sum + day.challenges.filter((c) => c.done).length,
    0
  );
  const todayTaskKeys = new Set(tasks.map((t) => normalizeTextKey(t.title)));
  const missingInTodayCount = currentDay.challenges.filter(
    (c) => !todayTaskKeys.has(normalizeTextKey(c.title))
  ).length;

  const suggestPrayer = (domain: DomainName): PrayerName => {
    if (domain === 'Spirituel') return 'Fajr';
    if (domain === 'Corps') return 'Asr';
    if (domain === 'Mental') return 'Maghrib';
    return 'Dhuhr';
  };

  return (
    <div className="flex flex-col gap-6">
      {/* En-tête */}
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold tracking-wide text-secondary">
            Semaine {isoWeek} · 6 domaines
          </span>
          <h1 className="font-headline text-[34px] lg:text-[40px] leading-[1.12] font-semibold text-ink">
            Programme
          </h1>
          <p className="text-[14px] lg:text-[15px] text-ink-muted">
            Un thème par jour et un défi concret par domaine.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenImportModal}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-surface-lowest text-primary border border-outline-soft/60 hover:bg-surface-low text-[12px] font-semibold transition-colors active:scale-95 whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 shrink-0" />
            <span>Import Excel</span>
          </button>

          <button
            type="button"
            onClick={() => setEditOpen(true)}
            aria-label="Personnaliser le programme"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-lowest text-primary border border-outline-soft/60 hover:bg-surface-low transition-colors active:scale-95 shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Sélecteur des 7 jours */}
      <section
        aria-label="Jours de la semaine"
        className="rounded-[22px] bg-surface-lowest p-3 border border-outline-soft/40 shadow-sm"
      >
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {programDays.map((day) => {
            const isSelected = day.dayIndex === selectedDayIndex;
            const isToday = day.dayIndex === todayWeekIndex;
            const dayNumber = weekDayNumbers[day.dayIndex] ?? day.dayNumber;
            const dayDone = day.challenges.filter((c) => c.done).length;
            return (
              <button
                key={day.dayIndex}
                type="button"
                onClick={() => onSelectDay(day.dayIndex)}
                aria-pressed={isSelected}
                aria-current={isToday ? 'date' : undefined}
                className={`relative flex flex-col items-center gap-1 py-2.5 px-1 rounded-[14px] transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-primary text-on-primary shadow-sm'
                    : isToday
                    ? 'bg-secondary-container/70 text-on-secondary-container hover:bg-secondary-container'
                    : 'text-ink-muted hover:bg-surface-low'
                }`}
              >
                <span className="text-[12px] font-semibold">{day.shortLabel}</span>
                <span className="font-mono text-[14px] font-semibold tabular-nums">
                  {dayNumber}
                </span>
                <span
                  className={`text-[10px] font-mono tabular-nums leading-none ${
                    isSelected
                      ? 'text-on-primary/80'
                      : isToday
                      ? 'text-on-secondary-container/80'
                      : 'text-ink-muted/75'
                  }`}
                >
                  {dayDone}/{day.challenges.length}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Thème du jour */}
      <article
        key={`theme-${currentDay.dayIndex}`}
        className="rounded-[22px] bg-primary-container text-white p-6 shadow-sm flex flex-col gap-4 animate-card-enter card-hover"
      >
        <header className="flex items-center justify-between gap-3">
          <span className="text-[12px] font-semibold tracking-wide text-on-primary-container">
            {currentDay.themeLabel}
          </span>
          <span className="px-3 py-1 rounded-full bg-white/20 text-white text-[12px] font-semibold tabular-nums">
            {doneCount} / {currentDay.challenges.length}
          </span>
        </header>
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-[24px] lg:text-[26px] font-semibold text-white">
            {currentDay.themeTitle}
          </h2>
          <p className="text-[14px] text-on-primary-container leading-relaxed">
            {currentDay.themeSubtitle}
          </p>
        </div>
        <footer className="flex items-center justify-between gap-3 pt-1 flex-wrap">
          <button
            type="button"
            onClick={() => {
              const added = onApplyDayToToday(currentDay.dayIndex);
              onToast(
                added > 0
                  ? `${added} défi(s) de ${currentDay.shortLabel} ajouté(s) à Aujourd'hui`
                  : `Tous les défis de ${currentDay.shortLabel} sont déjà dans Aujourd'hui`
              );
            }}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-4 rounded-full bg-white text-[#260491] text-[13px] font-semibold transition-transform active:scale-95 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>
              {missingInTodayCount > 0
                ? `Appliquer ${currentDay.shortLabel} à Aujourd'hui (${missingInTodayCount})`
                : `${currentDay.shortLabel} synchronisé avec Aujourd'hui`}
            </span>
          </button>
        </footer>
      </article>

      {/* Liste des 6 défis par domaine */}
      <section aria-label="Défis par domaine" className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="font-headline text-[24px] font-semibold text-ink">
            Défis des 6 domaines
          </h2>
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-lowest border border-outline-soft/60 text-ink-muted hover:text-primary hover:bg-surface-low text-[12px] font-semibold transition-colors active:scale-95 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Recommencer</span>
          </button>
        </div>

        <div
          key={`grid-${currentDay.dayIndex}`}
          className="grid grid-cols-1 lg:grid-cols-2 gap-3.5"
        >
          {currentDay.challenges.map((challenge, idx) => {
            const inToday = todayTaskKeys.has(normalizeTextKey(challenge.title));
            const focusDuration = extractDurationMinutes(challenge.title, 15);
            return (
              <article
                key={challenge.id}
                style={{ animationDelay: `${idx * 40}ms` }}
                className={`rounded-[20px] bg-surface-lowest p-4 border border-outline-soft/40 flex items-center justify-between gap-3 animate-card-enter card-hover ${
                  justCompletedId === challenge.id ? 'animate-task-success' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    const becameDone = onToggleChallenge(currentDay.dayIndex, challenge.id);
                    if (becameDone) {
                      setJustCompletedId(challenge.id);
                      window.setTimeout(() => {
                        setJustCompletedId((prev) => (prev === challenge.id ? null : prev));
                      }, 750);
                    }
                    onToast(becameDone ? 'Défi validé · +10 pts' : 'Défi remis en attente');
                  }}
                  className="flex items-center gap-3.5 flex-1 text-left min-w-0 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-[14px] bg-surface-variant text-primary inline-flex items-center justify-center shrink-0">
                    <DomainIcon domain={challenge.domain} />
                  </span>
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-[12px] font-semibold text-primary">
                      {challenge.domain}
                    </span>
                    <span
                      className={`text-[14px] leading-snug ${
                        challenge.done ? 'line-through text-ink-muted' : 'text-ink font-medium'
                      }`}
                    >
                      {challenge.title}
                    </span>
                  </div>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  {!challenge.done && (
                    <button
                      type="button"
                      onClick={() =>
                        onLaunchFocus({
                          mode: mapDomainToFocusMode(challenge.domain),
                          durationSec: focusDuration * 60,
                          taskTitle: challenge.title,
                        })
                      }
                      aria-label={`Lancer Focus (${focusDuration} min) pour ${challenge.title}`}
                      className="w-9 h-9 rounded-full inline-flex items-center justify-center bg-surface-low hover:bg-secondary-container text-primary transition-colors cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </button>
                  )}

                  {!challenge.done && (
                    <button
                      type="button"
                      onClick={() =>
                        onAddChallengeToToday(
                          challenge.domain,
                          challenge.title,
                          suggestPrayer(challenge.domain)
                        )
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        inToday
                          ? 'bg-surface-variant text-primary'
                          : 'bg-surface-low hover:bg-surface-container text-primary'
                      }`}
                    >
                      {inToday ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                      <span>{inToday ? 'Lié' : 'Jour'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      const becameDone = onToggleChallenge(currentDay.dayIndex, challenge.id);
                      if (becameDone) {
                        setJustCompletedId(challenge.id);
                        window.setTimeout(() => {
                          setJustCompletedId((prev) => (prev === challenge.id ? null : prev));
                        }, 750);
                      }
                      onToast(becameDone ? 'Défi validé · +10 pts' : 'Défi remis en attente');
                    }}
                    aria-label={`Basculer ${challenge.domain}`}
                    className="w-9 h-9 inline-flex items-center justify-center rounded-full cursor-pointer"
                  >
                    {challenge.done ? (
                      <CheckCircle2 className="w-5 h-5 text-primary fill-primary/15 animate-pop" />
                    ) : (
                      <Circle className="w-5 h-5 text-ink-muted hover:text-primary" />
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Modale d'édition du programme du jour */}
      <ModalSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={`Personnaliser · ${currentDay.shortLabel} ${currentDayNumber}`}
      >
        <div className="flex flex-col gap-3.5">
          {currentDay.challenges.map((challenge) => (
            <div key={challenge.id} className="flex flex-col gap-1">
              <label
                htmlFor={`edit-${challenge.id}`}
                className="text-[12px] font-semibold text-primary"
              >
                {challenge.domain}
              </label>
              <input
                id={`edit-${challenge.id}`}
                type="text"
                value={challenge.title}
                onChange={(e) =>
                  onUpdateChallengeTitle(currentDay.dayIndex, challenge.id, e.target.value)
                }
                className="rounded-[12px] border border-outline-soft bg-surface-canvas px-3.5 py-2.5 text-[14px] text-ink focus:border-primary focus:outline-none"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              setEditOpen(false);
              onToast('Programme enregistré sur l’appareil');
            }}
            className="min-h-[48px] rounded-full bg-primary text-on-primary text-[15px] font-semibold mt-1 cursor-pointer"
          >
            Enregistrer les défis
          </button>
        </div>
      </ModalSheet>

      {/* Modale Recommencer les challenges sans supprimer le programme */}
      <ModalSheet
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Recommencer les défis"
      >
        <div className="flex flex-col gap-4">
          <p className="text-[14px] text-ink-muted leading-relaxed">
            Tous vos programmes, thèmes et titres de défis restent{' '}
            <strong className="text-ink font-semibold">intacts</strong>. Seules les cases
            validées seront décochées (ainsi que leurs tâches liées dans Aujourd&apos;hui)
            et votre historique de points est conservé.
          </p>

          {totalDoneCount === 0 ? (
            <div className="rounded-[14px] bg-surface-low p-4 text-[13px] font-medium text-ink-muted text-center">
              Aucun défi n&apos;est actuellement coché : tout est déjà prêt à recommencer.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                disabled={doneCount === 0}
                onClick={() => {
                  const count = onResetChallenges(currentDay.dayIndex);
                  setResetOpen(false);
                  if (count > 0) {
                    onToast(
                      `${count} défi(s) de ${currentDay.shortLabel} remis à zéro · programme conservé`
                    );
                  }
                }}
                className="min-h-[48px] w-full px-4 rounded-full bg-surface-low hover:bg-surface-container border border-outline-soft/60 text-primary text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>
                  Recommencer {currentDay.shortLabel} {currentDayNumber} ({doneCount})
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const count = onResetChallenges(undefined);
                  setResetOpen(false);
                  if (count > 0) {
                    onToast(
                      `${count} défi(s) de la semaine remis à zéro · programme conservé`
                    );
                  }
                }}
                className="min-h-[48px] w-full px-4 rounded-full bg-primary text-on-primary text-[14px] font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-95 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>Recommencer toute la semaine ({totalDoneCount})</span>
              </button>
            </div>
          )}

          <div className="pt-3 border-t border-outline-soft/40 flex flex-col gap-2">
            <span className="text-[12px] font-semibold text-ink-muted">
              Nouveau départ complet
            </span>
            <button
              type="button"
              onClick={() => {
                setResetOpen(false);
                onOpenFullReset();
              }}
              className="min-h-[46px] w-full px-4 rounded-full bg-red-500/10 hover:bg-red-500/15 border border-red-500/25 text-red-600 dark:text-red-400 text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>Tout recommencer à zéro</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setResetOpen(false)}
            className="min-h-[44px] w-full rounded-full bg-transparent hover:bg-surface-low text-ink-muted text-[14px] font-semibold transition-colors cursor-pointer"
          >
            Annuler
          </button>
        </div>
      </ModalSheet>
    </div>
  );
}
