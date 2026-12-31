import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addMinutesToTime,
  formatHours,
  formatTimer,
  getLevelFromXp,
} from '../src/utils/helpers.ts';
import {
  formatFrenchHeaderDate,
  getCurrentWeekDayNumbers,
  getIsoWeekNumber,
  getWeekDayIndex,
} from '../src/utils/dates.ts';
import { parsePlanningFile } from '../src/utils/planningSpreadsheet.ts';

test('addMinutesToTime wraps across midnight and negative values', () => {
  assert.equal(addMinutesToTime('23:45', 30), '00:15');
  assert.equal(addMinutesToTime('00:10', -20), '23:50');
  assert.equal(addMinutesToTime('13:14', 0), '13:14');
});

test('formatTimer and formatHours', () => {
  assert.equal(formatTimer(65), '01:05');
  assert.equal(formatTimer(-5), '00:00');
  assert.equal(formatHours(125), '2 h 05');
  assert.equal(formatHours(120), '2 h');
});

test('getLevelFromXp computes level and progress', () => {
  assert.deepEqual(getLevelFromXp(0), {
    level: 1,
    title: 'Débutant',
    currentXp: 0,
    nextXp: 500,
    pct: 0,
  });
  assert.equal(getLevelFromXp(420).level, 1);
  assert.equal(getLevelFromXp(1200).level, 3);
  assert.equal(getLevelFromXp(1200).pct, 40);
});

test('date helpers use local calendar', () => {
  const wednesday = new Date(2026, 11, 30);
  assert.equal(getWeekDayIndex(wednesday), 2);
  assert.equal(formatFrenchHeaderDate(wednesday), 'Mercredi 30 déc.');
  assert.deepEqual(getCurrentWeekDayNumbers(wednesday), [
    '28', '29', '30', '31', '01', '02', '03',
  ]);
  assert.equal(getIsoWeekNumber(new Date(2026, 0, 1)), 1);
});

test('parsePlanningFile reads CSV with BOM and accent-insensitive headers', async () => {
  const csv = [
    'Type;Jour ou Priere;Domaine;Titre;Duree (min);Alarme (HH:MM)',
    'Jour;Fajr;Spirituel;Invocation du matin;10;06:20',
    'Semaine;Lun;Creation;Session travail profond;45;',
  ].join('\r\n');
  const file = new File([`\uFEFF${csv}`], 'planning.csv', {
    type: 'text/csv;charset=utf-8',
  });
  const result = await parsePlanningFile(file, [], []);
  assert.equal(result.errors.length, 0);
  assert.equal(result.newTasks.length, 1);
  assert.equal(result.newTasks[0].prayer, 'Fajr');
  assert.equal(result.newTasks[0].domain, 'Spirituel');
  assert.equal(result.newTasks[0].alarmTime, '06:20');
  assert.equal(result.newChallenges.length, 1);
  assert.equal(result.newChallenges[0].dayIndex, 0);
});
