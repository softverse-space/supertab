/** Downloads widget: helpers for chrome.downloads items. Pure module (ADR-0023). */
import { intlLocale } from './i18n';

export type DownloadStatus = 'progress' | 'paused' | 'failed' | 'missing' | 'done';

/** The fields of chrome.downloads.DownloadItem the widget uses. */
export interface DownloadLike {
  filename: string;
  state: string;
  paused: boolean;
  exists: boolean;
  bytesReceived: number;
  totalBytes: number;
  fileSize: number;
  error?: string;
}

/** File name without the folder. Works with "/" and "\" (Windows). */
export function basename(path: string): string {
  return path.split(/[\\/]/).pop() || path;
}

/** File extension in lower case without the dot, or "". */
export function extension(path: string): string {
  const name = basename(path);
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
}

export function downloadStatus(d: DownloadLike): DownloadStatus {
  if (d.state === 'in_progress') return d.paused ? 'paused' : 'progress';
  if (d.state === 'interrupted') return 'failed';
  return d.exists ? 'done' : 'missing';
}

/** Progress 0-1, or undefined when the server did not send the size. */
export function progress(d: DownloadLike): number | undefined {
  return d.totalBytes > 0 ? Math.min(1, d.bytesReceived / d.totalBytes) : undefined;
}

const UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte'] as const;

/** "1,2 MB" in the UI language. Base 1000, as file managers on macOS and Chrome show it. */
export function formatBytes(bytes: number, locale: string = intlLocale): string {
  let value = Math.max(0, bytes);
  let unit = 0;
  while (value >= 1000 && unit < UNITS.length - 1) {
    value /= 1000;
    unit++;
  }
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: UNITS[unit],
    unitDisplay: 'short',
    maximumFractionDigits: unit === 0 || value >= 100 ? 0 : 1,
  }).format(value);
}

/** "pred 5 min", "včera", "12. 11." in the UI language. */
export function formatWhen(iso: string, now: Date, locale: string = intlLocale): string {
  const date = new Date(iso);
  const seconds = (now.getTime() - date.getTime()) / 1000;
  if (Number.isNaN(seconds)) return '';
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style: 'short' });
  if (seconds < 60) return rtf.format(0, 'second');
  if (seconds < 3600) return rtf.format(-Math.floor(seconds / 60), 'minute');
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (date.getTime() >= startOfToday) return rtf.format(-Math.floor(seconds / 3600), 'hour');
  if (date.getTime() >= startOfToday - 86_400_000) return rtf.format(-1, 'day');
  const sameYear = date.getFullYear() === now.getFullYear();
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'numeric', ...(sameYear ? {} : { year: 'numeric' }) }).format(date);
}
