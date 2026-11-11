/** Weather from Open-Meteo (no API key, ADR-0008). */
import { cached, fetchJson } from './cache';
import { locale, t } from './i18n';
import type { WeatherLocation } from './settings';

export interface CityResult extends WeatherLocation {
  country?: string;
  region?: string;
}

export interface Weather {
  current: {
    temperature: number;
    feelsLike: number;
    precipitation: number;
    wind: number;
    code: number;
    isDay: boolean;
  };
  daily: { date: string; code: number; max: number; min: number }[];
}

const TTL_MS = 30 * 60 * 1000;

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

interface ForecastResponse {
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    precipitation: number;
    wind_speed_10m: number;
    weather_code: number;
    is_day: number;
  };
  daily: { time: string[]; weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[] };
}

export function parseForecast(r: ForecastResponse): Weather {
  return {
    current: {
      temperature: r.current.temperature_2m,
      feelsLike: r.current.apparent_temperature,
      precipitation: r.current.precipitation,
      wind: r.current.wind_speed_10m,
      code: r.current.weather_code,
      isDay: r.current.is_day === 1,
    },
    daily: r.daily.time.map((date, i) => ({
      date,
      code: r.daily.weather_code[i] ?? 0,
      max: r.daily.temperature_2m_max[i] ?? 0,
      min: r.daily.temperature_2m_min[i] ?? 0,
    })),
  };
}

export function getWeather(loc: WeatherLocation): Promise<Weather> {
  const key = `${loc.latitude.toFixed(3)},${loc.longitude.toFixed(3)}`;
  return cached('weather', key, TTL_MS, async () => {
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.search = new URLSearchParams({
      latitude: String(loc.latitude),
      longitude: String(loc.longitude),
      current: 'temperature_2m,apparent_temperature,precipitation,wind_speed_10m,weather_code,is_day',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min',
      timezone: 'auto',
      forecast_days: '4',
      wind_speed_unit: 'ms',
    }).toString();
    return parseForecast(await fetchJson<ForecastResponse>(url.toString()));
  });
}

export type WeatherIcon = 'sun' | 'moon' | 'cloud-sun' | 'cloud-moon' | 'cloud' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm';

/** WMO weather code to a label in the UI language and an icon name. */
export function describeWeather(code: number, isDay = true): { label: string; icon: WeatherIcon } {
  if (code === 0) return { label: t.weather.clear, icon: isDay ? 'sun' : 'moon' };
  if (code <= 2) return { label: t.weather.partlyCloudy, icon: isDay ? 'cloud-sun' : 'cloud-moon' };
  if (code === 3) return { label: t.weather.overcast, icon: 'cloud' };
  if (code <= 48) return { label: t.weather.fog, icon: 'fog' };
  if (code <= 57) return { label: t.weather.drizzle, icon: 'drizzle' };
  if (code <= 67) return { label: t.weather.rain, icon: 'rain' };
  if (code <= 77) return { label: t.weather.snow, icon: 'snow' };
  if (code <= 82) return { label: t.weather.showers, icon: 'rain' };
  if (code <= 86) return { label: t.weather.snowShowers, icon: 'snow' };
  return { label: t.weather.storm, icon: 'storm' };
}
