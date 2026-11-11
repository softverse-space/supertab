import { intlLocale } from './i18n';

const formatter = new Intl.DateTimeFormat(intlLocale, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function formatDate(date: Date): string {
  return formatter.format(date);
}

/** Returns the key "MM-DD" used by day-based lookup tables. */
export function dayKey(date: Date): string {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${mm}-${dd}`;
}
