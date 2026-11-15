/** Calendar widget: month grids, week numbers and layout by panel size. Pure module (ADR-0023). */
import { getHoliday } from './holidays';
import { intlLocale } from './i18n';

export type { CalendarView } from './settings';

export interface CalendarDay {
  date: Date;
  day: number;
  /** The day belongs to the shown month (not a padding day of the previous or next month). */
  inMonth: boolean;
  today: boolean;
  weekend: boolean;
  holiday?: string;
}

export interface CalendarWeek {
  /** ISO 8601 week number. */
  number: number;
  days: CalendarDay[];
}

/** First day of the week: 1 = Monday … 7 = Sunday (Intl week info). */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** First day of the week for a locale. Monday when the browser does not know. */
export function firstDayOfWeek(locale: string = intlLocale): Weekday {
  try {
    const loc = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const day = loc.getWeekInfo?.().firstDay ?? loc.weekInfo?.firstDay;
    return day && day >= 1 && day <= 7 ? (day as Weekday) : 1;
  } catch {
    return 1;
  }
}

function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** ISO 8601 week number: weeks start on Monday, week 1 has the first Thursday of the year. */
export function isoWeek(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = Date.UTC(d.getUTCFullYear(), 0, 1);
  return Math.ceil(((d.getTime() - yearStart) / 86_400_000 + 1) / 7);
}

/**
 * Weeks of a month, from the week of the 1st to the week of the last day.
 * `fixed` always returns 6 weeks, so the height of the grid does not change between months.
 */
export function monthWeeks(year: number, month: number, today: Date, firstDay: Weekday = 1, fixed = false): CalendarWeek[] {
  const first = new Date(year, month, 1);
  // JS getDay(): 0 = Sunday. Convert to 1 = Monday … 7 = Sunday.
  const weekday = first.getDay() || 7;
  const offset = (weekday - firstDay + 7) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const count = fixed ? 6 : Math.ceil((offset + daysInMonth) / 7);
  const weeks: CalendarWeek[] = [];
  for (let w = 0; w < count; w++) {
    const days: CalendarDay[] = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(year, month, 1 - offset + w * 7 + i);
      const dow = date.getDay();
      days.push({
        date,
        day: date.getDate(),
        inMonth: date.getMonth() === month,
        today: sameDay(date, today),
        weekend: dow === 0 || dow === 6,
        holiday: getHoliday(date),
      });
    }
    // The ISO week contains the Thursday of the row. With a Sunday start, Monday is the safe choice.
    weeks.push({ number: isoWeek(days[firstDay === 7 ? 1 : 0]!.date), days });
  }
  return weeks;
}

/** Short weekday names in the order of the week, e.g. ["po", "ut", …]. */
export function weekdayNames(firstDay: Weekday = 1, locale: string = intlLocale, width: 'narrow' | 'short' = 'short'): string[] {
  const format = new Intl.DateTimeFormat(locale, { weekday: width });
  // 2024-01-01 is a Monday.
  return Array.from({ length: 7 }, (_, i) => format.format(new Date(2024, 0, firstDay + i)));
}

export function monthName(month: number, locale: string = intlLocale): string {
  return new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date(2024, month, 1));
}

/** "november 2026" in the UI language. */
export function monthTitle(year: number, month: number, locale: string = intlLocale): string {
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(new Date(year, month, 1));
}

/** Moves a month by `delta` months. Month is 0-11. */
export function addMonths(year: number, month: number, delta: number): { year: number; month: number } {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

export interface CalendarLayout {
  /** Week numbers in the month view. */
  weekNumbers: boolean;
  /** Holidays of the month listed under the grid. */
  holidayList: boolean;
  /** Months per row in the year view: 1, 2, 3, 4 or 6. */
  yearColumns: number;
}

/** What the calendar shows in a panel of this size. Width and height in px at UI scale 1. */
export function calendarLayout(width: number, height: number): CalendarLayout {
  return {
    weekNumbers: width >= 300,
    holidayList: height >= 360 && width >= 260,
    // A small month needs about 150 px. The year view scrolls when the rows do not fit.
    yearColumns: [6, 4, 3, 2].find((c) => width / c >= 150) ?? 1,
  };
}

/** Holidays in a month, in date order. */
export function monthHolidays(year: number, month: number): { date: Date; name: string }[] {
  const out: { date: Date; name: string }[] = [];
  const days = new Date(year, month + 1, 0).getDate();
  for (let d = 1; d <= days; d++) {
    const date = new Date(year, month, d);
    const name = getHoliday(date);
    if (name) out.push({ date, name });
  }
  return out;
}
