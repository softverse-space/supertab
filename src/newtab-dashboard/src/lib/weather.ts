/** Weather from Open-Meteo (no API key, ADR-0008). */
import { cached, fetchJson } from './cache';
import { locale, t } from './i18n';
import type { WeatherLocation } from './settings';

export interface CityResult extends WeatherLocation {
  country?: string;
  region?: string;
}

export interface WeatherHour {
  /** Local time of the location, ISO without offset: `2026-11-11T14:00`. */
  time: string;
  temperature: number;
  code: number;
  isDay: boolean;
  /** Probability of precipitation in percent. */
  precipProb: number;
  precip: number;
}

export interface WeatherDay {
  date: string;
  code: number;
  max: number;
  min: number;
  precipProb: number;
  precipSum: number;
  /** Local time of the location, ISO without offset. */
  sunrise: string;
  sunset: string;
  uv: number;
}

export interface Weather {
  current: {
    /** Local time of the location, ISO without offset. */
    time: string;
    temperature: number;
    feelsLike: number;
    precipitation: number;
    wind: number;
    gusts: number;
    /** Direction the wind comes from, in degrees. */
    windDir: number;
    humidity: number;
    pressure: number;
    code: number;
    isDay: boolean;
  };
  /** From the current hour onwards. */
  hourly: WeatherHour[];
  /** Today first. */
  daily: WeatherDay[];
}

const TTL_MS = 30 * 60 * 1000;
/** Hours of the hourly forecast that the widget keeps. */
const HOURS = 30;
/** Change it when the shape of `Weather` changes, so an old cache entry is not used. */
const CACHE_VERSION = 'v2';

export async function searchCity(name: string): Promise<CityResult[]> {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.search = new URLSearchParams({ name, count: '6', language: locale, format: 'json' }).toString();
  const data = await fetchJson<{
    results?: { name: string; latitude: number; longitude: number; country?: string; admin1?: string }[];
  }>(url.toString());
  return (data.results ?? []).map((r) => ({
    name: r.name,
    latitude: r.latitude,
    longitude: r.longitude,
    country: r.country,
    region: r.admin1,
  }));
}

export interface ForecastResponse {
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    precipitation: number;
    wind_speed_10m: number;
    wind_gusts_10m: number;
    wind_direction_10m: number;
    relative_humidity_2m: number;
    pressure_msl: number;
    weather_code: number;
    is_day: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    is_day: number[];
    precipitation_probability: (number | null)[];
    precipitation: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: (number | null)[];
    precipitation_sum: number[];
    sunrise: string[];
    sunset: string[];
    uv_index_max: (number | null)[];
  };
}

export function parseForecast(r: ForecastResponse): Weather {
  const c = r.current;
  const hourNow = c.time.slice(0, 13);
  const h = r.hourly;
  const d = r.daily;
  return {
    current: {
      time: c.time,
      temperature: c.temperature_2m,
      feelsLike: c.apparent_temperature,
      precipitation: c.precipitation,
      wind: c.wind_speed_10m,
      gusts: c.wind_gusts_10m,
      windDir: c.wind_direction_10m,
      humidity: c.relative_humidity_2m,
      pressure: c.pressure_msl,
      code: c.weather_code,
      isDay: c.is_day === 1,
    },
    hourly: h.time
      .map((time, i) => ({
        time,
        temperature: h.temperature_2m[i] ?? 0,
        code: h.weather_code[i] ?? 0,
        isDay: h.is_day[i] === 1,
        precipProb: h.precipitation_probability[i] ?? 0,
        precip: h.precipitation[i] ?? 0,
      }))
      // ISO strings in the same time zone compare correctly as text.
      .filter((hour) => hour.time.slice(0, 13) >= hourNow)
      .slice(0, HOURS),
    daily: d.time.map((date, i) => ({
      date,
      code: d.weather_code[i] ?? 0,
      max: d.temperature_2m_max[i] ?? 0,
      min: d.temperature_2m_min[i] ?? 0,
      precipProb: d.precipitation_probability_max[i] ?? 0,
      precipSum: d.precipitation_sum[i] ?? 0,
      sunrise: d.sunrise[i] ?? '',
      sunset: d.sunset[i] ?? '',
      uv: d.uv_index_max[i] ?? 0,
    })),
  };
}

export function getWeather(loc: WeatherLocation): Promise<Weather> {
  const key = `${CACHE_VERSION}:${loc.latitude.toFixed(3)},${loc.longitude.toFixed(3)}`;
  return cached('weather', key, TTL_MS, async () => {
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.search = new URLSearchParams({
      latitude: String(loc.latitude),
      longitude: String(loc.longitude),
      current: [
        'temperature_2m',
        'apparent_temperature',
        'precipitation',
        'wind_speed_10m',
        'wind_gusts_10m',
        'wind_direction_10m',
        'relative_humidity_2m',
        'pressure_msl',
        'weather_code',
        'is_day',
      ].join(','),
      hourly: 'temperature_2m,weather_code,is_day,precipitation_probability,precipitation',
      daily: [
        'weather_code',
        'temperature_2m_max',
        'temperature_2m_min',
        'precipitation_probability_max',
        'precipitation_sum',
        'sunrise',
        'sunset',
        'uv_index_max',
      ].join(','),
      timezone: 'auto',
      forecast_days: '7',
      wind_speed_unit: 'ms',
    }).toString();
    return parseForecast(await fetchJson<ForecastResponse>(url.toString()));
  });
}

export type WeatherIcon =
  | 'sun'
  | 'moon'
  | 'cloud-sun'
  | 'cloud-moon'
  | 'cloud'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'showers-day'
  | 'showers-night'
  | 'snow'
  | 'hail'
  | 'storm';

export type WeatherKind = 'clear' | 'cloud' | 'fog' | 'rain' | 'snow' | 'storm';

/** WMO weather code to a label in the UI language, an icon name and a kind (for colors). */
export function describeWeather(code: number, isDay = true): { label: string; icon: WeatherIcon; kind: WeatherKind } {
  const showers: WeatherIcon = isDay ? 'showers-day' : 'showers-night';
  if (code === 0) return { label: t.weather.clear, icon: isDay ? 'sun' : 'moon', kind: 'clear' };
  if (code === 1) return { label: t.weather.mainlyClear, icon: isDay ? 'cloud-sun' : 'cloud-moon', kind: 'clear' };
  if (code === 2) return { label: t.weather.partlyCloudy, icon: isDay ? 'cloud-sun' : 'cloud-moon', kind: 'cloud' };
  if (code === 3) return { label: t.weather.overcast, icon: 'cloud', kind: 'cloud' };
  if (code <= 48) return { label: t.weather.fog, icon: 'fog', kind: 'fog' };
  if (code <= 55) return { label: t.weather.drizzle, icon: 'drizzle', kind: 'rain' };
  if (code <= 57) return { label: t.weather.freezingDrizzle, icon: 'drizzle', kind: 'rain' };
  if (code === 61) return { label: t.weather.lightRain, icon: 'rain', kind: 'rain' };
  if (code === 63) return { label: t.weather.rain, icon: 'rain', kind: 'rain' };
  if (code <= 65) return { label: t.weather.heavyRain, icon: 'rain', kind: 'rain' };
  if (code <= 67) return { label: t.weather.freezingRain, icon: 'rain', kind: 'rain' };
  if (code === 71) return { label: t.weather.lightSnow, icon: 'snow', kind: 'snow' };
  if (code === 73) return { label: t.weather.snow, icon: 'snow', kind: 'snow' };
  if (code <= 75) return { label: t.weather.heavySnow, icon: 'snow', kind: 'snow' };
  if (code <= 77) return { label: t.weather.snowGrains, icon: 'snow', kind: 'snow' };
  if (code <= 82) return { label: t.weather.showers, icon: showers, kind: 'rain' };
  if (code <= 86) return { label: t.weather.snowShowers, icon: 'snow', kind: 'snow' };
  if (code === 95) return { label: t.weather.storm, icon: 'storm', kind: 'storm' };
  return { label: t.weather.stormHail, icon: 'hail', kind: 'storm' };
}

/** `2026-11-11T14:05` → `14:05`. */
export function clock(time: string): string {
  return time.slice(11, 16);
}

function minutes(time: string): number {
  return Number(time.slice(11, 13)) * 60 + Number(time.slice(14, 16));
}

/** Position of the sun between sunrise (0) and sunset (1). Outside the day: undefined. */
export function dayProgress(now: string, day: Pick<WeatherDay, 'sunrise' | 'sunset'>): number | undefined {
  if (!day.sunrise || !day.sunset) return undefined;
  const rise = minutes(day.sunrise);
  const set = minutes(day.sunset);
  const at = minutes(now);
  if (at < rise || at > set || set <= rise) return undefined;
  return (at - rise) / (set - rise);
}

/** Day length as `9 h 12 min`. */
export function dayLength(day: Pick<WeatherDay, 'sunrise' | 'sunset'>): string {
  const m = minutes(day.sunset) - minutes(day.sunrise);
  return `${Math.floor(m / 60)} h ${m % 60} min`;
}

const COMPASS = t.weather.compass;

/** Wind direction (where it comes from) as a compass point in the UI language: S, SV, V, … or N, NE, E, … */
export function compass(deg: number): string {
  return COMPASS[Math.round((((deg % 360) + 360) % 360) / 45) % 8]!;
}

function isWet(code: number): boolean {
  return code >= 51;
}

function precipNoun(code: number): string {
  const kind = describeWeather(code).kind;
  if (kind === 'snow') return t.weather.snow;
  if (kind === 'storm') return t.weather.storm;
  return t.weather.rain;
}

/**
 * One short sentence about precipitation in the next hours, for example „Dážď okolo 15:00“.
 * Uses the hourly forecast from the current hour onwards.
 */
export function nowcast(w: Pick<Weather, 'current' | 'hourly'>, hours = 12): string {
  const next = w.hourly.slice(1, hours + 1);
  const wetHour = (h: WeatherHour) => h.precip >= 0.1 || (h.precipProb >= 50 && isWet(h.code));
  const wetNow = w.current.precipitation > 0 || isWet(w.current.code);
  if (wetNow) {
    const dry = next.find((h) => !wetHour(h) && h.precipProb < 40);
    return dry ? t.weather.stopsAround(clock(dry.time)) : t.weather.continues;
  }
  const wet = next.find(wetHour);
  if (wet) return t.weather.around(precipNoun(wet.code), clock(wet.time));
  const maybe = next.find((h) => h.precipProb >= 30);
  if (maybe) return t.weather.possibleAround(clock(maybe.time));
  return t.weather.dryFor(hours);
}

/** CSS color token for a temperature (°C). The tokens are in app.css. */
export function tempColor(temp: number): string {
  if (temp <= -5) return 'var(--wx-t-frost)';
  if (temp <= 3) return 'var(--wx-t-cold)';
  if (temp <= 10) return 'var(--wx-t-cool)';
  if (temp <= 18) return 'var(--wx-t-mild)';
  if (temp <= 25) return 'var(--wx-t-warm)';
  if (temp <= 31) return 'var(--wx-t-hot)';
  return 'var(--wx-t-scorch)';
}

/** CSS color token for the glow of the weather panel. */
export function kindColor(kind: WeatherKind, isDay = true): string {
  if (kind === 'clear') return isDay ? 'var(--wx-sun)' : 'var(--wx-moon)';
  if (kind === 'rain') return 'var(--wx-rain)';
  if (kind === 'snow') return 'var(--wx-snow)';
  if (kind === 'storm') return 'var(--wx-storm)';
  if (kind === 'fog') return 'var(--wx-fog)';
  return 'var(--wx-cloud)';
}

/** Which parts the weather widget shows. More space shows more parts. */
export interface WeatherLayout {
  /** Small widget: one line with the icon, the temperature and the city. */
  compact: boolean;
  /** Wind, humidity and pressure next to the temperature (wide widget). */
  inlineStats: boolean;
  /** The same values as a row of chips under the temperature. */
  statsRow: boolean;
  /** Number of hours in the hourly forecast. 0 = hidden. */
  hours: number;
  days: 'none' | 'tiles' | 'rows';
  dayCount: number;
  /** Sunrise, sunset and the path of the sun. */
  sun: boolean;
  /** Height of the temperature curve in the hourly forecast. */
  chart: number;
  /** Height of one row in the list of days. */
  row: number;
}

/** Heights and widths of the parts, in px at interface scale 1. */
const L = { hero: 60, gap: 8, hourly: 96, chart: 36, tiles: 48, row: 26, stats: 30, sun: 62, hourW: 46, tileW: 92 };

/** Chooses the parts of the weather widget for the content size (px at interface scale 1). */
export function weatherLayout(width: number, height: number): WeatherLayout {
  const layout: WeatherLayout = {
    compact: height < 100 || width < 230,
    inlineStats: width >= 520,
    statsRow: false,
    hours: 0,
    days: 'none',
    dayCount: 0,
    sun: false,
    chart: L.chart,
    row: L.row,
  };
  if (layout.compact) return { ...layout, inlineStats: false };
  let rem = height - L.hero;
  const take = (size: number) => {
    if (rem < L.gap + size) return false;
    rem -= L.gap + size;
    return true;
  };
  if (width >= 260 && take(L.hourly)) layout.hours = Math.max(4, Math.min(24, Math.floor(width / L.hourW)));
  if (take(L.tiles)) {
    layout.days = 'tiles';
    layout.dayCount = Math.max(2, Math.min(6, Math.floor(width / L.tileW)));
  }
  if (!layout.inlineStats) layout.statsRow = take(L.stats);
  if (layout.days === 'tiles') {
    // A tall widget shows a list of days with temperature bars instead of the tiles.
    const rows = Math.min(7, Math.floor((rem + L.tiles) / L.row));
    if (rows >= 5) {
      layout.days = 'rows';
      layout.dayCount = rows;
      rem += L.tiles - rows * L.row;
    }
  }
  if (width >= 260) layout.sun = take(L.sun);
  // Space that is left makes the curve and the rows taller.
  if (layout.hours) {
    const extra = Math.max(0, Math.min(rem, 40));
    layout.chart += extra;
    rem -= extra;
  }
  if (layout.days === 'rows') layout.row += Math.max(0, Math.min(8, Math.floor(rem / layout.dayCount)));
  return layout;
}
