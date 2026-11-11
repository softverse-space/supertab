/** Browsing history for the palette (optional permission "history", ADR-0014). */
import type { HistoryEntry } from './bookmarkSearch';
import { intlLocale } from './i18n';

export const HISTORY_PERMISSION: chrome.permissions.Permissions = { permissions: ['history'] };
const DAYS = 90;
const MAX_ITEMS = 5000;

export function hasHistoryPermission(): Promise<boolean> {
  return chrome.permissions.contains(HISTORY_PERMISSION);
}

/** Must be called directly from a click, before any other await. */
export function requestHistoryPermission(): Promise<boolean> {
  return chrome.permissions.request(HISTORY_PERMISSION);
}

export function removeHistoryPermission(): Promise<boolean> {
  return chrome.permissions.remove(HISTORY_PERMISSION);
}

/**
 * History of the last 90 days. Filtering happens locally (bookmarkSearch.ts), because
 * chrome.history.search does not ignore diacritics.
 */
export async function loadHistory(): Promise<HistoryEntry[]> {
  if (!chrome.history) return [];
  const items = await chrome.history.search({ text: '', startTime: Date.now() - DAYS * 86_400_000, maxResults: MAX_ITEMS });
  return items.flatMap((i) =>
    i.url && /^https?:/i.test(i.url)
      ? [{ url: i.url, title: i.title || i.url, visitCount: i.visitCount ?? 0, lastVisitTime: i.lastVisitTime ?? 0 }]
      : [],
  );
}

const rtf = new Intl.RelativeTimeFormat(intlLocale, { numeric: 'auto' });

/** "pred 5 minútami", "včera" in Slovak; "5 minutes ago", "yesterday" in English. */
export function relativeTime(time: number, now = Date.now()): string {
  const sec = Math.round((time - now) / 1000);
  const abs = Math.abs(sec);
  if (abs < 60) return rtf.format(0, 'second');
  if (abs < 3600) return rtf.format(Math.round(sec / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(sec / 3600), 'hour');
  if (abs < 7 * 86400) return rtf.format(Math.round(sec / 86400), 'day');
  if (abs < 30 * 86400) return rtf.format(Math.round(sec / (7 * 86400)), 'week');
  return rtf.format(Math.round(sec / (30 * 86400)), 'month');
}
