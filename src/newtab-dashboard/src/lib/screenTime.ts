/**
 * Active time on websites (ADR-0020). The service worker measures it, the widget shows it.
 * Data: one record per local day with seconds per site and per hour. Only on this device.
 */
import { idbClear, idbDeleteBelow, idbGet, idbGetRange, idbPut } from './idb';
import { intlLocale } from './i18n';
import { isHttpUrl } from './url';

/** One local day of active time. All values are in seconds. */
export interface DayStats {
  /** Local date "YYYY-MM-DD". */
  day: string;
  total: number;
  /** Seconds per site (host name without "www."). */
  sites: Record<string, number>;
  /** Seconds per hour of the day, 24 values. */
  hours: number[];
}

export type Range = 'today' | 'week' | 'month';

export const RANGE_DAYS: Record<Range, number> = { today: 1, week: 7, month: 30 };
/** Days kept in IndexedDB. Two periods of 30 days fit for the comparison. */
export const KEEP_DAYS = 90;
/** No keyboard or mouse input for this time = the user is idle (chrome.idle). */
export const IDLE_SECONDS = 120;
export const UPDATED_MESSAGE = 'newtab-dashboard/screen-time-updated';

/** Site of a page for the statistics, or undefined for pages that are not measured. */
export function siteOf(url: string | undefined): string | undefined {
  if (!isHttpUrl(url)) return undefined;
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase() || undefined;
  } catch {
    return undefined;
  }
}

/** Local date key "YYYY-MM-DD". */
export function dayOf(date: Date): string {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${mm}-${dd}`;
}

/** Date key `n` days before the day of `date`. */
export function daysBefore(date: Date, n: number): string {
  return dayOf(new Date(date.getFullYear(), date.getMonth(), date.getDate() - n));
}

export function emptyDay(day: string): DayStats {
  return { day, total: 0, sites: {}, hours: Array<number>(24).fill(0) };
}

/**
 * Splits the interval [start, end) (ms) at local hour boundaries.
 * Returns pieces with the day key, the hour and the seconds.
 */
export function splitInterval(start: number, end: number): { day: string; hour: number; seconds: number }[] {
  const out: { day: string; hour: number; seconds: number }[] = [];
  let t = start;
  while (t < end) {
    const d = new Date(t);
    const next = new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours() + 1).getTime();
    const stop = Math.min(next, end);
    out.push({ day: dayOf(d), hour: d.getHours(), seconds: (stop - t) / 1000 });
    t = stop;
  }
  return out;
}

/** Adds the interval to the day records. Changes and returns `days`. */
export function addInterval(days: Map<string, DayStats>, site: string, start: number, end: number): Map<string, DayStats> {
  for (const p of splitInterval(start, end)) {
    const rec = days.get(p.day) ?? emptyDay(p.day);
    rec.total += p.seconds;
    rec.sites[site] = (rec.sites[site] ?? 0) + p.seconds;
    rec.hours[p.hour] = (rec.hours[p.hour] ?? 0) + p.seconds;
    days.set(p.day, rec);
  }
  return days;
}

export interface SiteTotal {
  site: string;
  seconds: number;
}

export interface Summary {
  total: number;
  /** Total of the period before, for the comparison. Undefined when there is no data for it. */
  previous: number | undefined;
  /** All sites, the longest first. */
  sites: SiteTotal[];
  /** Columns of the chart: hours for "today", days otherwise. */
  columns: { label: string; seconds: number; current: boolean }[];
}

const WEEKDAY = new Intl.DateTimeFormat(intlLocale, { weekday: 'narrow' });

/** Statistics for the range that ends today. `records` can contain more days than the range. */
export function summarize(records: DayStats[], range: Range, now: Date): Summary {
  const byDay = new Map(records.map((r) => [r.day, r]));
  const n = RANGE_DAYS[range];
  const keys = Array.from({ length: n }, (_, i) => daysBefore(now, n - 1 - i));
  const prevKeys = Array.from({ length: n }, (_, i) => daysBefore(now, 2 * n - 1 - i));

  const sites = new Map<string, number>();
  let total = 0;
  for (const k of keys) {
    const rec = byDay.get(k);
    if (!rec) continue;
    total += rec.total;
    for (const [site, s] of Object.entries(rec.sites)) sites.set(site, (sites.get(site) ?? 0) + s);
  }
  const prevRecords = prevKeys.map((k) => byDay.get(k)).filter((r) => r !== undefined);
  const previous = prevRecords.length ? prevRecords.reduce((sum, r) => sum + r.total, 0) : undefined;

  const today = byDay.get(dayOf(now));
  const columns =
    range === 'today'
      ? Array.from({ length: 24 }, (_, h) => ({
          label: String(h),
          seconds: today?.hours[h] ?? 0,
          current: h === now.getHours(),
        }))
      : keys.map((k) => {
          const [y = 0, m = 1, d = 1] = k.split('-').map(Number);
          const date = new Date(y, m - 1, d);
          return {
            label: range === 'week' ? WEEKDAY.format(date) : String(d),
            seconds: byDay.get(k)?.total ?? 0,
            current: k === dayOf(now),
          };
        });

  return {
    total,
    previous,
    sites: [...sites].map(([site, seconds]) => ({ site, seconds })).sort((a, b) => b.seconds - a.seconds),
    columns,
  };
}

/** "2 h 05 min", "12 min", "< 1 min". */
export function formatDuration(seconds: number): string {
  const min = Math.floor(seconds / 60);
  if (min < 1) return seconds > 0 ? '< 1 min' : '0 min';
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${String(m).padStart(2, '0')} min` : `${h} h`;
}

/** Change against the previous period in percent, rounded. Undefined when there is nothing to compare. */
export function changePercent(total: number, previous: number | undefined): number | undefined {
  if (previous === undefined || previous < 60) return undefined;
  return Math.round(((total - previous) / previous) * 100);
}

// ---- IndexedDB -------------------------------------------------------------------

/** Day records from `from` to `to` (date keys, both included). */
export function loadDays(from: string, to: string): Promise<DayStats[]> {
  return idbGetRange<DayStats>('screenTime', from, to);
}

/** Adds the interval to IndexedDB. Callers must not run two writes at the same time. */
export async function recordInterval(site: string, start: number, end: number): Promise<void> {
  if (end <= start) return;
  const days = new Map<string, DayStats>();
  for (const day of new Set(splitInterval(start, end).map((p) => p.day))) {
    const rec = await idbGet<DayStats>('screenTime', day);
    if (rec) days.set(day, rec);
  }
  addInterval(days, site, start, end);
  for (const rec of days.values()) await idbPut('screenTime', rec.day, rec);
}

/** Deletes days older than KEEP_DAYS. */
export function pruneDays(now: Date): Promise<void> {
  return idbDeleteBelow('screenTime', daysBefore(now, KEEP_DAYS - 1));
}

export function clearScreenTime(): Promise<void> {
  return idbClear('screenTime');
}

