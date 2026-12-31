import { INITIAL_STATE } from '../data/seedData';
import type { DailyTask, DomainName, PrayerName, ProgramDay } from '../types';
import type { WorkBook } from 'xlsx';

type XlsxModule = typeof import('xlsx');

let xlsxModulePromise: Promise<XlsxModule> | null = null;

function loadXlsx(): Promise<XlsxModule> {
  if (!xlsxModulePromise) {
    xlsxModulePromise = import('xlsx');
  }
  return xlsxModulePromise;
}

export interface ImportedDailyTask {
  title: string;
  prayer: PrayerName;
  domain: DomainName;
  durationMin: number;
  alarmTime?: string;
}

export interface ImportedChallenge {
  dayIndex: number;
  dayLabel: string;
  domain: DomainName;
  title: string;
}

export interface ImportParseResult {
  newTasks: ImportedDailyTask[];
  newChallenges: ImportedChallenge[];
  duplicateTasksCount: number;
  duplicateChallengesCount: number;
  errors: string[];
  sheetsFound: string[];
}

const SHEET_DAILY = 'Objectifs du jour';
const SHEET_WEEKLY = 'Programme semaine';
const SHEET_GUIDE = 'Guide & valeurs';

function stripAccents(value: string): string {
  return value
    .replace(/^\uFEFF/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function normalizePrayer(raw: unknown): PrayerName | null {
  const s = stripAccents(String(raw ?? ''));
  if (!s) return null;
  if (s.startsWith('faj')) return 'Fajr';
  if (s.startsWith('dhu') || s.startsWith('doh') || s.startsWith('zoh')) return 'Dhuhr';
  if (s.startsWith('asr')) return 'Asr';
  if (s.startsWith('mag')) return 'Maghrib';
  if (s.startsWith('ish') || s.startsWith('ich')) return 'Isha';
  return null;
}

function normalizeDomain(raw: unknown): DomainName | null {
  const s = stripAccents(String(raw ?? ''));
  if (!s) return null;
  if (s.includes('spirit')) return 'Spirituel';
  if (s.includes('corp') || s.includes('sport') || s.includes('sant')) return 'Corps';
  if (s.includes('ment') || s.includes('respir') || s.includes('calme')) return 'Mental';
  if (s.includes('parol') || s.includes('confian') || s.includes('voix')) {
    return 'Parole & Confiance';
  }
  if (s.includes('lect') || s.includes('livre')) return 'Lecture';
  if (s.includes('creat') || s.includes('travail') || s.includes('projet')) return 'Création';
  return null;
}

function normalizeDay(raw: unknown): { dayIndex: number; dayLabel: string } | null {
  const s = stripAccents(String(raw ?? ''));
  if (!s) return null;
  if (s.startsWith('lun')) return { dayIndex: 0, dayLabel: 'Lun' };
  if (s.startsWith('mar')) return { dayIndex: 1, dayLabel: 'Mar' };
  if (s.startsWith('mer')) return { dayIndex: 2, dayLabel: 'Mer' };
  if (s.startsWith('jeu')) return { dayIndex: 3, dayLabel: 'Jeu' };
  if (s.startsWith('ven')) return { dayIndex: 4, dayLabel: 'Ven' };
  if (s.startsWith('sam')) return { dayIndex: 5, dayLabel: 'Sam' };
  if (s.startsWith('dim')) return { dayIndex: 6, dayLabel: 'Dim' };
  return null;
}

function normalizeDuration(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return Math.min(240, Math.max(1, Math.round(raw)));
  }
  const match = String(raw ?? '').match(/\d+/);
  if (match) {
    const parsed = Number(match[0]);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.min(240, Math.max(1, parsed));
    }
  }
  return 20;
}

function normalizeAlarm(raw: unknown): string | undefined {
  if (raw === null || raw === undefined || raw === '') return undefined;
  // Excel stores times as fractions of a day (e.g., 0.5 = 12:00)
  if (typeof raw === 'number' && Number.isFinite(raw) && raw >= 0 && raw < 1) {
    const totalMinutes = Math.round(raw * 24 * 60);
    const h = Math.floor(totalMinutes / 60) % 24;
    const m = totalMinutes % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  const s = String(raw).trim().replace(/[hH]/, ':');
  const match = s.match(/^(\d{1,2}):(\d{1,2})$/);
  if (!match) return undefined;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return undefined;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function findColumn(row: Record<string, unknown>, candidates: string[]): unknown {
  const keys = Object.keys(row);
  for (const candidate of candidates) {
    const target = stripAccents(candidate);
    const foundKey = keys.find((k) => stripAccents(k).includes(target));
    if (foundKey !== undefined) {
      return row[foundKey];
    }
  }
  return undefined;
}

function buildWorkbookFromData(
  dailyRows: Record<string, string | number>[],
  weeklyRows: Record<string, string>[],
  XLSX: XlsxModule
): WorkBook {
  const wb = XLSX.utils.book_new();

  const wsDaily = XLSX.utils.json_to_sheet(dailyRows);
  wsDaily['!cols'] = [
    { wch: 38 },
    { wch: 12 },
    { wch: 22 },
    { wch: 14 },
    { wch: 16 },
  ];
  XLSX.utils.book_append_sheet(wb, wsDaily, SHEET_DAILY);

  const wsWeekly = XLSX.utils.json_to_sheet(weeklyRows);
  wsWeekly['!cols'] = [{ wch: 10 }, { wch: 22 }, { wch: 46 }];
  XLSX.utils.book_append_sheet(wb, wsWeekly, SHEET_WEEKLY);

  const guideRows = [
    {
      Colonne: 'Prière',
      'Valeurs acceptées': 'Fajr, Dhuhr, Asr, Maghrib, Isha',
      Remarque: 'Utilisé dans l’onglet Objectifs du jour',
    },
    {
      Colonne: 'Domaine',
      'Valeurs acceptées':
        'Spirituel, Corps, Mental, Parole & Confiance, Lecture, Création',
      Remarque: 'Les accents et majuscules sont facultatifs',
    },
    {
      Colonne: 'Jour',
      'Valeurs acceptées': 'Lun, Mar, Mer, Jeu, Ven, Sam, Dim',
      Remarque: 'Les noms complets (Lundi…Dimanche) fonctionnent aussi',
    },
    {
      Colonne: 'Durée (min)',
      'Valeurs acceptées': 'Nombre entier entre 1 et 240 (ex. 25)',
      Remarque: 'Par défaut : 20 min si la cellule est vide',
    },
    {
      Colonne: 'Alarme (HH:MM)',
      'Valeurs acceptées': 'Format 24h (ex. 06:20, 14:30)',
      Remarque: 'Facultatif — laissez vide si aucune alarme',
    },
    {
      Colonne: 'Mode d’import',
      'Valeurs acceptées': 'Ajout sans écrasement',
      Remarque:
        'Vos éléments existants sont conservés ; les doublons exacts sont ignorés',
    },
  ];
  const wsGuide = XLSX.utils.json_to_sheet(guideRows);
  wsGuide['!cols'] = [{ wch: 18 }, { wch: 52 }, { wch: 56 }];
  XLSX.utils.book_append_sheet(wb, wsGuide, SHEET_GUIDE);

  return wb;
}

export async function downloadPrefilledExcelTemplate(): Promise<void> {
  const XLSX = await loadXlsx();
  const dailyRows: Record<string, string | number>[] = [
    {
      Titre: 'Invocation & intention du matin',
      Prière: 'Fajr',
      Domaine: 'Spirituel',
      'Durée (min)': 10,
      'Alarme (HH:MM)': '06:20',
    },
    {
      Titre: 'Session travail profond (45/10)',
      Prière: 'Dhuhr',
      Domaine: 'Création',
      'Durée (min)': 45,
      'Alarme (HH:MM)': '13:30',
    },
    {
      Titre: 'Lecture concentrée — 20 pages',
      Prière: 'Dhuhr',
      Domaine: 'Lecture',
      'Durée (min)': 25,
      'Alarme (HH:MM)': '14:30',
    },
    {
      Titre: 'Renforcement par séries (4 × 12)',
      Prière: 'Asr',
      Domaine: 'Corps',
      'Durée (min)': 15,
      'Alarme (HH:MM)': '16:40',
    },
    {
      Titre: 'Respiration guidée — 3 min',
      Prière: 'Maghrib',
      Domaine: 'Mental',
      'Durée (min)': 5,
      'Alarme (HH:MM)': '19:00',
    },
    {
      Titre: 'Préparer les priorités de demain',
      Prière: 'Isha',
      Domaine: 'Mental',
      'Durée (min)': 10,
      'Alarme (HH:MM)': '20:30',
    },
  ];

  const weeklyRows: Record<string, string>[] = [];
  INITIAL_STATE.programDays.forEach((day) => {
    day.challenges.forEach((ch) => {
      weeklyRows.push({
        Jour: day.shortLabel,
        Domaine: ch.domain,
        Défi: ch.title,
      });
    });
  });

  const wb = buildWorkbookFromData(dailyRows, weeklyRows, XLSX);
  XLSX.writeFile(wb, 'modele-planning-serenite-elan.xlsx');
}

export async function downloadCurrentPlanningExcel(
  tasks: DailyTask[],
  programDays: ProgramDay[]
): Promise<void> {
  const XLSX = await loadXlsx();
  const dailyRows: Record<string, string | number>[] = tasks.map((t) => ({
    Titre: t.title,
    Prière: t.prayer,
    Domaine: t.domain,
    'Durée (min)': t.durationMin,
    'Alarme (HH:MM)': t.alarmTime || '',
  }));

  const weeklyRows: Record<string, string>[] = [];
  programDays.forEach((day) => {
    day.challenges.forEach((ch) => {
      weeklyRows.push({
        Jour: day.shortLabel,
        Domaine: ch.domain,
        Défi: ch.title,
      });
    });
  });

  const wb = buildWorkbookFromData(dailyRows, weeklyRows, XLSX);
  const dateStr = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `mon-planning-serenite-elan-${dateStr}.xlsx`);
}

export function downloadPrefilledCsvTemplate(): void {
  const lines: string[] = [
    'Type;Jour ou Priere;Domaine;Titre;Duree (min);Alarme (HH:MM)',
    'Jour;Fajr;Spirituel;Invocation & intention du matin;10;06:20',
    'Jour;Dhuhr;Creation;Session travail profond;45;13:30',
    'Jour;Dhuhr;Lecture;Lecture concentree — 20 pages;25;14:30',
    'Jour;Asr;Corps;Renforcement par series (4 x 12);15;16:40',
    'Jour;Maghrib;Mental;Respiration guidee — 3 min;5;19:00',
    'Jour;Isha;Mental;Preparer les priorites de demain;10;20:30',
  ];

  INITIAL_STATE.programDays.forEach((day) => {
    day.challenges.forEach((ch) => {
      const safeTitle = ch.title.replace(/;/g, ',');
      lines.push(`Semaine;${day.shortLabel};${ch.domain};${safeTitle};;`);
    });
  });

  // UTF-8 BOM ensures Excel opens accents cleanly on Windows & Mac
  const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'modele-planning-serenite-elan.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function parsePlanningFile(
  file: File,
  existingTasks: DailyTask[],
  existingProgramDays: ProgramDay[]
): Promise<ImportParseResult> {
  const result: ImportParseResult = {
    newTasks: [],
    newChallenges: [],
    duplicateTasksCount: 0,
    duplicateChallengesCount: 0,
    errors: [],
    sheetsFound: [],
  };

  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const XLSX = await loadXlsx();
  let wb: WorkBook;

  try {
    if (ext === 'csv') {
      const text = (await file.text()).replace(/^\uFEFF/, '');
      // Auto-detect ';' (French Excel) vs ',' delimiter
      const firstLine = text.split(/\r?\n/)[0] || '';
      const semiCount = (firstLine.match(/;/g) || []).length;
      const commaCount = (firstLine.match(/,/g) || []).length;
      const fs = semiCount >= commaCount ? ';' : ',';
      wb = XLSX.read(text, { type: 'string', FS: fs });
    } else {
      const buffer = await file.arrayBuffer();
      wb = XLSX.read(buffer, { type: 'array' });
    }
  } catch {
    result.errors.push(
      'Impossible de lire ce fichier. Utilisez un fichier .xlsx, .xls ou .csv valide.'
    );
    return result;
  }

  result.sheetsFound = [...wb.SheetNames];

  const existingTaskKeys = new Set(
    existingTasks.map((t) => `${t.prayer}|${stripAccents(t.title)}`)
  );
  const queuedTaskKeys = new Set<string>();

  const existingChallengeKeys = new Set<string>();
  existingProgramDays.forEach((d) => {
    d.challenges.forEach((c) => {
      existingChallengeKeys.add(`${d.dayIndex}|${stripAccents(c.title)}`);
    });
  });
  const queuedChallengeKeys = new Set<string>();

  const pushDailyRow = (
    row: Record<string, unknown>,
    sourceLabel: string,
    rowNum: number
  ) => {
    const rawTitle = findColumn(row, ['titre', 'objectif', 'tache', 'intitule']);
    const title = String(rawTitle ?? '').trim();
    if (!title) {
      result.errors.push(`${sourceLabel}, ligne ${rowNum} : titre manquant.`);
      return;
    }

    const rawPrayer = findColumn(row, ['priere', 'creneau', 'jour ou priere']);
    const prayer = normalizePrayer(rawPrayer);
    if (!prayer) {
      result.errors.push(
        `${sourceLabel}, ligne ${rowNum} : prière invalide (« ${String(
          rawPrayer ?? ''
        ).trim()} »).`
      );
      return;
    }

    const rawDomain = findColumn(row, ['domaine', 'categorie']);
    const domain = normalizeDomain(rawDomain) ?? 'Mental';

    const rawDuration = findColumn(row, ['duree', 'minute', 'min']);
    const durationMin = normalizeDuration(rawDuration);

    const rawAlarm = findColumn(row, ['alarme', 'heure', 'rappel']);
    const alarmTime = normalizeAlarm(rawAlarm);

    const key = `${prayer}|${stripAccents(title)}`;
    if (existingTaskKeys.has(key) || queuedTaskKeys.has(key)) {
      result.duplicateTasksCount += 1;
      return;
    }

    queuedTaskKeys.add(key);
    result.newTasks.push({
      title,
      prayer,
      domain,
      durationMin,
      alarmTime,
    });
  };

  const pushWeeklyRow = (
    row: Record<string, unknown>,
    sourceLabel: string,
    rowNum: number
  ) => {
    const rawTitle = findColumn(row, ['defi', 'titre', 'objectif', 'habitude']);
    const title = String(rawTitle ?? '').trim();
    if (!title) {
      result.errors.push(`${sourceLabel}, ligne ${rowNum} : défi manquant.`);
      return;
    }

    const rawDay = findColumn(row, ['jour', 'jour ou priere']);
    const day = normalizeDay(rawDay);
    if (!day) {
      result.errors.push(
        `${sourceLabel}, ligne ${rowNum} : jour invalide (« ${String(
          rawDay ?? ''
        ).trim()} »).`
      );
      return;
    }

    const rawDomain = findColumn(row, ['domaine', 'categorie']);
    const domain = normalizeDomain(rawDomain) ?? 'Mental';

    const key = `${day.dayIndex}|${stripAccents(title)}`;
    if (existingChallengeKeys.has(key) || queuedChallengeKeys.has(key)) {
      result.duplicateChallengesCount += 1;
      return;
    }

    queuedChallengeKeys.add(key);
    result.newChallenges.push({
      dayIndex: day.dayIndex,
      dayLabel: day.dayLabel,
      domain,
      title,
    });
  };

  wb.SheetNames.forEach((sheetName) => {
    const normalizedName = stripAccents(sheetName);
    if (normalizedName.includes('guide') || normalizedName.includes('valeur')) {
      return;
    }

    const sheet = wb.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: '',
    });
    if (rows.length === 0) return;

    // Detect sheet type by name or by headers
    const sampleKeys = Object.keys(rows[0]).map(stripAccents);
    const hasTypeCol = sampleKeys.some((k) => k === 'type');
    const isWeeklySheet =
      normalizedName.includes('semaine') ||
      normalizedName.includes('programme') ||
      sampleKeys.some((k) => k.includes('defi')) ||
      (sampleKeys.some((k) => k === 'jour') &&
        !sampleKeys.some((k) => k.includes('priere')));
    const isDailySheet =
      normalizedName.includes('objectif') ||
      normalizedName.includes('jour') ||
      sampleKeys.some((k) => k.includes('priere'));

    rows.forEach((row, idx) => {
      const rowNum = idx + 2; // 1-indexed including header
      const nonEmpty = Object.values(row).some((v) => String(v ?? '').trim() !== '');
      if (!nonEmpty) return;

      if (hasTypeCol) {
        const typeVal = stripAccents(String(findColumn(row, ['type']) ?? ''));
        if (typeVal.startsWith('sem') || typeVal.startsWith('prog')) {
          pushWeeklyRow(row, sheetName, rowNum);
          return;
        }
        if (typeVal.startsWith('jour') || typeVal.startsWith('obj')) {
          pushDailyRow(row, sheetName, rowNum);
          return;
        }
      }

      if (isWeeklySheet && !normalizedName.includes('objectif')) {
        pushWeeklyRow(row, sheetName, rowNum);
      } else if (isDailySheet) {
        pushDailyRow(row, sheetName, rowNum);
      }
    });
  });

  if (
    result.newTasks.length === 0 &&
    result.newChallenges.length === 0 &&
    result.duplicateTasksCount === 0 &&
    result.duplicateChallengesCount === 0 &&
    result.errors.length === 0
  ) {
    result.errors.push(
      'Aucune ligne exploitable trouvée. Téléchargez le modèle pré-rempli pour vérifier les colonnes.'
    );
  }

  return result;
}
