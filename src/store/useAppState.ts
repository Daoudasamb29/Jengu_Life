import { useCallback, useEffect, useState } from 'react';
import { INITIAL_STATE } from '../data/seedData';
import type {
  AppState,
  BookItem,
  DailyTask,
  DomainName,
  PrayerName,
  RewardItem,
} from '../types';
import {
  addMinutesToTime,
  extractDurationMinutes,
  normalizeTextKey,
} from '../utils/helpers';
import type {
  ImportedChallenge,
  ImportedDailyTask,
} from '../utils/planningSpreadsheet';

const STORAGE_KEY = 'serenite_elan_state_v1';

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

  return {
    ...INITIAL_STATE,
    ...parsed,
    tasks: enrichedTasks,
    prayerOffsets: {
      ...INITIAL_STATE.prayerOffsets,
      ...(parsed.prayerOffsets || {}),
    },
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
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') return INITIAL_STATE;
    return mergeWithDefaults(parsed);
  } catch {
    return INITIAL_STATE;
  }
}

export function useAppState() {
  const [state, setState] = useState<AppState>(loadState);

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
    let becameDone = false;
    setState((prev) => {
      let toggledTitleKey = '';
      const nextTasks = prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        becameDone = !t.done;
        toggledTitleKey = normalizeTextKey(t.title);
        return { ...t, done: !t.done };
      });
      // Two-way sync with matching challenges in the active day of Programme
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
      const xpDelta = becameDone ? 10 : -5;
      return {
        ...prev,
        tasks: nextTasks,
        programDays: nextProgramDays,
        xpPoints: Math.max(0, prev.xpPoints + xpDelta),
      };
    });
    return becameDone;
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
    let becameDone = false;
    setState((prev) => {
      let toggledTitleKey = '';
      const nextDays = prev.programDays.map((d) => {
        if (d.dayIndex !== dayIndex) return d;
        return {
          ...d,
          challenges: d.challenges.map((c) => {
            if (c.id !== challengeId) return c;
            becameDone = !c.done;
            toggledTitleKey = normalizeTextKey(c.title);
            return { ...c, done: !c.done };
          }),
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
        xpPoints: Math.max(0, prev.xpPoints + (becameDone ? 10 : -5)),
      };
    });
    return becameDone;
  }, []);

  const applyProgramDayToToday = useCallback((dayIndex: number): number => {
    let addedCount = 0;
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

      addedCount = newTasks.length;
      if (addedCount === 0) return prev;
      return {
        ...prev,
        tasks: [...prev.tasks, ...newTasks],
      };
    });
    return addedCount;
  }, []);

  const updateChallengeTitle = useCallback(
    (dayIndex: number, challengeId: string, title: string) => {
      setState((prev) => ({
        ...prev,
        programDays: prev.programDays.map((d) => {
          if (d.dayIndex !== dayIndex) return d;
          return {
            ...d,
            challenges: d.challenges.map((c) =>
              c.id === challengeId ? { ...c, title: title.trim() || c.title } : c
            ),
          };
        }),
      }));
    },
    []
  );

  const addFocusSession = useCallback((minutes: number) => {
    const safeMinutes = Math.max(1, Math.round(minutes));
    setState((prev) => ({
      ...prev,
      totalFocusMinutes: prev.totalFocusMinutes + safeMinutes,
      xpPoints: prev.xpPoints + 15,
    }));
  }, []);

  const markWisdomRead = useCallback((entryId: string, kind: 'power' | 'friends') => {
    let awarded = false;
    setState((prev) => {
      const key = kind === 'power' ? 'readWisdomPowerIds' : 'readWisdomFriendsIds';
      if (prev[key].includes(entryId)) return prev;
      awarded = true;
      return {
        ...prev,
        [key]: [...prev[key], entryId],
        xpPoints: prev.xpPoints + 10,
      };
    });
    return awarded;
  }, []);

  const markHabitChapterRead = useCallback((chapterId: string) => {
    let awarded = false;
    setState((prev) => {
      if (prev.readHabitChapterIds.includes(chapterId)) return prev;
      awarded = true;
      return {
        ...prev,
        readHabitChapterIds: [...prev.readHabitChapterIds, chapterId],
        xpPoints: prev.xpPoints + 10,
      };
    });
    return awarded;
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
      const parsed = JSON.parse(rawJson) as Partial<AppState>;
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.tasks)) {
        return false;
      }
      setState({
        ...INITIAL_STATE,
        ...parsed,
        prayerOffsets: {
          ...INITIAL_STATE.prayerOffsets,
          ...(parsed.prayerOffsets || {}),
        },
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
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  const applyRemoteState = useCallback((remote: Partial<AppState>) => {
    setState(mergeWithDefaults(remote));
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
  };
}
