import { describe, expect, it } from 'vitest';
import { convert } from './currency';
import {
  compass,
  dayLength,
  dayProgress,
  describeWeather,
  nowcast,
  parseForecast,
  weatherLayout,
  type Weather,
  type WeatherHour,
} from './weather';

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
  const hour = (time: string, over: Partial<WeatherHour> = {}): WeatherHour => ({
    time,
    temperature: 5,
    code: 3,
    isDay: true,
    precipProb: 0,
    precip: 0,
    ...over,
  });
  const dry = { current: { precipitation: 0, code: 3 } } as Weather;

  it('maps WMO codes', () => {
    expect(describeWeather(0).label).toBe('Jasno');
    expect(describeWeather(0, false).icon).toBe('moon');
    expect(describeWeather(63).label).toBe('Dážď');
    expect(describeWeather(81, true).icon).toBe('showers-day');
    expect(describeWeather(95)).toMatchObject({ label: 'Búrka', kind: 'storm' });
    expect(describeWeather(99).icon).toBe('hail');
  });

  it('parses the forecast and keeps hours from the current hour', () => {
    const w = parseForecast({
      current: {
        time: '2026-11-11T14:15',
        temperature_2m: 4,
        apparent_temperature: 1,
        precipitation: 0,
        wind_speed_10m: 1.5,
        wind_gusts_10m: 4,
        wind_direction_10m: 310,
        relative_humidity_2m: 80,
        pressure_msl: 1018,
        weather_code: 3,
        is_day: 1,
      },
      hourly: {
        time: ['2026-11-11T13:00', '2026-11-11T14:00', '2026-11-11T15:00'],
        temperature_2m: [3, 4, 5],
        weather_code: [3, 3, 61],
        is_day: [1, 1, 1],
        precipitation_probability: [0, 10, null],
        precipitation: [0, 0, 0.4],
      },
      daily: {
        time: ['2026-11-11'],
        weather_code: [3],
        temperature_2m_max: [6],
        temperature_2m_min: [-1],
        precipitation_probability_max: [40],
        precipitation_sum: [1.2],
        sunrise: ['2026-11-11T06:52'],
        sunset: ['2026-11-11T16:20'],
        uv_index_max: [null],
      },
    });
    expect(w.current.isDay).toBe(true);
    expect(w.hourly.map((h) => h.time)).toEqual(['2026-11-11T14:00', '2026-11-11T15:00']);
    expect(w.hourly[1]?.precipProb).toBe(0);
    expect(w.daily[0]).toMatchObject({ date: '2026-11-11', max: 6, min: -1, precipProb: 40, uv: 0 });
  });

  it('describes precipitation in the next hours', () => {
    const hourly = [hour('2026-11-11T14:00'), hour('2026-11-11T15:00'), hour('2026-11-11T16:00', { code: 63, precip: 1 })];
    expect(nowcast({ ...dry, hourly })).toBe('Dážď okolo 16:00');
    expect(nowcast({ ...dry, hourly: [hour('2026-11-11T14:00', { code: 73, precip: 1 }), hour('2026-11-11T15:00', { code: 73, precip: 1 })] })).toBe(
      'Sneženie okolo 15:00',
    );
    expect(nowcast({ ...dry, hourly: [hour('2026-11-11T14:00'), hour('2026-11-11T15:00', { precipProb: 35 })] })).toBe(
      'Možné zrážky okolo 15:00',
    );
    expect(nowcast({ ...dry, hourly: [hour('2026-11-11T14:00')] })).toBe('Najbližších 12 h bez zrážok');
    const wet = { current: { precipitation: 0.5, code: 61 } } as Weather;
    expect(nowcast({ ...wet, hourly: [hour('2026-11-11T14:00'), hour('2026-11-11T15:00', { code: 61, precip: 0.3 }), hour('2026-11-11T16:00')] })).toBe(
      'Prestane okolo 16:00',
    );
  });

  it('computes the sun and the wind', () => {
    const day = { sunrise: '2026-11-11T07:00', sunset: '2026-11-11T17:00' };
    expect(dayProgress('2026-11-11T12:00', day)).toBe(0.5);
    expect(dayProgress('2026-11-11T18:00', day)).toBeUndefined();
    expect(dayLength(day)).toBe('10 h 0 min');
    expect(compass(0)).toBe('S');
    expect(compass(310)).toBe('SZ');
    expect(compass(-90)).toBe('Z');
  });

  it('shows more parts in a bigger widget', () => {
    expect(weatherLayout(200, 80).compact).toBe(true);
    const small = weatherLayout(300, 160);
    expect(small).toMatchObject({ compact: false, inlineStats: false, statsRow: true, days: 'tiles', hours: 0 });
    const medium = weatherLayout(620, 240);
    expect(medium).toMatchObject({ inlineStats: true, days: 'tiles' });
    expect(medium.hours).toBeGreaterThan(0);
    const tall = weatherLayout(620, 520);
    expect(tall).toMatchObject({ days: 'rows', dayCount: 7, sun: true });
  });
});
