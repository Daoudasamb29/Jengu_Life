export type TabId = 'aujourdhui' | 'programme' | 'focus' | 'progres' | 'profil';

export type PrayerName = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export type DomainName =
  | 'Spirituel'
  | 'Corps'
  | 'Mental'
  | 'Parole & Confiance'
  | 'Lecture'
  | 'Création';

export type FocusModeId = 'travail' | 'sport' | 'respiration' | 'lecture';

export interface FocusSessionLog {
  id: string;
  mode: FocusModeId;
  minutes: number;
  dateKey: string; // YYYY-MM-DD (local)
  recordedAt: string; // ISO string
  note?: string;
}

export interface DailyTask {
  id: string;
  title: string;
  prayer: PrayerName;
  domain: DomainName;
  durationMin: number;
  alarmTime?: string; // HH:MM
  alarmEnabled?: boolean;
  done: boolean;
  note?: string;
}

export interface ProgramChallenge {
  id: string;
  domain: DomainName;
  title: string;
  done: boolean;
}

export interface ProgramDay {
  dayIndex: number; // 0 = Lun .. 6 = Dim
  shortLabel: string;
  dayNumber: string;
  themeLabel: string;
  themeTitle: string;
  themeSubtitle: string;
  challenges: ProgramChallenge[];
}

export interface WisdomEntry {
  id: string;
  dayLabel: string;
  powerBadge: string;
  powerTitle: string;
  powerExplain: string;
  powerAction: string;
  friendsBadge: string;
  friendsTitle: string;
  friendsExplain: string;
  friendsAction: string;
}

export interface RewardItem {
  id: string;
  title: string;
  targetDays: number;
  claimed: boolean;
  icon: 'gift' | 'coffee' | 'book' | 'spark';
}

export interface BookItem {
  id: string;
  title: string;
  author: string;
  currentPage: number;
  totalPages: number;
  finished: boolean;
}

export interface BadgeItem {
  id: string;
  label: string;
  description: string;
  unlocked: boolean;
  icon: 'verified' | 'sunrise' | 'timer' | 'flame' | 'book' | 'heart' | 'mic' | 'dumbbell' | 'award';
}

export interface PrayerCityPreset {
  name: string;
  times: Record<PrayerName, string>;
}

export interface FocusLaunchPreset {
  mode: FocusModeId;
  durationSec: number;
  taskTitle?: string;
}

export interface AppState {
  version: number;
  userName: string;
  fullName: string;
  avatarDataUrl?: string;
  levelTitle: string;
  xpPoints: number;
  streakDays: number;
  bestStreak: number;
  totalFocusMinutes: number;
  focusMinutesByMode: Record<FocusModeId, number>;
  focusSessions: FocusSessionLog[];
  selectedCity: string;
  prayerOffsets: Record<PrayerName, number>;
  currentPrayer: PrayerName;
  prayersDoneDate?: string;
  prayersDone: Record<PrayerName, boolean>;
  tasks: DailyTask[];
  programDays: ProgramDay[];
  selectedProgramDay: number;
  readWisdomPowerIds: string[];
  readWisdomFriendsIds: string[];
  readHabitChapterIds: string[];
  lastHabitChapterIndex: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  notificationsEnabled: boolean;
  darkMode: boolean;
  sundayNote: string;
  rewards: RewardItem[];
  books: BookItem[];
  badges: BadgeItem[];
  weeklyHistory: number[]; // Lun..Dim percentages (index 2 = Mer live override)
  monthlyHistory: number[]; // Sem 1..4 percentages
  domainBaseStats: Record<DomainName, number>;
}
