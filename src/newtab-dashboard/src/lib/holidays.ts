import { dayKey } from './date';
import { t } from './i18n';

/** Fixed state holidays and memorial days of the Slovak Republic, key "MM-DD". */
const FIXED: Readonly<Record<string, string>> = {
  '01-01': t.holidays.republic,
  '01-06': t.holidays.epiphany,
  '05-01': t.holidays.labour,
  '05-08': t.holidays.victory,
  '07-05': t.holidays.cyrilMethodius,
  '08-29': t.holidays.uprising,
  '09-01': t.holidays.constitution,
  '09-15': t.holidays.sorrows,
  '11-01': t.holidays.allSaints,
  '11-17': t.holidays.freedom,
  '12-24': t.holidays.christmasEve,
  '12-25': t.holidays.christmasDay,
  '12-26': t.holidays.stStephen,
};

/** Easter Sunday (Gregorian calendar), anonymous Gregorian algorithm (Meeus/Jones/Butcher). */
export function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function getHoliday(date: Date): string | undefined {
  const fixed = FIXED[dayKey(date)];
  if (fixed) return fixed;
  const easter = easterSunday(date.getFullYear());
  const key = dayKey(date);
  if (key === dayKey(addDays(easter, -2))) return t.holidays.goodFriday;
  if (key === dayKey(addDays(easter, 1))) return t.holidays.easterMonday;
  return undefined;
}
