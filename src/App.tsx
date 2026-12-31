import { Download, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ExcelImportModal } from './components/ExcelImportModal';
import { InstallAppModal } from './components/InstallAppModal';
import { BottomNav, DesktopSidebar } from './components/Navigation';
import { Toast } from './components/Overlays';
import { PrayerSettingsModal } from './components/PrayerSettingsModal';
import { ResetProgressModal } from './components/ResetProgressModal';
import { TaskCelebration, type CelebrationEvent } from './components/TaskCelebration';
import { useCloudAuth } from './hooks/useCloudAuth';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useTaskAlarms } from './hooks/useTaskAlarms';
import { loadCloudState, saveCloudState } from './lib/cloudStore';
import { FOCUS_MODES, INITIAL_STATE } from './data/seedData';
import { AujourdhuiScreen } from './screens/AujourdhuiScreen';
import { FocusScreen } from './screens/FocusScreen';
import { ProfilScreen } from './screens/ProfilScreen';
import { ProgrammeScreen } from './screens/ProgrammeScreen';
import { ProgresScreen } from './screens/ProgresScreen';
import { useAppState } from './store/useAppState';
import type {
  DomainName,
  FocusLaunchPreset,
  FocusModeId,
  PrayerName,
  TabId,
} from './types';
import {
  getLocalDateKey,
  getNotificationPermission,
  requestNotificationPermission,
  showLocalNotification,
  type AppNotificationPermission,
} from './utils/notifications';
import {
  getCurrentPushStatus,
  sendTestWebPush,
  subscribeWebPush,
  syncWebPushAlarms,
  unsubscribeWebPush,
} from './utils/webPushClient';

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
    resetChallenges,
    resetAppProgress,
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
    togglePrayerDone,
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
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [celebration, setCelebration] = useState<CelebrationEvent | null>(null);
  const celebrationTimerRef = useRef<number | null>(null);
  const celebrationSeqRef = useRef(0);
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
  const [pushActive, setPushActive] = useState(false);
  const pushSyncTimerRef = useRef<number | null>(null);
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

  const triggerCelebration = useCallback(
    (label: string, milestone?: 'goal70' | 'all100') => {
      celebrationSeqRef.current += 1;
      setCelebration({ id: celebrationSeqRef.current, label, milestone });
      if (stateRef.current.vibrationEnabled && 'vibrate' in navigator) {
        navigator.vibrate?.(milestone ? [35, 50, 75] : [25]);
      }
      if (celebrationTimerRef.current) {
        window.clearTimeout(celebrationTimerRef.current);
      }
      celebrationTimerRef.current = window.setTimeout(() => {
        setCelebration(null);
      }, 1250);
    },
    []
  );

  const handleToggleTaskWithCelebration = useCallback(
    (taskId: string) => {
      const prevTasks = stateRef.current.tasks;
      const total = prevTasks.length;
      const prevDone = prevTasks.filter((t) => t.done).length;
      const becameDone = toggleTaskDone(taskId);
      if (becameDone && total > 0) {
        const nextDone = prevDone + 1;
        const prevPct = Math.round((prevDone / total) * 100);
        const nextPct = Math.round((nextDone / total) * 100);
        if (nextPct === 100 && prevPct < 100) {
          triggerCelebration('Journée 100 % ! +10 pts', 'all100');
        } else if (nextPct >= 70 && prevPct < 70) {
          triggerCelebration('Cap 70 % validé ! +10 pts', 'goal70');
        } else {
          triggerCelebration('Bravo ! +10 pts');
        }
      }
      return becameDone;
    },
    [toggleTaskDone, triggerCelebration]
  );

  const handleToggleChallengeWithCelebration = useCallback(
    (dayIndex: number, challengeId: string) => {
      const becameDone = toggleChallengeDone(dayIndex, challengeId);
      if (becameDone) {
        triggerCelebration('Défi réussi ! +10 pts');
      }
      return becameDone;
    },
    [toggleChallengeDone, triggerCelebration]
  );

  const handleMarkWisdomReadWithCelebration = useCallback(
    (entryId: string, kind: 'power' | 'friends') => {
      const awarded = markWisdomRead(entryId, kind);
      if (awarded) {
        triggerCelebration(
          kind === 'power' ? 'Loi intégrée ! +10 pts' : 'Principe intégré ! +10 pts'
        );
      }
      return awarded;
    },
    [markWisdomRead, triggerCelebration]
  );

  const handleTogglePrayerWithCelebration = useCallback(
    (prayer: PrayerName) => {
      const todayKey = getLocalDateKey();
      const prevPrayers =
        stateRef.current.prayersDoneDate === todayKey
          ? stateRef.current.prayersDone
          : null;
      const prevCount = prevPrayers
        ? Object.values(prevPrayers).filter(Boolean).length
        : 0;
      const becameDone = togglePrayerDone(prayer);
      if (becameDone) {
        const nextCount = prevCount + 1;
        if (nextCount >= 5) {
          triggerCelebration('5 / 5 prières accomplies ! +10 pts', 'all100');
        } else {
          triggerCelebration(`${prayer} accomplie ! +10 pts`);
        }
      }
      return becameDone;
    },
    [togglePrayerDone, triggerCelebration]
  );

  const handleAddFocusSessionWithCelebration = useCallback(
    (minutes: number, mode: FocusModeId = 'travail', note?: string) => {
      addFocusSession(minutes, mode, note);
      triggerCelebration(`+${minutes} min ${FOCUS_MODES[mode].label} !`);
    },
    [addFocusSession, triggerCelebration]
  );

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

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const hasSub = await getCurrentPushStatus();
      if (cancelled) return;
      if (hasSub) {
        setPushActive(true);
        if (stateRef.current.notificationsEnabled && getNotificationPermission() === 'granted') {
          const synced = await syncWebPushAlarms(stateRef.current.tasks, true);
          if (!cancelled) setPushActive(synced);
        }
      } else if (
        stateRef.current.notificationsEnabled &&
        getNotificationPermission() === 'granted'
      ) {
        const result = await subscribeWebPush(stateRef.current.tasks);
        if (!cancelled) setPushActive(result.ok);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep server-side push alarms synced whenever tasks or notifications preference changes
  useEffect(() => {
    if (!pushActive && !(state.notificationsEnabled && notificationPermission === 'granted')) {
      return;
    }
    if (pushSyncTimerRef.current) {
      window.clearTimeout(pushSyncTimerRef.current);
    }
    pushSyncTimerRef.current = window.setTimeout(() => {
      pushSyncTimerRef.current = null;
      if (!state.notificationsEnabled || notificationPermission !== 'granted') return;
      if (pushActive) {
        void syncWebPushAlarms(state.tasks, true);
      }
    }, 600);
    return () => {
      if (pushSyncTimerRef.current) {
        window.clearTimeout(pushSyncTimerRef.current);
        pushSyncTimerRef.current = null;
      }
    };
  }, [state.tasks, state.notificationsEnabled, notificationPermission, pushActive]);

  const handleToggleNotifications = useCallback(async () => {
    const currentPermission = getNotificationPermission();
    setNotificationPermission(currentPermission);

    if (currentPermission === 'unsupported') {
      showToast('Notifications non prises en charge par ce navigateur');
      return;
    }

    if (state.notificationsEnabled && currentPermission === 'granted') {
      setNotificationsEnabled(false);
      setPushActive(false);
      await unsubscribeWebPush();
      showToast('Notifications d’alarmes désactivées');
      return;
    }

    if (currentPermission === 'denied') {
      setNotificationsEnabled(false);
      setPushActive(false);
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
      const subResult = await subscribeWebPush(stateRef.current.tasks);
      setPushActive(subResult.ok);
      showToast(
        subResult.ok
          ? 'Rappels push activés (même l’app fermée)'
          : 'Notifications activées quand l’app est ouverte'
      );
    } else if (permission === 'denied') {
      setNotificationsEnabled(false);
      setPushActive(false);
      showToast('Autorisation refusée dans le navigateur');
    }
  }, [state.notificationsEnabled, setNotificationsEnabled, showToast]);

  const handleTestNotification = useCallback(async () => {
    if (pushActive) {
      const sentPush = await sendTestWebPush();
      if (sentPush) {
        showToast('Notification push de test envoyée');
        return;
      }
    }
    const sent = await showLocalNotification('Sérénité & Élan', {
      body: 'Les notifications d’alarmes sont bien actives.',
      tag: 'serenite-test-notification',
    });
    showToast(
      sent
        ? 'Notification de test envoyée'
        : 'Impossible d’envoyer la notification de test'
    );
  }, [pushActive, showToast]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      if (celebrationTimerRef.current) window.clearTimeout(celebrationTimerRef.current);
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
            prayersDone={state.prayersDone}
            prayersDoneDate={state.prayersDoneDate}
            streakDays={state.streakDays}
            tasks={state.tasks}
            notificationsEnabled={state.notificationsEnabled}
            notificationPermission={notificationPermission}
            pushActive={pushActive}
            onToggleNotifications={handleToggleNotifications}
            onTestNotification={handleTestNotification}
            onToggleTask={handleToggleTaskWithCelebration}
            onTogglePrayerDone={handleTogglePrayerWithCelebration}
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
            onToggleChallenge={handleToggleChallengeWithCelebration}
            onResetChallenges={resetChallenges}
            onOpenFullReset={() => setResetModalOpen(true)}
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
            onCompleteSession={handleAddFocusSessionWithCelebration}
            onToggleSound={toggleSound}
            onToggleVibration={toggleVibration}
            onMarkWisdomRead={handleMarkWisdomReadWithCelebration}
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
            focusMinutesByMode={state.focusMinutesByMode}
            focusSessions={state.focusSessions}
            sundayNote={state.sundayNote}
            onAddManualSession={handleAddFocusSessionWithCelebration}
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
            pushActive={pushActive}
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
            onOpenFullReset={() => setResetModalOpen(true)}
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

      {/* Modale globale Remise à zéro complète */}
      <ResetProgressModal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        onExportBackup={handleExportBackup}
        onConfirmReset={() => {
          resetAppProgress();
          showToast('Nouveau départ · tâches et programmes conservés');
        }}
      />

      {/* Animation de célébration à chaque tâche terminée */}
      <TaskCelebration event={celebration} />

      {/* Toast discret */}
      <Toast message={toastMessage} />
    </div>
  );
}
