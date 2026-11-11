import { describe, expect, it } from 'vitest';
import { addInterval, changePercent, dayOf, formatDuration, siteOf, splitInterval, summarize, type DayStats } from './screenTime';

const at = (d: number, h: number, m = 0) => new Date(2026, 10, d, h, m).getTime();

describe('screenTime', () => {
  it('maps URLs to sites', () => {
    expect(siteOf('https://www.Example.com/a?b')).toBe('example.com');
    expect(siteOf('http://mail.google.com/')).toBe('mail.google.com');
    expect(siteOf('chrome://newtab/')).toBeUndefined();
    expect(siteOf(undefined)).toBeUndefined();
  });

  it('splits intervals at hours and days', () => {
    const parts = splitInterval(at(10, 23, 50), at(11, 0, 5));
    expect(parts).toEqual([
      { day: '2026-11-10', hour: 23, seconds: 600 },
      { day: '2026-11-11', hour: 0, seconds: 300 },
    ]);
  });

  it('adds intervals to day records', () => {
    const days = new Map<string, DayStats>();
    addInterval(days, 'a.sk', at(11, 9, 30), at(11, 10, 30));
    addInterval(days, 'b.sk', at(11, 10, 30), at(11, 10, 40));
    const d = days.get('2026-11-11')!;
    expect(d.total).toBe(4200);
    expect(d.sites).toEqual({ 'a.sk': 3600, 'b.sk': 600 });
    expect(d.hours[9]).toBe(1800);
    expect(d.hours[10]).toBe(2400);
  });

  it('summarizes a range and the period before', () => {
    const days = new Map<string, DayStats>();
    addInterval(days, 'a.sk', at(11, 9), at(11, 10));
    addInterval(days, 'b.sk', at(10, 9), at(10, 9, 30));
    addInterval(days, 'a.sk', at(3, 9), at(3, 11));
    const now = new Date(at(11, 12));
    const today = summarize([...days.values()], 'today', now);
    expect(today.total).toBe(3600);
    expect(today.previous).toBe(1800);
    expect(today.columns).toHaveLength(24);
    expect(today.columns[12]?.current).toBe(true);

    const week = summarize([...days.values()], 'week', now);
    expect(week.total).toBe(5400);
    expect(week.previous).toBe(7200);
    expect(week.sites).toEqual([
      { site: 'a.sk', seconds: 3600 },
      { site: 'b.sk', seconds: 1800 },
    ]);
    expect(week.columns.map((c) => c.seconds)).toEqual([0, 0, 0, 0, 0, 1800, 3600]);
    expect(dayOf(now)).toBe('2026-11-11');
  });

  it('formats durations and changes', () => {
    expect(formatDuration(0)).toBe('0 min');
    expect(formatDuration(30)).toBe('< 1 min');
    expect(formatDuration(12 * 60)).toBe('12 min');
    expect(formatDuration(2 * 3600 + 5 * 60)).toBe('2 h 05 min');
    expect(formatDuration(3600)).toBe('1 h');
    expect(changePercent(120, 100)).toBe(20);
    expect(changePercent(120, undefined)).toBeUndefined();
    expect(changePercent(120, 30)).toBeUndefined();
  });
});
