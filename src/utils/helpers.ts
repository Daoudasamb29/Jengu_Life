import type { PrayerName } from '../types';
import { PRAYER_CITIES } from '../data/seedData';

export function addMinutesToTime(time: string, deltaMinutes: number): string {
  const [hStr, mStr] = time.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time;
  const total = ((h * 60 + m + deltaMinutes) % 1440 + 1440) % 1440;
  const nextH = Math.floor(total / 60);
  const nextM = total % 60;
  return `${String(nextH).padStart(2, '0')}:${String(nextM).padStart(2, '0')}`;
}

export function getCityPrayerTimes(
  cityName: string,
  offsets: Record<PrayerName, number>
): Record<PrayerName, string> {
  const preset = PRAYER_CITIES.find((c) => c.name === cityName) ?? PRAYER_CITIES[0];
  return {
    Fajr: addMinutesToTime(preset.times.Fajr, offsets.Fajr || 0),
    Dhuhr: addMinutesToTime(preset.times.Dhuhr, offsets.Dhuhr || 0),
    Asr: addMinutesToTime(preset.times.Asr, offsets.Asr || 0),
    Maghrib: addMinutesToTime(preset.times.Maghrib, offsets.Maghrib || 0),
    Isha: addMinutesToTime(preset.times.Isha, offsets.Isha || 0),
  };
}

export function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatHours(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (mins === 0) return `${hours} h`;
  return `${hours} h ${String(mins).padStart(2, '0')}`;
}

export function getLevelFromXp(xpTotal: number): {
  level: number;
  title: string;
  currentXp: number;
  nextXp: number;
  pct: number;
} {
  const safeXp = Math.max(0, Math.floor(xpTotal));
  const levelOffset = Math.floor(safeXp / 500);
  const level = 1 + levelOffset;
  const currentXp = safeXp % 500;
  const nextXp = 500;
  const titles = [
    'Débutant',
    'Apprenti constant',
    'Explorateur serein',
    'Bâtisseur',
    'Gardien du rythme',
    'Artisan serein',
    'Pilier constant',
    'Maître d’élan',
  ];
  const title = titles[Math.min(levelOffset, titles.length - 1)];
  return {
    level,
    title,
    currentXp,
    nextXp,
    pct: Math.round((currentXp / nextXp) * 100),
  };
}

export function playGentleChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const freqs = [523.25, 659.25, 783.99];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.14);
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.95);
    });
  } catch {
    // Ignore audio context errors when autoplay is blocked
  }
}

export function mapDomainToFocusMode(domain: string): 'travail' | 'sport' | 'respiration' | 'lecture' {
  if (domain === 'Lecture') return 'lecture';
  if (domain === 'Corps') return 'sport';
  if (domain === 'Mental' || domain === 'Spirituel') return 'respiration';
  return 'travail';
}

export function normalizeTextKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function extractDurationMinutes(title: string, fallback = 15): number {
  const minMatch = title.match(/(\d{1,3})\s*(?:min|minute|minutes|mn)\b/i);
  if (minMatch) {
    const val = Number(minMatch[1]);
    if (Number.isFinite(val) && val > 0) return Math.min(180, val);
  }
  const pageMatch = title.match(/(\d{1,3})\s*pages?/i);
  if (pageMatch) {
    const pages = Number(pageMatch[1]);
    if (Number.isFinite(pages) && pages > 0) return Math.min(90, Math.max(10, Math.round(pages * 1.2)));
  }
  return fallback;
}

