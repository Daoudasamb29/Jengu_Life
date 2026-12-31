import { useCallback, useEffect, useRef, useState } from 'react';
import { INITIAL_STATE } from '../data/seedData';
import type {
  AppState,
  BookItem,
  DailyTask,
  DomainName,
  FocusModeId,
  FocusSessionLog,
  PrayerName,
  RewardItem,
} from '../types';
import {
  addMinutesToTime,
  extractDurationMinutes,
  normalizeTextKey,
} from '../utils/helpers';
import { clearFiredAlarms } from '../hooks/useTaskAlarms';
import { getWeekDayIndex } from '../utils/dates';
import { getLocalDateKey } from '../utils/notifications';
import type {
  ImportedChallenge,
  ImportedDailyTask,
} from '../utils/planningSpreadsheet';

const STORAGE_KEY = 'serenite_elan_state_v1';

const EMPTY_PRAYERS_DONE: Record<PrayerName, boolean> = {
  Fajr: false,
  Dhuhr: false,
  Asr: false,
  Maghrib: false,
  Isha: false,
};

const EMPTY_FOCUS_BY_MODE: Record<FocusModeId, number> = {
  travail: 0,
  sport: 0,
  respiration: 0,
  lecture: 0,
};

const MAX_FOCUS_SESSIONS = 80;

export function isValidBackupState(value: unknown): value is Partial<AppState> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const parsed = value as Partial<AppState>;
  if (!Array.isArray(parsed.tasks)) return false;
  const tasksValid = parsed.tasks.every(
    (t) =>
      t &&
      typeof t === 'object' &&
      typeof t.id === 'string' &&
      typeof t.title === 'string' &&
      typeof t.prayer === 'string' &&
      typeof t.domain === 'string' &&
      typeof t.durationMin === 'number' &&
      Number.isFinite(t.durationMin) &&
      typeof t.done === 'boolean'
  );
  if (!tasksValid) return false;
  if (parsed.programDays !== undefined && !Array.isArray(parsed.programDays)) return false;
  if (parsed.rewards !== undefined && !Array.isArray(parsed.rewards)) return false;
  if (parsed.books !== undefined && !Array.isArray(parsed.books)) return false;
  if (parsed.badges !== undefined && !Array.isArray(parsed.badges)) return false;
  if (parsed.weeklyHistory !== undefined && !Array.isArray(parsed.weeklyHistory)) return false;
  if (parsed.monthlyHistory !== undefined && !Array.isArray(parsed.monthlyHistory)) return false;
  if (
    parsed.xpPoints !== undefined &&
    (typeof parsed.xpPoints !== 'number' || !Number.isFinite(parsed.xpPoints) || parsed.xpPoints < 0)
  ) {
    return false;
  }
  return true;
}

export function mergeWithDefaults(parsed: Partial<AppState>): AppState {
  const savedTasks = Array.isArray(parsed.tasks) ? parsed.tasks : INITIAL_STATE.tasks;
  const existingKeys = new Set(
    savedTasks.map((t) => `${t.prayer}|${normalizeTextKey(t.title)}`)
  );
  const enrichedTasks = savedTasks.map((task) => {
    const seedMatch = INITIAL_STATE.tasks.find((s) => s.id === task.id);
    if (seedMatch && !task.alarmTime && seedMatch.alarmTime) {
      return {
        ...task,
        alarmTime: seedMatch.alarmTime,
        alarmEnabled: seedMatch.alarmEnabled,
      };
    }
    return task;
  });
  INITIAL_STATE.tasks.forEach((seedTask) => {
    const key = `${seedTask.prayer}|${normalizeTextKey(seedTask.title)}`;
    if (!existingKeys.has(key) && !savedTasks.some((t) => t.id === seedTask.id)) {
      enrichedTasks.push(seedTask);
    }
  });

  const todayKey = getLocalDateKey();
  const prayersAreToday = parsed.prayersDoneDate === todayKey;

  return {
    ...INITIAL_STATE,
    ...parsed,
    tasks: enrichedTasks,
    prayerOffsets: {
      ...INITIAL_STATE.prayerOffsets,
      ...(parsed.prayerOffsets || {}),
    },
    prayersDoneDate: todayKey,
    prayersDone: prayersAreToday
      ? {
          ...EMPTY_PRAYERS_DONE,
          ...(parsed.prayersDone || {}),
        }
      : { ...EMPTY_PRAYERS_DONE },
    focusMinutesByMode: {
      ...EMPTY_FOCUS_BY_MODE,
      ...(parsed.focusMinutesByMode || {}),
    },
    focusSessions: Array.isArray(parsed.focusSessions) ? parsed.focusSessions : [],
    domainBaseStats: {
      ...INITIAL_STATE.domainBaseStats,
      ...(parsed.domainBaseStats || {}),
    },
    readHabitChapterIds: Array.isArray(parsed.readHabitChapterIds)
      ? parsed.readHabitChapterIds
      : [],
    lastHabitChapterIndex:
      typeof parsed.lastHabitChapterIndex === 'number'
        ? parsed.lastHabitChapterIndex
        : 0,
  };
}

function loadState(): AppState {
  const todayIdx = getWeekDayIndex();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...INITIAL_STATE, selectedProgramDay: todayIdx };
    const parsed = JSON.parse(raw) as unknown;
    if (!isValidBackupState(parsed)) {
      return { ...INITIAL_STATE, selectedProgramDay: todayIdx };
    }
    return { ...mergeWithDefaults(parsed), selectedProgramDay: todayIdx };
  } catch {
    return { ...INITIAL_STATE, selectedProgramDay: todayIdx };
  }
}

export function useAppState() {
  const [state, setState] = useState<AppState>(loadState);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted browsing contexts
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  const toggleTaskDone = useCallback((taskId: string) => {
    const currentTask = stateRef.current.tasks.find((t) => t.id === taskId);
    const expectedBecameDone = currentTask ? !currentTask.done : false;
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === taskId);
      if (!target) return prev;
      const becameDone = !target.done;
      const toggledTitleKey = normalizeTextKey(target.title);
      const nextTasks = prev.tasks.map((t) =>
        t.id === taskId ? { ...t, done: becameDone } : t
      );
      // Two-way sync with matching challenges in Programme
      const nextProgramDays = toggledTitleKey
        ? prev.programDays.map((day) => ({
            ...day,
            challenges: day.challenges.map((c) =>
              normalizeTextKey(c.title) === toggledTitleKey
                ? { ...c, done: becameDone }
                : c
            ),
          }))
        : prev.programDays;
      const xpDelta = becameDone ? 10 : -10;
      return {
        ...prev,
        tasks: nextTasks,
        programDays: nextProgramDays,
        xpPoints: Math.max(0, prev.xpPoints + xpDelta),
      };
    });
    return expectedBecameDone;
  }, []);

  const addTask = useCallback(
    (payload: {
      title: string;
      prayer: PrayerName;
      domain: DomainName;
      durationMin: number;
      alarmTime?: string;
    }) => {
      const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const newTask: DailyTask = {
        id,
        title: payload.title.trim(),
        prayer: payload.prayer,
        domain: payload.domain,
        durationMin: payload.durationMin,
        alarmTime: payload.alarmTime || undefined,
        alarmEnabled: Boolean(payload.alarmTime),
        done: false,
      };
      setState((prev) => ({
        ...prev,
        tasks: [...prev.tasks, newTask],
      }));
      return newTask;
    },
    []
  );

  const deleteTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  }, []);

  const snoozeTask = useCallback((taskId: string, minutes = 10) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const base = t.alarmTime || '14:30';
        return {
          ...t,
          alarmTime: addMinutesToTime(base, minutes),
          alarmEnabled: true,
        };
      }),
    }));
  }, []);

  const toggleTaskAlarm = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, alarmEnabled: !t.alarmEnabled } : t
      ),
    }));
  }, []);

  const setSelectedProgramDay = useCallback((dayIndex: number) => {
    setState((prev) => ({ ...prev, selectedProgramDay: dayIndex }));
  }, []);

  const toggleChallengeDone = useCallback((dayIndex: number, challengeId: string) => {
    const currentDay = stateRef.current.programDays.find((d) => d.dayIndex === dayIndex);
    const currentChallenge = currentDay?.challenges.find((c) => c.id === challengeId);
    const expectedBecameDone = currentChallenge ? !currentChallenge.done : false;
    setState((prev) => {
      const targetDay = prev.programDays.find((d) => d.dayIndex === dayIndex);
      const targetChallenge = targetDay?.challenges.find((c) => c.id === challengeId);
      if (!targetChallenge) return prev;
      const becameDone = !targetChallenge.done;
      const toggledTitleKey = normalizeTextKey(targetChallenge.title);
      const nextDays = prev.programDays.map((d) => {
        if (d.dayIndex !== dayIndex) return d;
        return {
          ...d,
          challenges: d.challenges.map((c) =>
            c.id === challengeId ? { ...c, done: becameDone } : c
          ),
        };
      });
      // Two-way sync with matching task in Aujourd'hui
      const nextTasks = toggledTitleKey
        ? prev.tasks.map((t) =>
            normalizeTextKey(t.title) === toggledTitleKey
              ? { ...t, done: becameDone }
              : t
          )
        : prev.tasks;
      return {
        ...prev,
        tasks: nextTasks,
        programDays: nextDays,
        xpPoints: Math.max(0, prev.xpPoints + (becameDone ? 10 : -10)),
      };
    });
    return expectedBecameDone;
  }, []);

  const resetChallenges = useCallback((dayIndex?: number): number => {
    const targetDays =
      dayIndex === undefined
        ? stateRef.current.programDays
        : stateRef.current.programDays.filter((d) => d.dayIndex === dayIndex);
    const expectedResetCount = targetDays.reduce(
      (sum, d) => sum + d.challenges.filter((c) => c.done).length,
      0
    );
    if (expectedResetCount === 0) return 0;

    setState((prev) => {
      const resetKeys = new Set<string>();
      const nextDays = prev.programDays.map((d) => {
        if (dayIndex !== undefined && d.dayIndex !== dayIndex) return d;
        return {
          ...d,
          challenges: d.challenges.map((c) => {
            if (!c.done) return c;
            resetKeys.add(normalizeTextKey(c.title));
            return { ...c, done: false };
          }),
        };
      });

      const nextTasks =
        resetKeys.size > 0
          ? prev.tasks.map((t) =>
              resetKeys.has(normalizeTextKey(t.title)) ? { ...t, done: false } : t
            )
          : prev.tasks;

      return {
        ...prev,
        programDays: nextDays,
        tasks: nextTasks,
      };
    });

    return expectedResetCount;
  }, []);

  const resetAppProgress = useCallback(() => {
    clearFiredAlarms();
    setState((prev) => ({
      ...prev,
      levelTitle: 'Niveau 1 · Débutant',
      xpPoints: 0,
      streakDays: 0,
      bestStreak: 0,
      totalFocusMinutes: 0,
      focusMinutesByMode: { ...EMPTY_FOCUS_BY_MODE },
      focusSessions: [],
      prayersDoneDate: getLocalDateKey(),
      prayersDone: { ...EMPTY_PRAYERS_DONE },
      tasks: prev.tasks.map((t) => ({ ...t, done: false })),
      programDays: prev.programDays.map((d) => ({
        ...d,
        challenges: d.challenges.map((c) => ({ ...c, done: false })),
      })),
      readWisdomPowerIds: [],
      readWisdomFriendsIds: [],
      readHabitChapterIds: [],
      lastHabitChapterIndex: 0,
      sundayNote: '',
      rewards: prev.rewards.map((r) => ({ ...r, claimed: false })),
      books: prev.books.map((b) => ({ ...b, currentPage: 0, finished: false })),
      badges: prev.badges.map((b) => ({ ...b, unlocked: false })),
      weeklyHistory: [0, 0, 0, 0, 0, 0, 0],
      monthlyHistory: [0, 0, 0, 0],
      domainBaseStats: {
        Spirituel: 0,
        Corps: 0,
        Mental: 0,
        'Parole & Confiance': 0,
        Lecture: 0,
        Création: 0,
      },
    }));
  }, []);

  const applyProgramDayToToday = useCallback((dayIndex: number): number => {
    const currentDay = stateRef.current.programDays.find((d) => d.dayIndex === dayIndex);
    const currentExistingKeys = new Set(
      stateRef.current.tasks.map((t) => normalizeTextKey(t.title))
    );
    const expectedAddedCount = currentDay
      ? currentDay.challenges.reduce((count, ch) => {
          const key = normalizeTextKey(ch.title);
          if (currentExistingKeys.has(key)) return count;
          currentExistingKeys.add(key);
          return count + 1;
        }, 0)
      : 0;
    const stamp = Date.now();
    setState((prev) => {
      const day = prev.programDays.find((d) => d.dayIndex === dayIndex);
      if (!day) return prev;
      const existingKeys = new Set(prev.tasks.map((t) => normalizeTextKey(t.title)));
      const newTasks: DailyTask[] = [];

      day.challenges.forEach((ch, idx) => {
        const key = normalizeTextKey(ch.title);
        if (existingKeys.has(key)) return;
        existingKeys.add(key);
        const prayer: PrayerName =
          ch.domain === 'Spirituel'
            ? 'Fajr'
            : ch.domain === 'Corps'
            ? 'Asr'
            : ch.domain === 'Mental'
            ? 'Maghrib'
            : ch.domain === 'Parole & Confiance'
            ? 'Asr'
            : 'Dhuhr';
        newTasks.push({
          id: `ch_${stamp}_${dayIndex}_${idx}`,
          title: ch.title,
          domain: ch.domain,
          prayer,
          durationMin: extractDurationMinutes(ch.title, 15),
          done: ch.done,
        });
      });

      if (newTasks.length === 0) return prev;
      return {
        ...prev,
        tasks: [...prev.tasks, ...newTasks],
      };
    });
    return expectedAddedCount;
  }, []);

  const updateChallengeTitle = useCallback(
    (dayIndex: number, challengeId: string, title: string) => {
      setState((prev) => {
        const trimmed = title.trim();
        if (!trimmed) return prev;
        const targetDay = prev.programDays.find((d) => d.dayIndex === dayIndex);
        const targetChallenge = targetDay?.challenges.find((c) => c.id === challengeId);
        if (!targetChallenge || targetChallenge.title === trimmed) return prev;
        const oldKey = normalizeTextKey(targetChallenge.title);
        const nextTasks = oldKey
          ? prev.tasks.map((t) =>
              normalizeTextKey(t.title) === oldKey ? { ...t, title: trimmed } : t
            )
          : prev.tasks;
        return {
          ...prev,
          tasks: nextTasks,
          programDays: prev.programDays.map((d) => {
            if (d.dayIndex !== dayIndex) return d;
            return {
              ...d,
              challenges: d.challenges.map((c) =>
                c.id === challengeId ? { ...c, title: trimmed } : c
              ),
            };
          }),
        };
      });
    },
    []
  );

  const addFocusSession = useCallback(
    (minutes: number, mode: FocusModeId = 'travail', note?: string) => {
      const safeMinutes = Math.max(1, Math.min(480, Math.round(minutes)));
      const now = new Date();
      const entry: FocusSessionLog = {
        id: `fs_${now.getTime()}_${Math.random().toString(36).slice(2, 6)}`,
        mode,
        minutes: safeMinutes,
        dateKey: getLocalDateKey(now),
        recordedAt: now.toISOString(),
        note: note?.trim() || undefined,
      };
      setState((prev) => {
        const currentByMode = {
          ...EMPTY_FOCUS_BY_MODE,
          ...(prev.focusMinutesByMode || {}),
        };
        const nextByMode = {
          ...currentByMode,
          [mode]: currentByMode[mode] + safeMinutes,
        };
        const nextSessions = [entry, ...(prev.focusSessions || [])].slice(
          0,
          MAX_FOCUS_SESSIONS
        );
        return {
          ...prev,
          totalFocusMinutes: prev.totalFocusMinutes + safeMinutes,
          focusMinutesByMode: nextByMode,
          focusSessions: nextSessions,
          xpPoints: prev.xpPoints + 15,
        };
      });
    },
    []
  );

  const markWisdomRead = useCallback((entryId: string, kind: 'power' | 'friends') => {
    const key = kind === 'power' ? 'readWisdomPowerIds' : 'readWisdomFriendsIds';
    const expectedAwarded = !stateRef.current[key].includes(entryId);
    setState((prev) => {
      if (prev[key].includes(entryId)) return prev;
      return {
        ...prev,
        [key]: [...prev[key], entryId],
        xpPoints: prev.xpPoints + 10,
      };
    });
    return expectedAwarded;
  }, []);

  const markHabitChapterRead = useCallback((chapterId: string) => {
    const expectedAwarded = !stateRef.current.readHabitChapterIds.includes(chapterId);
    setState((prev) => {
      if (prev.readHabitChapterIds.includes(chapterId)) return prev;
      return {
        ...prev,
        readHabitChapterIds: [...prev.readHabitChapterIds, chapterId],
        xpPoints: prev.xpPoints + 10,
      };
    });
    return expectedAwarded;
  }, []);

  const setLastHabitChapterIndex = useCallback((index: number) => {
    setState((prev) => ({
      ...prev,
      lastHabitChapterIndex: Math.max(0, index),
    }));
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const toggleVibration = useCallback(() => {
    setState((prev) => ({ ...prev, vibrationEnabled: !prev.vibrationEnabled }));
  }, []);

  const setNotificationsEnabled = useCallback((enabled: boolean) => {
    setState((prev) => ({ ...prev, notificationsEnabled: enabled }));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const updatePrayerSettings = useCallback(
    (city: string, offsets: Record<PrayerName, number>) => {
      setState((prev) => ({
        ...prev,
        selectedCity: city,
        prayerOffsets: offsets,
      }));
    },
    []
  );

  const togglePrayerDone = useCallback((prayer: PrayerName): boolean => {
    const todayKey = getLocalDateKey();
    const currentIsToday = stateRef.current.prayersDoneDate === todayKey;
    const currentDone = currentIsToday
      ? Boolean(stateRef.current.prayersDone?.[prayer])
      : false;
    const expectedBecameDone = !currentDone;

    setState((prev) => {
      const isToday = prev.prayersDoneDate === todayKey;
      const base = isToday
        ? { ...EMPTY_PRAYERS_DONE, ...(prev.prayersDone || {}) }
        : { ...EMPTY_PRAYERS_DONE };
      const becameDone = !base[prayer];
      return {
        ...prev,
        prayersDoneDate: todayKey,
        prayersDone: {
          ...base,
          [prayer]: becameDone,
        },
        xpPoints: Math.max(0, prev.xpPoints + (becameDone ? 10 : -10)),
      };
    });

    return expectedBecameDone;
  }, []);

  const updateSundayNote = useCallback((note: string) => {
    setState((prev) => ({ ...prev, sundayNote: note }));
  }, []);

  const updateProfile = useCallback(
    (payload: { fullName: string; avatarDataUrl?: string | null }) => {
      setState((prev) => {
        const nextFullName = payload.fullName.trim() || prev.fullName;
        const firstWord = nextFullName.split(/\s+/)[0] || nextFullName;
        const nextAvatar =
          payload.avatarDataUrl === undefined
            ? prev.avatarDataUrl
            : payload.avatarDataUrl === null
            ? undefined
            : payload.avatarDataUrl;
        return {
          ...prev,
          fullName: nextFullName,
          userName: firstWord,
          avatarDataUrl: nextAvatar,
        };
      });
    },
    []
  );

  const claimReward = useCallback((rewardId: string) => {
    setState((prev) => ({
      ...prev,
      rewards: prev.rewards.map((r) =>
        r.id === rewardId ? { ...r, claimed: true } : r
      ),
    }));
  }, []);

  const addReward = useCallback(
    (title: string, targetDays: number, icon: RewardItem['icon'] = 'gift') => {
      const item: RewardItem = {
        id: `rw_${Date.now()}`,
        title: title.trim(),
        targetDays: Math.max(1, targetDays),
        claimed: false,
        icon,
      };
      setState((prev) => ({
        ...prev,
        rewards: [...prev.rewards, item],
      }));
    },
    []
  );

  const addBook = useCallback((title: string, author: string, totalPages: number) => {
    const item: BookItem = {
      id: `bk_${Date.now()}`,
      title: title.trim(),
      author: author.trim() || 'Auteur inconnu',
      currentPage: 0,
      totalPages: Math.max(10, totalPages),
      finished: false,
    };
    setState((prev) => ({
      ...prev,
      books: [item, ...prev.books],
    }));
  }, []);

  const updateBookProgress = useCallback((bookId: string, nextPage: number) => {
    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) => {
        if (b.id !== bookId) return b;
        const clamped = Math.max(0, Math.min(b.totalPages, nextPage));
        const finished = clamped >= b.totalPages;
        return { ...b, currentPage: clamped, finished };
      }),
    }));
  }, []);

  const importPlanningBulk = useCallback(
    (newTasks: ImportedDailyTask[], newChallenges: ImportedChallenge[]) => {
      const stamp = Date.now();
      setState((prev) => {
        const addedTasks: DailyTask[] = newTasks.map((t, idx) => ({
          id: `t_imp_${stamp}_${idx}`,
          title: t.title,
          prayer: t.prayer,
          domain: t.domain,
          durationMin: t.durationMin,
          alarmTime: t.alarmTime,
          alarmEnabled: Boolean(t.alarmTime),
          done: false,
        }));

        const nextProgramDays = prev.programDays.map((day) => {
          const matching = newChallenges.filter(
            (c) => c.dayIndex === day.dayIndex
          );
          if (matching.length === 0) return day;
          const appended = matching.map((c, idx) => ({
            id: `ch_imp_${stamp}_${day.dayIndex}_${idx}`,
            domain: c.domain,
            title: c.title,
            done: false,
          }));
          return {
            ...day,
            challenges: [...day.challenges, ...appended],
          };
        });

        return {
          ...prev,
          tasks: [...prev.tasks, ...addedTasks],
          programDays: nextProgramDays,
        };
      });
    },
    []
  );

  const importBackup = useCallback((rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as unknown;
      if (!isValidBackupState(parsed)) {
        return false;
      }
      setState(mergeWithDefaults(parsed));
      return true;
    } catch {
      return false;
    }
  }, []);

  const applyRemoteState = useCallback((remote: Partial<AppState>) => {
    setState({
      ...mergeWithDefaults(remote),
      selectedProgramDay: getWeekDayIndex(),
    });
  }, []);

  return {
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
  };
}
