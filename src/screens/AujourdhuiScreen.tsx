import {
  AlarmClock,
  Bell,
  BellOff,
  CheckCircle2,
  ChevronsRight,
  Circle,
  Clock,
  Flame,
  Play,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import type { PointerEvent } from 'react';
import { useRef, useState } from 'react';
import { ModalSheet } from '../components/Overlays';
import { DOMAIN_LIST, PRAYER_ORDER } from '../data/seedData';
import type {
  DailyTask,
  DomainName,
  FocusLaunchPreset,
  PrayerName,
} from '../types';
import { getCityPrayerTimes, mapDomainToFocusMode } from '../utils/helpers';
import type { AppNotificationPermission } from '../utils/notifications';

interface AujourdhuiScreenProps {
  userName: string;
  selectedCity: string;
  prayerOffsets: Record<PrayerName, number>;
  currentPrayer: PrayerName;
  streakDays: number;
  tasks: DailyTask[];
  notificationsEnabled: boolean;
  notificationPermission: AppNotificationPermission;
  onToggleNotifications: () => void;
  onTestNotification: () => void;
  onToggleTask: (taskId: string) => boolean;
  onAddTask: (payload: {
    title: string;
    prayer: PrayerName;
    domain: DomainName;
    durationMin: number;
    alarmTime?: string;
  }) => void;
  onDeleteTask: (taskId: string) => void;
  onSnoozeTask: (taskId: string, minutes?: number) => void;
  onToggleTaskAlarm: (taskId: string) => void;
  onLaunchFocus: (preset: FocusLaunchPreset) => void;
  onOpenPrayerModal: () => void;
  onToast: (msg: string) => void;
}

const RING_RADIUS = 46;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function AujourdhuiScreen({
  userName,
  selectedCity,
  prayerOffsets,
  currentPrayer,
  streakDays,
  tasks,
  notificationsEnabled,
  notificationPermission,
  onToggleNotifications,
  onTestNotification,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onSnoozeTask,
  onToggleTaskAlarm,
  onLaunchFocus,
  onOpenPrayerModal,
  onToast,
}: AujourdhuiScreenProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [alarmsOpen, setAlarmsOpen] = useState(false);

  // Add task form state
  const [newTitle, setNewTitle] = useState('');
  const [newPrayer, setNewPrayer] = useState<PrayerName>('Dhuhr');
  const [newDomain, setNewDomain] = useState<DomainName>('Lecture');
  const [newDuration, setNewDuration] = useState(25);
  const [newAlarm, setNewAlarm] = useState('');

  // Swipe-to-complete drag state
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef(0);
  const pointerDownXRef = useRef(0);
  const didDragRef = useRef(false);

  const prayerTimes = getCityPrayerTimes(selectedCity, prayerOffsets);

  const totalCount = tasks.length;
  const doneCount = tasks.filter((t) => t.done).length;
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const strokeDashoffset = RING_CIRCUMFERENCE - (progressPct / 100) * RING_CIRCUMFERENCE;
  const dayValidated = progressPct >= 70;

  const activeAlarms = tasks.filter((t) => t.alarmTime && t.alarmEnabled && !t.done);

  // Next priority incomplete task (prefer current prayer slot)
  const priorityTask =
    tasks.find((t) => !t.done && t.prayer === currentPrayer) ||
    tasks.find((t) => !t.done) ||
    null;

  const currentPrayerIdx = PRAYER_ORDER.indexOf(currentPrayer);
  const nextPrayerName = PRAYER_ORDER[(currentPrayerIdx + 1) % PRAYER_ORDER.length];

  const handleTaskToggle = (task: DailyTask) => {
    const becameDone = onToggleTask(task.id);
    if (becameDone) {
      onToast('Objectif validé · +10 pts');
    } else {
      onToast('Objectif remis en cours');
    }
  };

  const handleCompletePriority = () => {
    if (!priorityTask) return;
    onToggleTask(priorityTask.id);
    onToast('Bravo · Cap des 70 % renforcé');
    setDragX(0);
  };

  const handleSwipeButtonClick = () => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    handleCompletePriority();
  };

  const handlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (!priorityTask) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerDownXRef.current = e.clientX;
    dragStartRef.current = e.clientX - dragX;
    didDragRef.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!isDragging || !trackRef.current) return;
    if (Math.abs(e.clientX - pointerDownXRef.current) > 6) {
      didDragRef.current = true;
    }
    const maxTravel = Math.max(0, trackRef.current.clientWidth - 48);
    const next = Math.max(0, Math.min(maxTravel, e.clientX - dragStartRef.current));
    setDragX(next);
  };

  const handlePointerUp = () => {
    if (!isDragging || !trackRef.current) return;
    const maxTravel = Math.max(0, trackRef.current.clientWidth - 48);
    setIsDragging(false);
    if (maxTravel > 0 && dragX >= maxTravel * 0.65) {
      didDragRef.current = true;
      handleCompletePriority();
    } else {
      setDragX(0);
    }
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddTask({
      title: newTitle.trim(),
      prayer: newPrayer,
      domain: newDomain,
      durationMin: Number(newDuration) || 20,
      alarmTime: newAlarm || undefined,
    });
    onToast(`Ajouté : ${newTitle.trim()}`);
    setNewTitle('');
    setNewAlarm('');
    setNewDuration(25);
    setAddOpen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* En-tête */}
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold tracking-wide text-secondary">
            Mercredi 30 déc. · {selectedCity}
          </span>
          <h1 className="font-headline text-[34px] lg:text-[40px] leading-[1.12] font-semibold text-ink text-balance">
            Bonjour, {userName}
          </h1>
          <p className="text-[14px] lg:text-[15px] text-ink-muted leading-relaxed">
            70 % suffisent pour valider ta journée. Avance à ton rythme.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 pt-1">
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            aria-label="Ajouter un objectif"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-primary text-on-primary shadow-sm transition-transform duration-150 active:scale-95 cursor-pointer"
          >
            <Plus className="w-5 h-5" strokeWidth={2.2} />
          </button>
          <button
            type="button"
            onClick={() => setAlarmsOpen(true)}
            aria-label="Alarmes et rappels"
            className="relative inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-lowest text-ink border border-outline-soft/60 hover:bg-surface-low transition-colors active:scale-95 cursor-pointer"
          >
            <Bell className="w-5 h-5 text-primary" />
            {activeAlarms.length > 0 && (
              <>
                <span
                  aria-hidden="true"
                  className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-secondary ring-2 ring-surface-lowest"
                />
                <span className="sr-only">{activeAlarms.length} alarme(s) active(s)</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Grille responsive : 1 colonne sur mobile, 2 colonnes équilibrées sur desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Colonne principale gauche : Anneau + Carte Maintenant */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Anneau de progression du jour */}
          <section
            aria-label="Progression du jour"
            className="rounded-[22px] bg-surface-lowest p-6 shadow-sm border border-outline-soft/40 flex items-center justify-between gap-5 card-hover"
          >
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 112 112" aria-hidden="true">
                <circle
                  cx="56"
                  cy="56"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-surface-container"
                />
                {/* Repère visuel 70 % discret */}
                <circle
                  cx="56"
                  cy="56"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                  className="text-primary ring-smooth"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-headline text-[24px] font-semibold text-ink tabular-nums leading-none">
                  {progressPct} %
                </span>
                <span
                  className={`text-[12px] font-semibold mt-1 ${
                    dayValidated ? 'text-secondary' : 'text-ink-muted'
                  }`}
                >
                  {dayValidated ? 'Validée' : 'Cap 70 %'}
                </span>
              </div>
            </div>

            <div className="flex-1 flex flex-col gap-3 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[16px] font-semibold text-ink truncate">Cap du jour</h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-semibold tabular-nums shrink-0">
                  <Flame className="w-3.5 h-3.5 fill-current animate-flame" />
                  <span>{streakDays} j</span>
                </span>
              </div>

              <div className="flex flex-col gap-1.5 text-[14px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink-muted">Objectifs</span>
                  <span className="font-mono font-semibold text-ink tabular-nums">
                    {doneCount} / {totalCount}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink-muted">Prochaine prière</span>
                  <span className="font-mono font-semibold text-primary tabular-nums whitespace-nowrap">
                    {nextPrayerName} · {prayerTimes[nextPrayerName]}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Carte « Maintenant » */}
          <article className="rounded-[22px] bg-primary-container text-white p-6 shadow-sm flex flex-col gap-5 card-hover">
            <header className="flex items-center justify-between gap-2 text-[12px] font-semibold">
              <span className="text-on-primary-container tracking-wide">
                {priorityTask
                  ? `Maintenant · Après ${priorityTask.prayer}`
                  : 'Journée accomplie'}
              </span>
              {priorityTask && (
                <span className="font-mono text-on-primary-container tabular-nums">
                  {priorityTask.durationMin} min
                </span>
              )}
            </header>

            <div className="flex flex-col gap-1.5">
              <h2 className="font-headline text-[24px] leading-snug font-semibold text-white text-balance">
                {priorityTask
                  ? priorityTask.title
                  : 'Tous tes objectifs du jour sont validés'}
              </h2>
              <p className="text-[14px] text-on-primary-container leading-relaxed">
                {priorityTask
                  ? `Domaine ${priorityTask.domain}${
                      priorityTask.alarmTime
                        ? ` · Alarme prévue à ${priorityTask.alarmTime}`
                        : ' · Prêt quand tu veux'
                    }`
                  : 'Tu peux profiter de ta soirée sereinement ou ajouter un objectif libre.'}
              </p>
            </div>

            {priorityTask ? (
              <footer className="flex flex-col gap-3">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      onLaunchFocus({
                        mode: mapDomainToFocusMode(priorityTask.domain),
                        durationSec: Math.max(1, priorityTask.durationMin) * 60,
                        taskTitle: priorityTask.title,
                      })
                    }
                    className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-full bg-white text-[#260491] font-semibold text-[15px] transition-transform duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Lancer Focus</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSnoozeTask(priorityTask.id, 10);
                      onToast('Alarme reportée de 10 min');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white font-semibold text-[13px] transition-colors active:scale-95 whitespace-nowrap cursor-pointer"
                  >
                    <Clock className="w-4 h-4" />
                    <span>10 min</span>
                  </button>
                </div>

                {/* Glisser ou cliquer pour valider */}
                <div
                  ref={trackRef}
                  className="relative w-full min-h-[48px] p-1 rounded-full bg-black/20 border border-white/20 flex items-center select-none overflow-hidden"
                >
                  <span className="w-full text-center text-[13px] font-medium text-white/95 pointer-events-none px-12">
                    Glisser pour valider cette tâche
                  </span>
                  <button
                    type="button"
                    onClick={handleSwipeButtonClick}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    aria-label="Valider la tâche prioritaire"
                    style={{ transform: `translateX(${dragX}px)` }}
                    className={`absolute left-1 w-10 h-10 rounded-full bg-[#E4DFFF] text-[#260491] inline-flex items-center justify-center shadow-sm cursor-grab active:cursor-grabbing ${
                      isDragging ? '' : 'transition-transform duration-200'
                    }`}
                  >
                    <ChevronsRight className="w-5 h-5" />
                  </button>
                  <span
                    aria-hidden="true"
                    className="absolute right-3.5 text-white/70 pointer-events-none"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                  </span>
                </div>
              </footer>
            ) : (
              <footer>
                <button
                  type="button"
                  onClick={() => setAddOpen(true)}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-full bg-white text-[#260491] font-semibold text-[14px] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ajouter un objectif</span>
                </button>
              </footer>
            )}
          </article>
        </div>

        {/* Colonne droite : Journée par prières */}
        <section
          aria-label="Journée selon les 5 prières"
          className="lg:col-span-7 flex flex-col gap-3.5"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-headline text-[24px] font-semibold text-ink">
              Journée par prières
            </h2>
            <button
              type="button"
              onClick={onOpenPrayerModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-low border border-outline-soft/50 text-primary text-[12px] font-semibold hover:bg-surface-container transition-colors whitespace-nowrap cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{selectedCity} · Ajuster</span>
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {PRAYER_ORDER.map((prayer, idx) => {
              const prayerTasks = tasks.filter((t) => t.prayer === prayer);
              const isCurrent = prayer === currentPrayer;
              const allDone =
                prayerTasks.length > 0 && prayerTasks.every((t) => t.done);
              const statusText = allDone
                ? 'Accompli'
                : isCurrent
                ? 'En cours'
                : prayer === 'Isha'
                ? 'Soir'
                : 'À venir';

              return (
                <div
                  key={prayer}
                  style={{ animationDelay: `${idx * 45}ms` }}
                  className={`rounded-[20px] bg-surface-lowest p-4 sm:p-5 border flex flex-col gap-2.5 transition-colors animate-card-enter card-hover ${
                    isCurrent
                      ? 'border-primary/45 shadow-sm'
                      : 'border-outline-soft/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2.5">
                      <span
                        className={`text-[16px] font-semibold ${
                          isCurrent || allDone ? 'text-primary' : 'text-ink'
                        }`}
                      >
                        {prayer}
                      </span>
                      <span className="font-mono text-[14px] font-semibold text-ink-muted tabular-nums">
                        {prayerTimes[prayer]}
                      </span>
                    </div>

                    <span
                      className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${
                        isCurrent
                          ? 'bg-secondary-container text-on-secondary-container'
                          : allDone
                          ? 'bg-surface-variant text-primary'
                          : 'text-ink-muted'
                      }`}
                    >
                      {statusText}
                    </span>
                  </div>

                  {prayerTasks.length === 0 ? (
                    <p className="text-[14px] text-ink-muted py-1">
                      Aucune tâche planifiée — garde ta soirée légère.
                    </p>
                  ) : (
                    <div className="flex flex-col divide-y divide-outline-soft/25">
                      {prayerTasks.map((task) => (
                        <div
                          key={task.id}
                          className="group flex items-center justify-between gap-3 py-2 first:pt-1 last:pb-0"
                        >
                          <button
                            type="button"
                            onClick={() => handleTaskToggle(task)}
                            className="flex items-center gap-3 flex-1 text-left min-w-0 min-h-[44px] cursor-pointer"
                          >
                            {task.done ? (
                              <CheckCircle2 className="w-5 h-5 text-primary shrink-0 fill-primary/15 animate-pop" />
                            ) : (
                              <Circle className="w-5 h-5 text-primary shrink-0" />
                            )}
                            <div className="flex flex-col min-w-0">
                              <span
                                className={`text-[14px] leading-snug ${
                                  task.done
                                    ? 'line-through text-ink-muted'
                                    : 'text-ink font-medium'
                                }`}
                              >
                                {task.title}
                              </span>
                              <span className="text-[12px] text-ink-muted">
                                {task.domain} ·{' '}
                                {task.done
                                  ? task.note || 'Terminé'
                                  : task.alarmTime && task.alarmEnabled
                                  ? `Alarme ${task.alarmTime}`
                                  : `${task.durationMin} min`}
                              </span>
                            </div>
                          </button>

                          <div className="flex items-center gap-1 shrink-0">
                            {!task.done && (
                              <button
                                type="button"
                                onClick={() =>
                                  onLaunchFocus({
                                    mode: mapDomainToFocusMode(task.domain),
                                    durationSec: Math.max(1, task.durationMin) * 60,
                                    taskTitle: task.title,
                                  })
                                }
                                aria-label={`Lancer Focus pour ${task.title}`}
                                className="w-9 h-9 rounded-full inline-flex items-center justify-center text-primary bg-surface-low hover:bg-secondary-container transition-colors cursor-pointer"
                              >
                                <Play className="w-3.5 h-3.5 fill-current" />
                              </button>
                            )}
                            {!task.done && task.alarmTime && (
                              <button
                                type="button"
                                onClick={() => {
                                  onToggleTaskAlarm(task.id);
                                  onToast(
                                    task.alarmEnabled
                                      ? `Alarme désactivée (${task.alarmTime})`
                                      : `Alarme réactivée (${task.alarmTime})`
                                  );
                                }}
                                aria-label={
                                  task.alarmEnabled
                                    ? 'Couper alarme'
                                    : 'Activer alarme'
                                }
                                className={`w-9 h-9 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer ${
                                  task.alarmEnabled
                                    ? 'text-secondary hover:bg-surface-low'
                                    : 'text-ink-muted/50 hover:bg-surface-low'
                                }`}
                              >
                                <AlarmClock className="w-4 h-4" />
                              </button>
                            )}
                            {task.id.startsWith('t_') || task.id.startsWith('ch_') ? (
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteTask(task.id);
                                  onToast('Objectif retiré');
                                }}
                                aria-label="Supprimer l'objectif"
                                className="w-9 h-9 rounded-full inline-flex items-center justify-center text-ink-muted hover:text-red-600 hover:bg-surface-low transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            ) : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Modale Nouvel objectif */}
      <ModalSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Nouvel objectif"
      >
        <form onSubmit={handleCreateTask} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-title" className="text-[13px] font-semibold text-ink">
              Intitulé
            </label>
            <input
              id="task-title"
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Ex. Préparer ma présentation"
              className="rounded-[12px] border border-outline-soft bg-surface-canvas px-4 py-2.5 text-[14px] text-ink focus:border-primary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-prayer" className="text-[13px] font-semibold text-ink">
                Créneau
              </label>
              <select
                id="task-prayer"
                value={newPrayer}
                onChange={(e) => setNewPrayer(e.target.value as PrayerName)}
                className="rounded-[12px] border border-outline-soft bg-surface-canvas px-3 py-2.5 text-[14px] text-ink focus:border-primary focus:outline-none"
              >
                {PRAYER_ORDER.map((p) => (
                  <option key={p} value={p}>
                    {p} · {prayerTimes[p]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-domain" className="text-[13px] font-semibold text-ink">
                Domaine
              </label>
              <select
                id="task-domain"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value as DomainName)}
                className="rounded-[12px] border border-outline-soft bg-surface-canvas px-3 py-2.5 text-[14px] text-ink focus:border-primary focus:outline-none"
              >
                {DOMAIN_LIST.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-duration" className="text-[13px] font-semibold text-ink">
                Durée (min)
              </label>
              <input
                id="task-duration"
                type="number"
                min={1}
                max={180}
                value={newDuration}
                onChange={(e) => setNewDuration(Number(e.target.value))}
                className="rounded-[12px] border border-outline-soft bg-surface-canvas px-3 py-2.5 text-[14px] text-ink font-mono tabular-nums focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-alarm" className="text-[13px] font-semibold text-ink">
                Alarme (optionnel)
              </label>
              <input
                id="task-alarm"
                type="time"
                value={newAlarm}
                onChange={(e) => setNewAlarm(e.target.value)}
                className="rounded-[12px] border border-outline-soft bg-surface-canvas px-3 py-2.5 text-[14px] text-ink font-mono tabular-nums focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="min-h-[48px] rounded-full bg-primary text-on-primary text-[15px] font-semibold mt-1 cursor-pointer hover:opacity-95 transition-opacity"
          >
            Ajouter à la journée
          </button>
        </form>
      </ModalSheet>

      {/* Modale Alarmes */}
      <ModalSheet
        open={alarmsOpen}
        onClose={() => setAlarmsOpen(false)}
        title="Alarmes et rappels"
      >
        <div className="flex flex-col gap-3">
          {/* Activation des notifications locales */}
          <div className="rounded-[16px] bg-surface-low border border-outline-soft/40 p-3.5 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {notificationsEnabled && notificationPermission === 'granted' ? (
                  <Bell className="w-4 h-4 text-primary shrink-0" />
                ) : (
                  <BellOff className="w-4 h-4 text-ink-muted shrink-0" />
                )}
                <div className="flex flex-col min-w-0">
                  <span className="text-[13px] font-semibold text-ink">
                    Notifications navigateur
                  </span>
                  <span className="text-[12px] text-ink-muted">
                    {notificationPermission === 'unsupported'
                      ? 'Non prises en charge par ce navigateur'
                      : notificationPermission === 'denied'
                      ? 'Bloquées dans les réglages du navigateur'
                      : notificationsEnabled && notificationPermission === 'granted'
                      ? 'Actives pour les alarmes programmées'
                      : 'Désactivées'}
                  </span>
                </div>
              </div>

              {notificationPermission !== 'unsupported' &&
                notificationPermission !== 'denied' && (
                  <button
                    type="button"
                    onClick={onToggleNotifications}
                    role="switch"
                    aria-checked={
                      notificationsEnabled && notificationPermission === 'granted'
                    }
                    aria-label="Activer les notifications d’alarmes"
                    className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors shrink-0 cursor-pointer ${
                      notificationsEnabled && notificationPermission === 'granted'
                        ? 'bg-primary justify-end'
                        : 'bg-surface-highest justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-surface-lowest shadow-sm" />
                  </button>
                )}
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] text-ink-muted leading-snug">
                Fonctionne quand l’application est ouverte ou active en arrière-plan.
              </span>
              {notificationPermission === 'granted' && (
                <button
                  type="button"
                  onClick={onTestNotification}
                  className="px-3 py-1 rounded-full bg-surface-lowest border border-outline-soft/60 text-primary text-[12px] font-semibold hover:bg-surface-container transition-colors cursor-pointer whitespace-nowrap"
                >
                  Tester
                </button>
              )}
            </div>
          </div>

          {tasks.filter((t) => t.alarmTime && !t.done).length === 0 ? (
            <p className="text-[14px] text-ink-muted py-4 text-center">
              Aucune alarme programmée sur tes tâches en cours.
            </p>
          ) : (
            tasks
              .filter((t) => t.alarmTime && !t.done)
              .map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-[14px] bg-surface-low"
                >
                  <div className="flex flex-col min-w-0">
                    <span className="font-mono text-[15px] font-semibold text-primary tabular-nums">
                      {task.alarmTime} · {task.prayer}
                    </span>
                    <span className="text-[14px] text-ink truncate">{task.title}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleTaskAlarm(task.id)}
                    role="switch"
                    aria-checked={Boolean(task.alarmEnabled)}
                    className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors shrink-0 cursor-pointer ${
                      task.alarmEnabled
                        ? 'bg-primary justify-end'
                        : 'bg-surface-highest justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-surface-lowest shadow-sm" />
                  </button>
                </div>
              ))
          )}
        </div>
      </ModalSheet>
    </div>
  );
}
