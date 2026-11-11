import { dayKey } from './date';

/**
 * Slovak name day calendar, key "MM-DD".
 * TODO(phase-1): add the full calendar from a verified source. See docs/spec/newtab-dashboard.md.
 */
const NAME_DAYS: Readonly<Record<string, string>> = {};

export function getNameDay(date: Date): string | undefined {
  return NAME_DAYS[dayKey(date)];
}
