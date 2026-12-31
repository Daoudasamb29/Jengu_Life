import { useEffect, useRef } from 'react';
import type { DailyTask } from '../types';
import { playGentleChime } from '../utils/helpers';
import {
  getLocalDateKey,
  parseHHMMToMinutes,
  showLocalNotification,
} from '../utils/notifications';

const FIRED_ALARMS_KEY = 'serenite_elan_fired_alarms_v1';
const ALARM_WINDOW_MINUTES = 2;

function loadFiredAlarms(todayKey: string): Set<string> {
  try {
    const raw = window.localStorage.getItem(FIRED_ALARMS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(
      parsed.filter(
        (entry): entry is string =>
          typeof entry === 'string' && entry.startsWith(`${todayKey}|`)
      )
    );
  } catch {
    return new Set();
  }
}

function saveFiredAlarms(keys: Set<string>): void {
  try {
    window.localStorage.setItem(FIRED_ALARMS_KEY, JSON.stringify([...keys]));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearFiredAlarms(): void {
  try {
    window.localStorage.removeItem(FIRED_ALARMS_KEY);
  } catch {
    // Ignore storage quota errors
  }
}

interface UseTaskAlarmsOptions {
  tasks: DailyTask[];
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  onAlarmTriggered: (task: DailyTask) => void;
}

export function useTaskAlarms({
  tasks,
  notificationsEnabled,
  soundEnabled,
  vibrationEnabled,
  onAlarmTriggered,
}: UseTaskAlarmsOptions): void {
  const tasksRef = useRef(tasks);
  const prefsRef = useRef({ notificationsEnabled, soundEnabled, vibrationEnabled });
  const callbackRef = useRef(onAlarmTriggered);

  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  useEffect(() => {
    prefsRef.current = { notificationsEnabled, soundEnabled, vibrationEnabled };
  }, [notificationsEnabled, soundEnabled, vibrationEnabled]);

  useEffect(() => {
    callbackRef.current = onAlarmTriggered;
  }, [onAlarmTriggered]);

  useEffect(() => {
    const checkAlarms = () => {
      const now = new Date();
      const todayKey = getLocalDateKey(now);
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const fired = loadFiredAlarms(todayKey);
      let changed = false;

      for (const task of tasksRef.current) {
        if (task.done || !task.alarmEnabled || !task.alarmTime) continue;
        const alarmMinutes = parseHHMMToMinutes(task.alarmTime);
        if (alarmMinutes === null) continue;

        const diff = currentMinutes - alarmMinutes;
        if (diff < 0 || diff > ALARM_WINDOW_MINUTES) continue;

        const firedKey = `${todayKey}|${task.id}|${task.alarmTime}`;
        if (fired.has(firedKey)) continue;

        fired.add(firedKey);
        changed = true;

        const {
          notificationsEnabled: notifyOn,
          soundEnabled: soundOn,
          vibrationEnabled: vibrateOn,
        } = prefsRef.current;

        if (notifyOn) {
          void showLocalNotification(`Rappel · ${task.prayer}`, {
            body: `${task.title} (${task.durationMin} min)`,
            tag: `task-alarm-${task.id}-${task.alarmTime}`,
          });
        }
        if (soundOn) {
          playGentleChime();
        }
        if (vibrateOn && 'vibrate' in navigator) {
          navigator.vibrate?.([200, 100, 200]);
        }
        callbackRef.current(task);
      }

      if (changed) {
        saveFiredAlarms(fired);
      }
    };

    checkAlarms();
    const intervalId = window.setInterval(checkAlarms, 15_000);
    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        checkAlarms();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityOrFocus);
    window.addEventListener('focus', onVisibilityOrFocus);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
      window.removeEventListener('focus', onVisibilityOrFocus);
    };
  }, []);
}
