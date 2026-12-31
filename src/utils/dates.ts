import { useEffect, useState } from 'react';

const SHORT_MONTHS_FR = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
];

const WEEKDAYS_FR = [
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi',
  'Dimanche',
];

/** Returns 0 for Monday .. 6 for Sunday in the device's local timezone. */
export function getWeekDayIndex(date: Date = new Date()): number {
  return (date.getDay() + 6) % 7;
}

/** Returns ISO 8601 week number (1..53) in the device's local timezone. */
export function getIsoWeekNumber(date: Date = new Date()): number {
  const target = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  );
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  return Math.ceil(((target.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
}

/** Formats local date like "Jeudi 31 déc." */
export function formatFrenchHeaderDate(date: Date = new Date()): string {
  const weekday = WEEKDAYS_FR[getWeekDayIndex(date)];
  const day = date.getDate();
  const month = SHORT_MONTHS_FR[date.getMonth()];
  return `${weekday} ${day} ${month}`;
}

/** Returns the 7 day-of-month labels (Mon..Sun) for the week containing `date`. */
export function getCurrentWeekDayNumbers(date: Date = new Date()): string[] {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - getWeekDayIndex(date));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    return String(d.getDate()).padStart(2, '0');
  });
}

function getLocalDayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

/**
 * Tracks the device's local calendar date and updates automatically
 * after local midnight or when the app returns to the foreground.
 */
export function useDeviceDate(): Date {
  const [date, setDate] = useState<Date>(() => new Date());

  useEffect(() => {
    const syncDate = () => {
      const now = new Date();
      setDate((prev) => (getLocalDayKey(prev) === getLocalDayKey(now) ? prev : now));
    };
    const intervalId = window.setInterval(syncDate, 60_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncDate();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', syncDate);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', syncDate);
    };
  }, []);

  return date;
}
