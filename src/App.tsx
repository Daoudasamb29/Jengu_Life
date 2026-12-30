import { Download, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ExcelImportModal } from './components/ExcelImportModal';
import { InstallAppModal } from './components/InstallAppModal';
import { BottomNav, DesktopSidebar } from './components/Navigation';
import { Toast } from './components/Overlays';
import { PrayerSettingsModal } from './components/PrayerSettingsModal';
import { useCloudAuth } from './hooks/useCloudAuth';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useTaskAlarms } from './hooks/useTaskAlarms';
import { loadCloudState, saveCloudState } from './lib/cloudStore';
import { INITIAL_STATE } from './data/seedData';
import { AujourdhuiScreen } from './screens/AujourdhuiScreen';
import { FocusScreen } from './screens/FocusScreen';
import { ProfilScreen } from './screens/ProfilScreen';
import { ProgrammeScreen } from './screens/ProgrammeScreen';
import { ProgresScreen } from './screens/ProgresScreen';
import { useAppState } from './store/useAppState';
import type { DomainName, FocusLaunchPreset, PrayerName, TabId } from './types';
import {
  getNotificationPermission,
  requestNotificationPermission,
  showLocalNotification,
  type AppNotificationPermission,
} from './utils/notifications';

export default function App() {
  const {
    state,
    applyRemoteState,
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
    setNotificationsEnabled,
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
  const cloudAuth = useCloudAuth();
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [notificationPermission, setNotificationPermission] =
    useState<AppNotificationPermission>(() => getNotificationPermission());
  const hydratedUidRef = useRef<string | null>(null);
  const skipNextPushRef = useRef(false);
  const dirtyDuringHydrationRef = useRef(false);
  const initialMountRef = useRef(true);
  const hasPendingSaveRef = useRef(false);
  const stateRef = useRef(state);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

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
    const syncPermission = () => {
      setNotificationPermission(getNotificationPermission());
    };
    window.addEventListener('focus', syncPermission);
    return () => window.removeEventListener('focus', syncPermission);
  }, []);

  useTaskAlarms({
    tasks: state.tasks,
    notificationsEnabled:
      state.notificationsEnabled && notificationPermission === 'granted',
    soundEnabled: state.soundEnabled,
    vibrationEnabled: state.vibrationEnabled,
    onAlarmTriggered: useCallback(
      (task) => {
        showToast(`Rappel (${task.alarmTime}) · ${task.title}`);
      },
      [showToast]
    ),
  });

  const handleToggleNotifications = useCallback(async () => {
    const currentPermission = getNotificationPermission();
    setNotificationPermission(currentPermission);

    if (currentPermission === 'unsupported') {
      showToast('Notifications non prises en charge par ce navigateur');
      return;
    }

    if (state.notificationsEnabled && currentPermission === 'granted') {
      setNotificationsEnabled(false);
      showToast('Notifications d’alarmes désactivées');
      return;
    }

    if (currentPermission === 'denied') {
      setNotificationsEnabled(false);
      showToast('Notifications bloquées dans les réglages du navigateur');
      return;
    }

    const permission =
      currentPermission === 'granted'
        ? 'granted'
        : await requestNotificationPermission();
    setNotificationPermission(permission);

    if (permission === 'granted') {
      setNotificationsEnabled(true);
      showToast('Notifications d’alarmes activées');
    } else if (permission === 'denied') {
      setNotificationsEnabled(false);
      showToast('Autorisation refusée dans le navigateur');
    }
  }, [state.notificationsEnabled, setNotificationsEnabled, showToast]);

  const handleTestNotification = useCallback(async () => {
    const sent = await showLocalNotification('Sérénité & Élan', {
      body: 'Les notifications d’alarmes sont bien actives.',
      tag: 'serenite-test-notification',
    });
    showToast(
      sent
        ? 'Notification de test envoyée'
        : 'Impossible d’envoyer la notification de test'
    );
  }, [showToast]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  // Load cloud state on Google sign-in (or upload local state on very first sign-in)
  useEffect(() => {
    const uid = cloudAuth.user?.uid ?? null;
    if (!uid) {
      hydratedUidRef.current = null;
      dirtyDuringHydrationRef.current = false;
      hasPendingSaveRef.current = false;
      setCloudError(null);
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      return;
    }

    if (hydratedUidRef.current === uid) return;

    let cancelled = false;
    dirtyDuringHydrationRef.current = false;
    (async () => {
      try {
        setCloudError(null);
        const remoteState = await loadCloudState(uid);
        if (cancelled) return;

        const googleDisplayName = cloudAuth.user?.displayName?.trim() || '';
        const shouldSyncGoogleName = (name?: string) =>
          Boolean(googleDisplayName) && (!name || name === INITIAL_STATE.fullName);

        if (remoteState && !dirtyDuringHydrationRef.current) {
          if (shouldSyncGoogleName(remoteState.fullName)) {
            const firstWord =
              googleDisplayName.split(/\s+/)[0] || googleDisplayName;
            const mergedRemote = {
              ...remoteState,
              fullName: googleDisplayName,
              userName: firstWord,
            };
            skipNextPushRef.current = false;
            applyRemoteState(mergedRemote);
          } else {
            skipNextPushRef.current = true;
            applyRemoteState(remoteState);
          }
          showToast('Données synchronisées depuis votre compte');
        } else {
          // Very first login (or local changes happened during fetch): save current local state
          const baseState = stateRef.current;
          const nextState = shouldSyncGoogleName(baseState.fullName)
            ? {
                ...baseState,
                fullName: googleDisplayName,
                userName: googleDisplayName.split(/\s+/)[0] || googleDisplayName,
              }
            : baseState;
          if (nextState !== baseState) {
            skipNextPushRef.current = true;
            applyRemoteState(nextState);
          }
          await saveCloudState(uid, nextState);
          showToast(
            dirtyDuringHydrationRef.current
              ? 'Vos modifications locales ont été synchronisées'
              : 'Vos données locales ont été sauvegardées'
          );
        }
        hydratedUidRef.current = uid;
        dirtyDuringHydrationRef.current = false;
      } catch (err) {
        if (!cancelled) {
          console.error('Cloud hydration failed:', err);
          setCloudError(
            'Impossible de charger votre sauvegarde en ligne pour le moment.'
          );
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [cloudAuth.user?.uid, cloudAuth.user?.displayName, applyRemoteState, showToast]);

  // Save state changes to cloud storage (Firestore or PostgreSQL API, debounced)
  useEffect(() => {
    if (initialMountRef.current) {
      initialMountRef.current = false;
      return;
    }

    const uid = cloudAuth.user?.uid ?? null;
    if (!uid) return;

    if (hydratedUidRef.current !== uid) {
      dirtyDuringHydrationRef.current = true;
      return;
    }

    if (skipNextPushRef.current) {
      skipNextPushRef.current = false;
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      hasPendingSaveRef.current = false;
      return;
    }

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    hasPendingSaveRef.current = true;

    saveTimerRef.current = window.setTimeout(async () => {
      saveTimerRef.current = null;
      hasPendingSaveRef.current = false;
      try {
        await saveCloudState(uid, state);
        setCloudError(null);
      } catch (err) {
        console.error('Cloud save failed:', err);
        setCloudError(
          'Impossible d’enregistrer vos derniers changements en ligne.'
        );
      }
    }, 700);
  }, [state, cloudAuth.user?.uid]);

  // Flush pending cloud save when the tab is hidden or closed
  useEffect(() => {
    const flushPendingSave = () => {
      const uid = cloudAuth.user?.uid ?? null;
      if (!uid || hydratedUidRef.current !== uid || !hasPendingSaveRef.current) return;
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      hasPendingSaveRef.current = false;
      void saveCloudState(uid, stateRef.current, { keepalive: true }).catch(() => {
        // LocalStorage already holds the latest snapshot
      });
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') flushPendingSave();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', flushPendingSave);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', flushPendingSave);
    };
  }, [cloudAuth.user?.uid]);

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
            notificationsEnabled={state.notificationsEnabled}
            notificationPermission={notificationPermission}
            onToggleNotifications={handleToggleNotifications}
            onTestNotification={handleTestNotification}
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
            notificationsEnabled={state.notificationsEnabled}
            notificationPermission={notificationPermission}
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
            authUser={cloudAuth.user}
            authReady={cloudAuth.authReady}
            signingIn={cloudAuth.signingIn}
            accountError={cloudAuth.authError || cloudError}
            onSignInGoogle={async () => {
              cloudAuth.clearError();
              const signedInUser = await cloudAuth.signIn();
              if (signedInUser) {
                showToast('Compte Google connecté');
              }
            }}
            onSignOutGoogle={async () => {
              await cloudAuth.signOut();
              showToast('Vous êtes déconnecté');
            }}
            onToggleNotifications={handleToggleNotifications}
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
