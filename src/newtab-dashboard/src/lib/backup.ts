/**
 * Backup file of the dashboard setup (ADR-0024). Pure module: no Chrome API calls.
 * The file holds the settings (layout, sizes, widgets, appearance, background), the tasks
 * and, optionally, the own background image as a data URL.
 */
import { t } from './i18n';
import { migrateSettings, type Settings } from './settings';

export const BACKUP_FORMAT = 'supertab-dashboard-backup';
export const BACKUP_VERSION = 1;

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Backup {
  format: typeof BACKUP_FORMAT;
  version: typeof BACKUP_VERSION;
  /** ISO time of the export. */
  exportedAt: string;
  /** Extension version that made the file. Information only. */
  appVersion: string;
  settings: Settings;
  todos: TodoItem[];
  /** Own background image as a data URL. Only when the background is an own image. */
  backgroundImage?: string;
}

export interface ParsedBackup {
  settings: Settings;
  todos: TodoItem[];
  backgroundImage?: string;
}

export function buildBackup(input: {
  settings: Settings;
  todos: unknown;
  appVersion: string;
  backgroundImage?: string;
  now?: Date;
}): Backup {
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: (input.now ?? new Date()).toISOString(),
    appVersion: input.appVersion,
    settings: input.settings,
    todos: validTodos(input.todos),
    ...(input.backgroundImage ? { backgroundImage: input.backgroundImage } : {}),
  };
}

/** File name of a backup, e.g. "supertab-dashboard-2026-11-12.json". */
export function backupFileName(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `supertab-dashboard-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
}

function validTodos(v: unknown): TodoItem[] {
  if (!Array.isArray(v)) return [];
  return v.filter(
    (i): i is TodoItem =>
      typeof i === 'object' && i !== null && typeof i.id === 'string' && typeof i.text === 'string' && typeof i.done === 'boolean',
  );
}

/**
 * Reads the text of a backup file. Throws an Error with a UI message when the file is not a backup.
 * Settings go through migrateSettings, so invalid values get defaults.
 */
export function parseBackup(text: string): ParsedBackup {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error(t.backup.invalid);
  }
  if (typeof raw !== 'object' || raw === null) throw new Error(t.backup.invalid);
  const r = raw as Record<string, unknown>;
  if (r.format !== BACKUP_FORMAT || typeof r.settings !== 'object' || r.settings === null) throw new Error(t.backup.invalid);
  if (typeof r.version !== 'number' || r.version > BACKUP_VERSION) throw new Error(t.backup.newer);
  const image = typeof r.backgroundImage === 'string' && r.backgroundImage.startsWith('data:image/') ? r.backgroundImage : undefined;
  return {
    settings: migrateSettings(r.settings),
    todos: validTodos(r.todos),
    ...(image ? { backgroundImage: image } : {}),
  };
}

/** Converts a base64 data URL to a Blob. Returns undefined for other strings. */
export function dataUrlToBlob(dataUrl: string): Blob | undefined {
  const m = /^data:([^;,]+);base64,(.*)$/s.exec(dataUrl);
  if (!m) return undefined;
  try {
    const bin = atob(m[2]!);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: m[1] });
  } catch {
    return undefined;
  }
}
