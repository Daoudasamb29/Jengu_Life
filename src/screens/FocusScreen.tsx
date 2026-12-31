import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Handshake,
  Pause,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Timer,
  Vibrate,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { HabitGuideCard } from '../components/HabitGuideCard';
import {
  FRIENDS_PRINCIPLES,
  FRIENDS_PRINCIPLES_NOTE,
  POWER_LAWS,
  POWER_LAWS_NOTE,
  getLocalDayNumber,
} from '../data/powerLaws';
import { FOCUS_MODES } from '../data/seedData';
import type {
  DailyTask,
  DomainName,
  FocusLaunchPreset,
  FocusModeId,
  PrayerName,
} from '../types';
import { formatHours, formatTimer, playGentleChime } from '../utils/helpers';

interface FocusScreenProps {
  totalFocusMinutes: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  readWisdomPowerIds: string[];
  readWisdomFriendsIds: string[];
  readHabitChapterIds: string[];
  lastHabitChapterIndex: number;
  tasks: DailyTask[];
  launchPreset: FocusLaunchPreset | null;
  onClearLaunchPreset: () => void;
  onCompleteSession: (minutes: number, mode: FocusModeId, note?: string) => void;
  onToggleSound: () => void;
  onToggleVibration: () => void;
  onMarkWisdomRead: (entryId: string, kind: 'power' | 'friends') => boolean;
  onMarkHabitChapterRead: (chapterId: string) => boolean;
  onChangeHabitChapterIndex: (index: number) => void;
  onAddHabitExerciseToToday: (payload: {
    title: string;
    domain: DomainName;
    prayer: PrayerName;
    durationMin: number;
  }) => boolean;
  onToast: (msg: string) => void;
}

const TIMER_RADIUS = 70;
const TIMER_CIRCUMFERENCE = 2 * Math.PI * TIMER_RADIUS;

export function FocusScreen({
  totalFocusMinutes,
  soundEnabled,
  vibrationEnabled,
  readWisdomPowerIds,
  readWisdomFriendsIds,
  readHabitChapterIds,
  lastHabitChapterIndex,
  tasks,
  launchPreset,
  onClearLaunchPreset,
  onCompleteSession,
  onToggleSound,
  onToggleVibration,
  onMarkWisdomRead,
  onMarkHabitChapterRead,
  onChangeHabitChapterIndex,
  onAddHabitExerciseToToday,
  onToast,
}: FocusScreenProps) {
  const [mode, setMode] = useState<FocusModeId>('travail');
  const [presetIdx, setPresetIdx] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(FOCUS_MODES.travail.presets[0].seconds);
  const [remainingSeconds, setRemainingSeconds] = useState(
    FOCUS_MODES.travail.presets[0].seconds
  );
  const [customCue, setCustomCue] = useState<string | null>(null);
  const [customBadge, setCustomBadge] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [statusText, setStatusText] = useState<'Prêt' | 'En cours' | 'En pause' | 'Terminé'>(
    'Prêt'
  );
  const [todayDayNumber, setTodayDayNumber] = useState<number>(() => getLocalDayNumber());
  const [dayOffset, setDayOffset] = useState(0);
  const [wisdomTab, setWisdomTab] = useState<'quotidien' | 'habitudes'>('quotidien');

  const completionHandledRef = useRef(false);
  const endTimeRef = useRef<number | null>(null);

  // Auto-advance to the next law when local midnight passes
  useEffect(() => {
    const syncDay = () => {
      const current = getLocalDayNumber();
      setTodayDayNumber((prev) => (prev === current ? prev : current));
    };
    const intervalId = window.setInterval(syncDay, 60_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncDay();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Sync preset if launched from Aujourd'hui
  useEffect(() => {
    if (!launchPreset) return;
    endTimeRef.current = null;
    setRunning(false);
    setMode(launchPreset.mode);
    setPresetIdx(0);
    setTotalSeconds(launchPreset.durationSec);
    setRemainingSeconds(launchPreset.durationSec);
    setCustomCue(
      launchPreset.taskTitle ? `Objectif : ${launchPreset.taskTitle}` : null
    );
    setCustomBadge(`${FOCUS_MODES[launchPreset.mode].label} · Session liée`);
    setStatusText('Prêt');
    completionHandledRef.current = false;
    onClearLaunchPreset();
  }, [launchPreset, onClearLaunchPreset]);

  useEffect(() => {
    if (!running) {
      endTimeRef.current = null;
      return;
    }
    if (endTimeRef.current === null) {
      endTimeRef.current = Date.now() + remainingSeconds * 1000;
    }
    const id = window.setInterval(() => {
      if (endTimeRef.current === null) return;
      const nextRemaining = Math.max(
        0,
        Math.ceil((endTimeRef.current - Date.now()) / 1000)
      );
      setRemainingSeconds(nextRemaining);
      if (nextRemaining <= 0) {
        window.clearInterval(id);
        endTimeRef.current = null;
        setRunning(false);
        setStatusText('Terminé');
        if (!completionHandledRef.current) {
          completionHandledRef.current = true;
          if (soundEnabled) playGentleChime();
          if (vibrationEnabled && 'vibrate' in navigator) {
            navigator.vibrate?.([200, 100, 200]);
          }
          const creditedMin = Math.max(1, Math.round(totalSeconds / 60));
          const note = customCue?.replace(/^Objectif\s*:\s*/i, '').trim() || undefined;
          onCompleteSession(creditedMin, mode, note);
          onToast(
            `Session ${FOCUS_MODES[mode].label} terminée · +${creditedMin} min enregistrées`
          );
        }
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [
    running,
    soundEnabled,
    vibrationEnabled,
    totalSeconds,
    mode,
    customCue,
    onCompleteSession,
    onToast,
  ]);

  const activeModeConfig = FOCUS_MODES[mode];
  const activePreset = activeModeConfig.presets[presetIdx] || activeModeConfig.presets[0];

  const handleSelectMode = (nextMode: FocusModeId) => {
    const first = FOCUS_MODES[nextMode].presets[0];
    endTimeRef.current = null;
    setMode(nextMode);
    setPresetIdx(0);
    setRunning(false);
    setTotalSeconds(first.seconds);
    setRemainingSeconds(first.seconds);
    setCustomCue(null);
    setCustomBadge(null);
    setStatusText('Prêt');
    completionHandledRef.current = false;
  };

  const handleSelectPreset = (idx: number) => {
    const preset = activeModeConfig.presets[idx];
    endTimeRef.current = null;
    setPresetIdx(idx);
    setRunning(false);
    setTotalSeconds(preset.seconds);
    setRemainingSeconds(preset.seconds);
    setCustomCue(null);
    setCustomBadge(null);
    setStatusText('Prêt');
    completionHandledRef.current = false;
  };

  const handleToggleTimer = () => {
    if (running) {
      endTimeRef.current = null;
      setRunning(false);
      setStatusText('En pause');
      return;
    }
    const startFrom = remainingSeconds === 0 ? totalSeconds : remainingSeconds;
    if (remainingSeconds === 0) {
      setRemainingSeconds(totalSeconds);
      completionHandledRef.current = false;
    }
    endTimeRef.current = Date.now() + startFrom * 1000;
    setRunning(true);
    setStatusText('En cours');
  };

  const handleReset = () => {
    endTimeRef.current = null;
    setRunning(false);
    setRemainingSeconds(totalSeconds);
    setStatusText('Prêt');
    completionHandledRef.current = false;
  };

  const progress = totalSeconds > 0 ? (totalSeconds - remainingSeconds) / totalSeconds : 0;
  const ringOffset = TIMER_CIRCUMFERENCE * progress;

  const activeDayNumber = todayDayNumber + dayOffset;
  const lawIdx =
    ((activeDayNumber % POWER_LAWS.length) + POWER_LAWS.length) % POWER_LAWS.length;
  const friendsIdx =
    ((activeDayNumber % FRIENDS_PRINCIPLES.length) + FRIENDS_PRINCIPLES.length) %
    FRIENDS_PRINCIPLES.length;
  const currentLaw = POWER_LAWS[lawIdx];
  const currentFriend = FRIENDS_PRINCIPLES[friendsIdx];
  const readLawsCount = POWER_LAWS.filter((l) =>
    readWisdomPowerIds.includes(l.id)
  ).length;
  const readFriendsCount = FRIENDS_PRINCIPLES.filter((f) =>
    readWisdomFriendsIds.includes(f.id)
  ).length;
  const powerRead = readWisdomPowerIds.includes(currentLaw.id);
  const friendsRead = readWisdomFriendsIds.includes(currentFriend.id);

  const elapsedSeconds = Math.max(0, totalSeconds - remainingSeconds);
  const breathPhaseCue = (() => {
    if (mode !== 'respiration' || !running) {
      return customCue || activePreset.cue;
    }
    if (activePreset.id === 'r-1') {
      return elapsedSeconds % 10 < 4 ? 'Inspirez 4 s…' : 'Expirez 6 s…';
    }
    if (activePreset.id === 'r-3') {
      const phase = elapsedSeconds % 12;
      if (phase < 4) return 'Inspirez 4 s…';
      if (phase < 8) return 'Retenez 4 s…';
      return 'Expirez 4 s…';
    }
    return elapsedSeconds % 10 < 5 ? 'Inspirez doucement…' : 'Expirez lentement…';
  })();

  return (
    <div className="flex flex-col gap-6">
      {/* En-tête Focus */}
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-[34px] lg:text-[40px] leading-[1.12] font-semibold text-ink">
            Focus
          </h1>
          <p className="text-[14px] lg:text-[15px] text-ink-muted">
            Un temps calme, sans distraction, enregistré sur l&apos;appareil.
          </p>
        </div>
        <span className="shrink-0 px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-semibold tabular-nums whitespace-nowrap">
          {formatHours(totalFocusMinutes)} total
        </span>
      </header>

      {/* Grille responsive : minuteur à gauche, sagesse du jour à droite sur desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Sélecteur de mode */}
          <section
            aria-label="Modes de concentration"
            className="grid grid-cols-4 gap-1 p-1.5 rounded-[18px] bg-surface-low border border-outline-soft/40"
          >
            {(['travail', 'sport', 'respiration', 'lecture'] as FocusModeId[]).map(
              (mId) => {
                const isSelected = mode === mId;
                const Icon =
                  mId === 'travail'
                    ? Timer
                    : mId === 'sport'
                    ? Dumbbell
                    : mId === 'respiration'
                    ? Wind
                    : BookOpen;
                return (
                  <button
                    key={mId}
                    type="button"
                    onClick={() => handleSelectMode(mId)}
                    className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-[13px] transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-surface-lowest text-primary shadow-sm'
                        : 'text-ink-muted hover:text-primary'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-[12px] font-semibold whitespace-nowrap">
                      {FOCUS_MODES[mId].label}
                    </span>
                  </button>
                );
              }
            )}
          </section>

          {/* Carte Minuteur Principal */}
          <section
            aria-label="Minuteur actif"
            className="rounded-[22px] bg-surface-lowest p-6 shadow-sm border border-outline-soft/40 flex flex-col items-center gap-6"
          >
            <div className="w-full flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-semibold truncate">
                {customBadge || activePreset.badge}
              </span>
              <span className="text-[12px] font-semibold text-ink-muted whitespace-nowrap">
                {statusText}
              </span>
            </div>

            {/* Anneau de progression circulaire */}
            <div
              className={`relative w-48 h-48 flex items-center justify-center ${
                mode === 'respiration' && running ? 'animate-breathe' : ''
              }`}
            >
              {running && (
                <span
                  aria-hidden="true"
                  className="absolute inset-3 rounded-full bg-primary/15 animate-focus-halo pointer-events-none"
                />
              )}
              <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160" aria-hidden="true">
                <circle
                  cx="80"
                  cy="80"
                  r={TIMER_RADIUS}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-surface-container"
                />
                <circle
                  cx="80"
                  cy="80"
                  r={TIMER_RADIUS}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={TIMER_CIRCUMFERENCE}
                  strokeDashoffset={ringOffset}
                  className="text-primary ring-smooth"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-5 gap-1">
                <span className="font-headline text-[38px] font-semibold text-ink tabular-nums leading-none">
                  {formatTimer(remainingSeconds)}
                </span>
                <span className="text-[12px] font-medium text-ink-muted leading-snug">
                  {breathPhaseCue}
                </span>
              </div>
            </div>

            {/* Préréglages contextuels */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {activeModeConfig.presets.map((preset, idx) => {
                const isSelected = idx === presetIdx && !customBadge;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(idx)}
                    className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-low text-ink-muted border border-outline-soft/40 hover:text-primary'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Contrôles Démarrer / Réinitialiser */}
            <div className="w-full grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleToggleTimer}
                className="min-h-[48px] flex items-center justify-center gap-2 px-4 rounded-full bg-primary text-on-primary text-[15px] font-semibold shadow-sm transition-transform active:scale-95 cursor-pointer"
              >
                {running ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current" />
                )}
                <span>
                  {running ? 'Pause' : statusText === 'En pause' ? 'Reprendre' : 'Démarrer'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="min-h-[48px] flex items-center justify-center gap-2 px-4 rounded-full bg-surface-low text-ink border border-outline-soft/50 text-[15px] font-semibold hover:bg-surface-container transition-colors active:scale-95 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Réinitialiser</span>
              </button>
            </div>

            {elapsedSeconds >= 60 && statusText !== 'Terminé' && (
              <button
                type="button"
                onClick={() => {
                  const elapsedMin = Math.max(1, Math.floor(elapsedSeconds / 60));
                  const note =
                    customCue?.replace(/^Objectif\s*:\s*/i, '').trim() || undefined;
                  completionHandledRef.current = true;
                  onCompleteSession(elapsedMin, mode, note);
                  endTimeRef.current = null;
                  setRunning(false);
                  setRemainingSeconds(totalSeconds);
                  setStatusText('Prêt');
                  completionHandledRef.current = false;
                  onToast(
                    `${elapsedMin} min enregistrées en ${FOCUS_MODES[mode].label}`
                  );
                }}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-full bg-secondary-container text-on-secondary-container text-[13px] font-semibold hover:opacity-90 transition-opacity active:scale-95 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>
                  Enregistrer cette session ({Math.floor(elapsedSeconds / 60)} min)
                </span>
              </button>
            )}

            {/* Options Son & Vibration */}
            <div className="w-full pt-4 border-t border-outline-soft/40 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={onToggleSound}
                aria-pressed={soundEnabled}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-low text-[12px] font-semibold cursor-pointer transition-colors ${
                  soundEnabled ? 'text-primary' : 'text-ink-muted'
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
                <span>{soundEnabled ? 'Son de fin actif' : 'Son coupé'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleVibration}
                aria-pressed={vibrationEnabled}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-low text-[12px] font-semibold cursor-pointer transition-colors ${
                  vibrationEnabled ? 'text-primary' : 'text-ink-muted'
                }`}
              >
                <Vibrate className="w-4 h-4" />
                <span>{vibrationEnabled ? 'Vibration active' : 'Vibration coupée'}</span>
              </button>
            </div>
          </section>
        </div>

        {/* Sagesse du jour */}
        <section
          aria-label="Sagesse du jour"
          className="lg:col-span-7 flex flex-col gap-4"
        >
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex flex-col">
              <h2 className="font-headline text-[24px] font-semibold text-ink">
                Sagesse du jour
              </h2>
              <p className="text-[12px] font-semibold text-ink-muted tabular-nums">
                {wisdomTab === 'quotidien'
                  ? `${dayOffset === 0 ? 'Lecture du jour' : 'Navigation'} · Loi ${currentLaw.number}/48 · Principe ${currentFriend.number}/30`
                  : 'Guide pratique · Un rien peut tout changer'}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Lectures"
              className="inline-flex p-1 rounded-full bg-surface-container border border-outline-soft/40 gap-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={wisdomTab === 'quotidien'}
                onClick={() => setWisdomTab('quotidien')}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  wisdomTab === 'quotidien'
                    ? 'bg-primary text-on-primary'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                Quotidien
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={wisdomTab === 'habitudes'}
                onClick={() => setWisdomTab('habitudes')}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  wisdomTab === 'habitudes'
                    ? 'bg-primary text-on-primary'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                Habitudes
              </button>
            </div>
          </div>

          <div key={wisdomTab} className="animate-card-enter">
          {wisdomTab === 'habitudes' ? (
            <HabitGuideCard
              readChapterIds={readHabitChapterIds}
              chapterIndex={lastHabitChapterIndex}
              tasks={tasks}
              onChangeIndex={onChangeHabitChapterIndex}
              onMarkRead={onMarkHabitChapterRead}
              onAddExerciseToToday={onAddHabitExerciseToToday}
              onToast={onToast}
            />
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-ink-muted">
                  Une nouvelle loi chaque jour automatiquement
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {dayOffset !== 0 && (
                    <button
                      type="button"
                      onClick={() => setDayOffset(0)}
                      className="px-3 h-10 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
                    >
                      Aujourd&apos;hui
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDayOffset((prev) => prev - 1)}
                    aria-label="Loi précédente"
                    className="w-10 h-10 rounded-full bg-surface-lowest border border-outline-soft/50 inline-flex items-center justify-center text-ink-muted hover:text-primary transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDayOffset((prev) => prev + 1)}
                    aria-label="Loi suivante"
                    className="w-10 h-10 rounded-full bg-surface-lowest border border-outline-soft/50 inline-flex items-center justify-center text-ink-muted hover:text-primary transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Carte 1 : 48 Lois du Pouvoir */}
              <article
                key={currentLaw.id}
                className="rounded-[22px] bg-surface-lowest p-6 shadow-sm border border-outline-soft/40 flex flex-col gap-4 animate-card-enter"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-semibold">
                      {currentLaw.badge}
                    </span>
                    <span className="text-[12px] font-mono font-semibold text-ink-muted tabular-nums">
                      {readLawsCount} / {POWER_LAWS.length} lues
                    </span>
                  </div>
                  <Sparkles className="w-5 h-5 text-primary shrink-0" />
                </div>

                <h3 className="font-headline text-[23px] font-semibold text-ink leading-snug text-balance">
                  {currentLaw.title}
                </h3>

                <div className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-primary">
                    Ce que cela signifie
                  </span>
                  <p className="text-[14px] text-ink-muted leading-relaxed">
                    {currentLaw.explain}
                  </p>
                </div>

                <div className="rounded-[14px] bg-surface-low p-4 flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-ink">
                    Comment l&apos;appliquer aujourd&apos;hui
                  </span>
                  <p className="text-[14px] text-ink-muted leading-relaxed">
                    {currentLaw.action}
                  </p>
                </div>

                <p className="text-[11px] text-ink-muted/85 leading-snug">
                  {POWER_LAWS_NOTE}
                </p>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      const awarded = onMarkWisdomRead(currentLaw.id, 'power');
                      if (awarded) onToast(`Loi n°${currentLaw.number} intégrée · +10 pts`);
                    }}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                      powerRead
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-low text-primary hover:bg-surface-container'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{powerRead ? 'Lue' : 'Marquer comme lu'}</span>
                  </button>
                </div>
              </article>

              {/* Carte 2 : Comment se faire des amis */}
              <article
                key={currentFriend.id}
                className="rounded-[22px] bg-surface-lowest p-6 shadow-sm border border-outline-soft/40 flex flex-col gap-4 animate-card-enter"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-semibold">
                      {currentFriend.badge}
                    </span>
                    <span className="text-[12px] font-mono font-semibold text-ink-muted tabular-nums">
                      {readFriendsCount} / {FRIENDS_PRINCIPLES.length} lus
                    </span>
                  </div>
                  <Handshake className="w-5 h-5 text-primary shrink-0" />
                </div>

                <h3 className="font-headline text-[23px] font-semibold text-ink leading-snug text-balance">
                  {currentFriend.title}
                </h3>

                <div className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-primary">
                    Ce que cela signifie
                  </span>
                  <p className="text-[14px] text-ink-muted leading-relaxed">
                    {currentFriend.explain}
                  </p>
                </div>

                <div className="rounded-[14px] bg-surface-low p-4 flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-ink">
                    Comment l&apos;appliquer aujourd&apos;hui
                  </span>
                  <p className="text-[14px] text-ink-muted leading-relaxed">
                    {currentFriend.action}
                  </p>
                </div>

                <p className="text-[11px] text-ink-muted/85 leading-snug">
                  {FRIENDS_PRINCIPLES_NOTE}
                </p>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      const awarded = onMarkWisdomRead(currentFriend.id, 'friends');
                      if (awarded) {
                        onToast(`Principe n°${currentFriend.number} intégré · +10 pts`);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                      friendsRead
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-low text-primary hover:bg-surface-container'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{friendsRead ? 'Lu' : 'Marquer comme lu'}</span>
                  </button>
                </div>
              </article>
            </div>
          )}
          </div>
        </section>
      </div>
    </div>
  );
}
