import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  List,
  Plus,
} from 'lucide-react';
import { useState } from 'react';
import {
  HABIT_GUIDE_CHAPTERS,
  HABIT_GUIDE_PARTS,
  type HabitGuideChapter,
} from '../data/habitGuide';
import { PRAYER_ORDER } from '../data/seedData';
import type { DailyTask, DomainName, PrayerName } from '../types';
import { ModalSheet } from './Overlays';

interface HabitGuideCardProps {
  readChapterIds: string[];
  chapterIndex: number;
  tasks: DailyTask[];
  onChangeIndex: (index: number) => void;
  onMarkRead: (chapterId: string) => boolean;
  onAddExerciseToToday: (payload: {
    title: string;
    domain: DomainName;
    prayer: PrayerName;
    durationMin: number;
  }) => boolean;
  onToast: (msg: string) => void;
}

export function HabitGuideCard({
  readChapterIds,
  chapterIndex,
  tasks,
  onChangeIndex,
  onMarkRead,
  onAddExerciseToToday,
  onToast,
}: HabitGuideCardProps) {
  const [tocOpen, setTocOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedPrayer, setSelectedPrayer] = useState<PrayerName>('Dhuhr');

  const safeIdx = Math.max(0, Math.min(HABIT_GUIDE_CHAPTERS.length - 1, chapterIndex));
  const chapter: HabitGuideChapter = HABIT_GUIDE_CHAPTERS[safeIdx];
  const isRead = readChapterIds.includes(chapter.id);
  const alreadyInToday = tasks.some(
    (t) => t.title.toLowerCase() === chapter.exerciseTask.toLowerCase()
  );

  const openAddModal = () => {
    if (alreadyInToday) {
      onToast("Exercice déjà ajouté à Aujourd'hui");
      return;
    }
    setSelectedPrayer(chapter.suggestedPrayer);
    setAddModalOpen(true);
  };

  const handleConfirmAdd = () => {
    const added = onAddExerciseToToday({
      title: chapter.exerciseTask,
      domain: chapter.domain,
      prayer: selectedPrayer,
      durationMin: chapter.durationMin,
    });
    setAddModalOpen(false);
    if (added) {
      onToast(`Ajouté après ${selectedPrayer}`);
    } else {
      onToast("Exercice déjà présent dans Aujourd'hui");
    }
  };

  const progressPct = Math.round(
    (readChapterIds.length / HABIT_GUIDE_CHAPTERS.length) * 100
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Barre de progression et contrôles de navigation */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setTocOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-lowest border border-outline-soft/50 text-ink hover:text-primary text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer min-h-[40px]"
          >
            <List className="w-4 h-4 text-primary" />
            <span>Sommaire</span>
          </button>
          <span className="font-mono text-[13px] font-semibold text-primary tabular-nums whitespace-nowrap">
            {readChapterIds.length} / {HABIT_GUIDE_CHAPTERS.length} lus
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              onChangeIndex(
                (safeIdx - 1 + HABIT_GUIDE_CHAPTERS.length) %
                  HABIT_GUIDE_CHAPTERS.length
              )
            }
            aria-label="Chapitre précédent"
            className="w-10 h-10 rounded-full bg-surface-lowest border border-outline-soft/50 inline-flex items-center justify-center text-ink-muted hover:text-primary transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() =>
              onChangeIndex((safeIdx + 1) % HABIT_GUIDE_CHAPTERS.length)
            }
            aria-label="Chapitre suivant"
            className="w-10 h-10 rounded-full bg-surface-lowest border border-outline-soft/50 inline-flex items-center justify-center text-ink-muted hover:text-primary transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Fine barre de lecture */}
      <div className="h-1.5 rounded-full bg-surface-container overflow-hidden">
        <div
          style={{ width: `${progressPct}%` }}
          className="h-full rounded-full bg-primary transition-all duration-300"
        />
      </div>

      {/* Fiche chapitre */}
      <article
        key={chapter.id}
        className="rounded-[22px] bg-surface-lowest p-6 shadow-sm border border-outline-soft/40 flex flex-col gap-5 animate-card-enter"
      >
        <header className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 text-[12px] text-ink-muted">
            <span className="font-semibold text-secondary">
              {chapter.partLabel}
            </span>
            <span className="font-mono tabular-nums whitespace-nowrap">
              Chapitre {chapter.number} / {HABIT_GUIDE_CHAPTERS.length}
            </span>
          </div>
          <h3 className="font-headline text-[26px] font-semibold text-ink leading-snug text-balance">
            {chapter.title}
          </h3>
          <p className="text-[12px] text-ink-muted">
            Guide pratique original · Un rien peut tout changer
          </p>
        </header>

        <div className="flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold text-primary">
            L&apos;idée essentielle
          </span>
          <p className="text-[15px] text-ink leading-relaxed">
            {chapter.summary}
          </p>
        </div>

        <div className="flex flex-col gap-2 pt-3 border-t border-outline-soft/30">
          <span className="text-[12px] font-semibold text-primary">
            Ce qu&apos;il faut retenir
          </span>
          <ul className="flex flex-col gap-2">
            {chapter.takeaways.map((point, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-[14px] text-ink-muted leading-relaxed"
              >
                <span className="font-mono text-[12px] font-semibold text-primary mt-0.5 tabular-nums shrink-0">
                  {idx + 1}.
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Exercice pratique */}
        <div className="rounded-[16px] bg-surface-low p-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 text-[12px]">
            <span className="font-semibold text-ink">
              Exercice pratique · {chapter.exerciseTitle}
            </span>
            <span className="text-ink-muted whitespace-nowrap tabular-nums">
              {chapter.durationMin} min
            </span>
          </div>
          <p className="text-[14px] text-ink-muted leading-relaxed">
            {chapter.exerciseDescription}
          </p>
          <p className="text-[12px] text-ink-muted pt-1">
            {chapter.domain} · Suggéré après {chapter.suggestedPrayer}
          </p>
        </div>

        {/* Actions */}
        <footer className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={openAddModal}
            className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 rounded-full text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              alreadyInToday
                ? 'bg-surface-variant text-primary'
                : 'bg-secondary-container text-on-secondary-container hover:opacity-90'
            }`}
          >
            {alreadyInToday ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            <span>{alreadyInToday ? "Ajouté à Aujourd'hui" : 'Ajouter au jour'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const awarded = onMarkRead(chapter.id);
              if (awarded) {
                onToast(`Chapitre ${chapter.number} validé · +10 pts`);
              } else {
                onToast('Chapitre déjà marqué comme lu');
              }
            }}
            className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 rounded-full text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              isRead
                ? 'bg-primary text-on-primary'
                : 'bg-surface-low text-primary hover:bg-surface-container'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isRead ? 'Lu' : 'Marquer comme lu'}</span>
          </button>
        </footer>
      </article>

      {/* Modale Sommaire des 20 chapitres */}
      <ModalSheet
        open={tocOpen}
        onClose={() => setTocOpen(false)}
        title="Sommaire du guide"
      >
        <div className="flex flex-col gap-5">
          {HABIT_GUIDE_PARTS.map((part) => {
            const items = HABIT_GUIDE_CHAPTERS.filter(
              (c) => c.partLabel === part
            );
            return (
              <div key={part} className="flex flex-col gap-2">
                <h4 className="text-[12px] font-semibold text-secondary tracking-wide">
                  {part}
                </h4>
                <div className="flex flex-col gap-1.5">
                  {items.map((item) => {
                    const idx = item.number - 1;
                    const active = idx === safeIdx;
                    const done = readChapterIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onChangeIndex(idx);
                          setTocOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[12px] text-left transition-colors cursor-pointer min-h-[44px] ${
                          active
                            ? 'bg-secondary-container text-on-secondary-container'
                            : 'bg-surface-low text-ink hover:bg-surface-container'
                        }`}
                      >
                        <div className="flex items-baseline gap-2.5 min-w-0">
                          <span className="font-mono text-[12px] font-semibold tabular-nums shrink-0 opacity-80">
                            {String(item.number).padStart(2, '0')}
                          </span>
                          <span className="text-[14px] font-medium truncate">
                            {item.title}
                          </span>
                        </div>
                        {done && (
                          <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </ModalSheet>

      {/* Modale Choisir le créneau de prière */}
      <ModalSheet
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Ajouter à Aujourd'hui"
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-primary">
              {chapter.domain} · {chapter.durationMin} min
            </span>
            <p className="text-[15px] font-medium text-ink">
              {chapter.exerciseTask}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold text-ink">
              Choisir le créneau de prière
            </span>
            <div className="grid grid-cols-3 gap-2">
              {PRAYER_ORDER.map((prayer) => {
                const active = selectedPrayer === prayer;
                return (
                  <button
                    key={prayer}
                    type="button"
                    onClick={() => setSelectedPrayer(prayer)}
                    className={`min-h-[44px] px-3 rounded-[12px] text-[13px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-low text-ink hover:bg-surface-container'
                    }`}
                  >
                    {prayer}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleConfirmAdd}
            className="min-h-[48px] w-full rounded-full bg-primary text-on-primary text-[15px] font-semibold cursor-pointer hover:opacity-95 transition-opacity"
          >
            Confirmer l&apos;ajout
          </button>
        </div>
      </ModalSheet>
    </div>
  );
}
