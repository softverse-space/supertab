import { describe, expect, it } from 'vitest';
import { convert } from './currency';
import { describeWeather, parseForecast } from './weather';

describe('convert', () => {
  const rates = { EUR: 1, USD: 1.1, CZK: 25 };
  it('converts through EUR', () => {
    expect(convert(10, 'EUR', 'CZK', rates)).toBe(250);
    expect(convert(250, 'CZK', 'EUR', rates)).toBe(10);
    expect(convert(11, 'USD', 'CZK', rates)).toBeCloseTo(250);
    expect(convert(1, 'XXX', 'EUR', rates)).toBeUndefined();
  });
});

describe('weather', () => {
  it('maps WMO codes', () => {
    expect(describeWeather(0).label).toBe('Jasno');
    expect(describeWeather(63).label).toBe('Dážď');
    expect(describeWeather(95).label).toBe('Búrka');
  });
  it('parses the forecast', () => {
    const w = parseForecast({
      current: { temperature_2m: 4, apparent_temperature: 1, precipitation: 0, wind_speed_10m: 1.5, weather_code: 3, is_day: 1 },
      daily: { time: ['2026-11-11'], weather_code: [3], temperature_2m_max: [6], temperature_2m_min: [-1] },
    });
    expect(w.current.isDay).toBe(true);
    expect(w.daily[0]).toEqual({ date: '2026-11-11', code: 3, max: 6, min: -1 });
  });
});
