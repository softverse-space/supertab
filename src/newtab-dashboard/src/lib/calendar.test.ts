import { describe, expect, it } from 'vitest';
import { addMonths, calendarLayout, firstDayOfWeek, isoWeek, monthHolidays, monthWeeks, weekdayNames } from './calendar';

describe('calendar', () => {
  const today = new Date(2026, 10, 12);

  it('builds the weeks of a month from Monday', () => {
    const weeks = monthWeeks(2026, 10, today);
    // 1 November 2026 is a Sunday: the first row starts on Monday 26 October.
    expect(weeks[0]!.days[0]!.date).toEqual(new Date(2026, 9, 26));
    expect(weeks[0]!.days[6]).toMatchObject({ day: 1, inMonth: true, weekend: true, holiday: 'Sviatok všetkých svätých' });
    expect(weeks).toHaveLength(6);
    const flat = weeks.flatMap((w) => w.days);
    expect(flat.filter((d) => d.inMonth)).toHaveLength(30);
    expect(flat.filter((d) => d.today).map((d) => d.day)).toEqual([12]);
    expect(weeks.map((w) => w.number)).toEqual([44, 45, 46, 47, 48, 49]);
  });

  it('can start the week on Sunday and always return 6 weeks', () => {
    const weeks = monthWeeks(2026, 1, today, 7, true);
    expect(weeks).toHaveLength(6);
    expect(weeks[0]!.days[0]!.date).toEqual(new Date(2026, 1, 1));
    expect(monthWeeks(2026, 1, today, 1)).toHaveLength(5);
    // February 2027 starts on Monday and has exactly 4 weeks.
    expect(monthWeeks(2027, 1, today, 1)).toHaveLength(4);
  });

  it('computes ISO week numbers', () => {
    expect(isoWeek(new Date(2026, 0, 1))).toBe(1);
    expect(isoWeek(new Date(2021, 0, 3))).toBe(53);
    expect(isoWeek(new Date(2024, 11, 30))).toBe(1);
  });

  it('moves between months and years', () => {
    expect(addMonths(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
    expect(addMonths(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
  });

  it('names weekdays in the order of the week', () => {
    expect(weekdayNames(1, 'en-GB')[0]).toBe('Mon');
    expect(weekdayNames(7, 'en-US')[0]).toBe('Sun');
    expect(firstDayOfWeek('sk-SK')).toBe(1);
  });

  it('lists the holidays of a month', () => {
    expect(monthHolidays(2026, 11).map((h) => h.date.getDate())).toEqual([24, 25, 26]);
    expect(monthHolidays(2026, 1)).toEqual([]);
  });

  it('shows more parts in a bigger panel', () => {
    expect(calendarLayout(250, 250)).toEqual({ weekNumbers: false, holidayList: false, yearColumns: 1 });
    expect(calendarLayout(320, 400)).toMatchObject({ weekNumbers: true, holidayList: true, yearColumns: 2 });
    expect(calendarLayout(700, 500).yearColumns).toBe(4);
    expect(calendarLayout(1000, 300).yearColumns).toBe(6);
  });
});
