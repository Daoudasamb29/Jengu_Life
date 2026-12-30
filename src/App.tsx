import { Download, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ExcelImportModal } from './components/ExcelImportModal';
import { InstallAppModal } from './components/InstallAppModal';
import { BottomNav, DesktopSidebar } from './components/Navigation';
import { Toast } from './components/Overlays';
import { PrayerSettingsModal } from './components/PrayerSettingsModal';
import { usePWAInstall } from './hooks/usePWAInstall';
import { AujourdhuiScreen } from './screens/AujourdhuiScreen';
import { FocusScreen } from './screens/FocusScreen';
import { ProfilScreen } from './screens/ProfilScreen';
import { ProgrammeScreen } from './screens/ProgrammeScreen';
import { ProgresScreen } from './screens/ProgresScreen';
import { useAppState } from './store/useAppState';
import type { DomainName, FocusLaunchPreset, PrayerName, TabId } from './types';

export default function App() {
  const {
    state,
    toggleTaskDone,
    addTask,
    deleteTask,
    snoozeTask,
    toggleTaskAlarm,
    setSelectedProgramDay,
    toggleChallengeDone,
    updateChallengeTitle,
    applyProgramDayToToday,
    addFocusSession,
    markWisdomRead,
    markHabitChapterRead,
    setLastHabitChapterIndex,
    toggleSound,
    toggleVibration,
    toggleDarkMode,
    updatePrayerSettings,
    updateSundayNote,
    updateProfile,
    claimReward,
    addReward,
    addBook,
    updateBookProgress,
    importPlanningBulk,
    importBackup,
  } = useAppState();

  const [activeTab, setActiveTab] = useState<TabId>('aujourdhui');
  const [prayerModalOpen, setPrayerModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [installBannerDismissed, setInstallBannerDismissed] = useState(() => {
    try {
      return window.sessionStorage.getItem('pwa_banner_dismissed') === '1';
    } catch {
      return false;
    }
  });
  const [focusLaunchPreset, setFocusLaunchPreset] = useState<FocusLaunchPreset | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const pwaInstall = usePWAInstall();

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleSelectTab = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchFocus = (preset: FocusLaunchPreset) => {
    setFocusLaunchPreset(preset);
    handleSelectTab('focus');
  };

  const handleAddChallengeToToday = (
    domain: DomainName,
    title: string,
    prayer: PrayerName
  ) => {
    const exists = state.tasks.some(
      (t) => t.title.toLowerCase() === title.toLowerCase()
    );
    if (exists) {
      showToast(`Déjà présent dans Aujourd'hui`);
      return;
    }
    addTask({
      title,
      domain,
      prayer,
      durationMin: domain === 'Mental' ? 5 : domain === 'Corps' ? 15 : 20,
    });
    showToast(`Défi ${domain} ajouté à Aujourd'hui`);
  };

  const handleAddHabitExerciseToToday = (payload: {
    title: string;
    domain: DomainName;
    prayer: PrayerName;
    durationMin: number;
  }) => {
    const exists = state.tasks.some(
      (t) => t.title.toLowerCase() === payload.title.toLowerCase()
    );
    if (exists) return false;
    addTask(payload);
    return true;
  };

  const handleExportBackup = () => {
    try {
      const json = JSON.stringify(state, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `serenite-elan-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Sauvegarde locale téléchargée');
    } catch {
      showToast('Impossible de créer la sauvegarde');
    }
  };

  return (
    <div className="min-h-screen bg-surface-canvas text-ink flex">
      {/* Sidebar desktop */}
      <DesktopSidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        selectedCity={state.selectedCity}
        darkMode={state.darkMode}
        onToggleDarkMode={() => {
          toggleDarkMode();
          showToast(!state.darkMode ? 'Mode sombre activé' : 'Mode clair actif');
        }}
        onOpenPrayerModal={() => setPrayerModalOpen(true)}
        onOpenInstallModal={() => setInstallModalOpen(true)}
        isAppInstalled={pwaInstall.isInstalled}
        streakDays={state.streakDays}
      />

      {/* Zone de contenu principale */}
      <main className="flex-1 w-full max-w-[430px] lg:max-w-[1120px] mx-auto px-5 lg:px-10 pt-6 lg:pt-10 pb-28 lg:pb-12">
        {!pwaInstall.isInstalled &&
          !installBannerDismissed &&
          activeTab === 'aujourdhui' && (
            <div className="mb-4 rounded-[18px] bg-surface-lowest border border-outline-soft/50 shadow-sm p-3 flex items-center justify-between gap-3 animate-card-enter lg:hidden">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/pwa-192x192.png"
                  alt="Sérénité & Élan"
                  className="w-10 h-10 rounded-[11px] shadow-sm shrink-0 object-cover"
                />
                <div className="flex flex-col min-w-0">
                  <span className="text-[13px] font-semibold text-ink truncate">
                    Installer l’application
                  </span>
                  <span className="text-[11px] text-ink-muted truncate">
                    Accès rapide depuis l’écran d’accueil
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    if (pwaInstall.isInstallable) {
                      const ok = await pwaInstall.install();
                      if (ok) showToast('Application installée');
                    } else {
                      setInstallModalOpen(true);
                    }
                  }}
                  className="px-3 py-1.5 rounded-full bg-primary text-on-primary text-[12px] font-semibold inline-flex items-center gap-1 transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Installer</span>
                </button>
                <button
                  type="button"
                  aria-label="Fermer la bannière d’installation"
                  onClick={() => {
                    setInstallBannerDismissed(true);
                    try {
                      window.sessionStorage.setItem('pwa_banner_dismissed', '1');
                    } catch {
                      // ignore storage errors
                    }
                  }}
                  className="w-7 h-7 rounded-full inline-flex items-center justify-center text-ink-muted hover:bg-surface-low cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

        <div key={activeTab} className="animate-page-enter">
          {activeTab === 'aujourdhui' && (
          <AujourdhuiScreen
            userName={state.userName}
            selectedCity={state.selectedCity}
            prayerOffsets={state.prayerOffsets}
            currentPrayer={state.currentPrayer}
            streakDays={state.streakDays}
            tasks={state.tasks}
            onToggleTask={toggleTaskDone}
            onAddTask={addTask}
            onDeleteTask={deleteTask}
            onSnoozeTask={snoozeTask}
            onToggleTaskAlarm={toggleTaskAlarm}
            onLaunchFocus={handleLaunchFocus}
            onOpenPrayerModal={() => setPrayerModalOpen(true)}
            onToast={showToast}
          />
        )}

        {activeTab === 'programme' && (
          <ProgrammeScreen
            programDays={state.programDays}
            selectedDayIndex={state.selectedProgramDay}
            tasks={state.tasks}
            onSelectDay={setSelectedProgramDay}
            onToggleChallenge={toggleChallengeDone}
            onUpdateChallengeTitle={updateChallengeTitle}
            onAddChallengeToToday={handleAddChallengeToToday}
            onApplyDayToToday={applyProgramDayToToday}
            onLaunchFocus={handleLaunchFocus}
            onOpenImportModal={() => setImportModalOpen(true)}
            onToast={showToast}
          />
        )}

        {activeTab === 'focus' && (
          <FocusScreen
            totalFocusMinutes={state.totalFocusMinutes}
            soundEnabled={state.soundEnabled}
            vibrationEnabled={state.vibrationEnabled}
            readWisdomPowerIds={state.readWisdomPowerIds}
            readWisdomFriendsIds={state.readWisdomFriendsIds}
            readHabitChapterIds={state.readHabitChapterIds}
            lastHabitChapterIndex={state.lastHabitChapterIndex}
            tasks={state.tasks}
            launchPreset={focusLaunchPreset}
            onClearLaunchPreset={() => setFocusLaunchPreset(null)}
            onCompleteSession={addFocusSession}
            onToggleSound={toggleSound}
            onToggleVibration={toggleVibration}
            onMarkWisdomRead={markWisdomRead}
            onMarkHabitChapterRead={markHabitChapterRead}
            onChangeHabitChapterIndex={setLastHabitChapterIndex}
            onAddHabitExerciseToToday={handleAddHabitExerciseToToday}
            onToast={showToast}
          />
        )}

        {activeTab === 'progres' && (
          <ProgresScreen
            streakDays={state.streakDays}
            bestStreak={state.bestStreak}
            tasks={state.tasks}
            programDays={state.programDays}
            weeklyHistory={state.weeklyHistory}
            monthlyHistory={state.monthlyHistory}
            domainBaseStats={state.domainBaseStats}
            sundayNote={state.sundayNote}
            onUpdateSundayNote={updateSundayNote}
            onToast={showToast}
          />
        )}

        {activeTab === 'profil' && (
          <ProfilScreen
            fullName={state.fullName}
            avatarDataUrl={state.avatarDataUrl}
            xpPoints={state.xpPoints}
            streakDays={state.streakDays}
            totalFocusMinutes={state.totalFocusMinutes}
            selectedCity={state.selectedCity}
            darkMode={state.darkMode}
            rewards={state.rewards}
            books={state.books}
            badges={state.badges}
            onUpdateProfile={(payload) => {
              updateProfile(payload);
              showToast('Profil mis à jour');
            }}
            onClaimReward={claimReward}
            onAddReward={addReward}
            onAddBook={addBook}
            onUpdateBookProgress={updateBookProgress}
            onOpenPrayerModal={() => setPrayerModalOpen(true)}
            onOpenImportModal={() => setImportModalOpen(true)}
            onOpenInstallModal={() => setInstallModalOpen(true)}
            isAppInstalled={pwaInstall.isInstalled}
            onToggleDarkMode={() => {
              toggleDarkMode();
              showToast(!state.darkMode ? 'Mode sombre activé' : 'Mode clair actif');
            }}
            onExportBackup={handleExportBackup}
            onImportBackup={importBackup}
            onToast={showToast}
          />
        )}
        </div>
      </main>

      {/* Navigation inférieure mobile */}
      <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />

      {/* Modale globale Ville & Ajustement des prières */}
      <PrayerSettingsModal
        open={prayerModalOpen}
        onClose={() => setPrayerModalOpen(false)}
        selectedCity={state.selectedCity}
        prayerOffsets={state.prayerOffsets}
        onSave={(city, offsets) => {
          updatePrayerSettings(city, offsets);
          showToast(`Horaires de ${city} enregistrés`);
        }}
      />

      {/* Modale globale Import Excel / CSV */}
      <ExcelImportModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        tasks={state.tasks}
        programDays={state.programDays}
        onConfirmImport={(newTasks, newChallenges) => {
          importPlanningBulk(newTasks, newChallenges);
          const total = newTasks.length + newChallenges.length;
          showToast(
            `${total} élément(s) ajouté(s) (${newTasks.length} jour, ${newChallenges.length} semaine)`
          );
        }}
        onToast={showToast}
      />

      {/* Modale globale Installer sur mobile */}
      <InstallAppModal
        open={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        isInstallable={pwaInstall.isInstallable}
        isIOS={pwaInstall.isIOS}
        isInstalled={pwaInstall.isInstalled}
        onNativeInstall={pwaInstall.install}
        onToast={showToast}
      />

      {/* Toast discret */}
      <Toast message={toastMessage} />
    </div>
  );
}
