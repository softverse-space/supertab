import { describe, expect, it } from 'vitest';
import { easterSunday, getHoliday } from './holidays';
import { getNameDay, MONTH_LENGTHS } from './namedays';

describe('easterSunday', () => {
  it.each([
    [2024, 2, 31],
    [2025, 3, 20],
    [2026, 3, 5],
    [2027, 2, 28],
  ])('computes Easter %i', (year, month, day) => {
    const d = easterSunday(year);
    expect([d.getMonth(), d.getDate()]).toEqual([month, day]);
  });
});

describe('getHoliday', () => {
  it('returns fixed and movable holidays', () => {
    expect(getHoliday(new Date(2026, 0, 1))).toContain('Slovenskej republiky');
    expect(getHoliday(new Date(2026, 3, 3))).toBe('Veľký piatok');
    expect(getHoliday(new Date(2026, 3, 6))).toBe('Veľkonočný pondelok');
    expect(getHoliday(new Date(2026, 3, 7))).toBeUndefined();
  });
});

describe('name days', () => {
  it('has a full calendar', () => {
    expect(MONTH_LENGTHS).toEqual([31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]);
  });
  it('returns names for a day', () => {
    expect(getNameDay(new Date(2026, 10, 11))).toBe('Martin, Maroš');
    expect(getNameDay(new Date(2026, 2, 19))).toBe('Jozef');
    expect(getNameDay(new Date(2026, 0, 1))).toBeUndefined();
  });
});
