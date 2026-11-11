/**
 * Single access point for persisted settings and small user data.
 * Area: storage.local by default, storage.sync when the user turns on sync (ADR-0009).
 * Binary data (images) is in IndexedDB, see idb.ts.
 */
import { migrateSettings, type Settings } from './settings';

export type DataKey = 'settings' | 'todos';
type AreaName = 'local' | 'sync';
const SYNC_FLAG = 'syncEnabled';

export async function isSyncEnabled(): Promise<boolean> {
  const r = await chrome.storage.local.get(SYNC_FLAG);
  return r[SYNC_FLAG] === true;
}

async function activeAreaName(): Promise<AreaName> {
  return (await isSyncEnabled()) ? 'sync' : 'local';
}

export async function readValue<T>(key: DataKey): Promise<T | undefined> {
  const area = chrome.storage[await activeAreaName()];
  const r = await area.get(key);
  return r[key] as T | undefined;
}

export async function writeValue(key: DataKey, value: unknown): Promise<void> {
  const area = chrome.storage[await activeAreaName()];
  await area.set({ [key]: value });
}

export async function loadSettings(): Promise<Settings> {
  return migrateSettings(await readValue('settings'));
}

export async function saveSettings(settings: Settings): Promise<void> {
  await writeValue('settings', settings);
}

/**
 * Turns sync on or off. When sync turns on and the sync area already has settings
 * (from another device), those settings win. Otherwise the local settings are uploaded.
 */
export async function setSyncEnabled(enabled: boolean): Promise<void> {
  const keys: DataKey[] = ['settings', 'todos'];
  const from = chrome.storage[enabled ? 'local' : 'sync'];
  const to = chrome.storage[enabled ? 'sync' : 'local'];
  const [source, target] = await Promise.all([from.get(keys), to.get(keys)]);
  const copy: Record<string, unknown> = {};
  for (const key of keys) {
    if (source[key] !== undefined && (!enabled || target[key] === undefined)) copy[key] = source[key];
  }
  if (Object.keys(copy).length) await to.set(copy);
  await chrome.storage.local.set({ [SYNC_FLAG]: enabled });
}

/** Calls cb when a key changes in the active area, also from other tabs and devices. */
export function onValueChanged(key: DataKey, cb: (value: unknown) => void): () => void {
  const listener = async (changes: Record<string, chrome.storage.StorageChange>, areaName: string) => {
    if (areaName === 'local' && changes[SYNC_FLAG]) {
      cb(await readValue(key));
      return;
    }
    const change = changes[key];
    if (change && areaName === (await activeAreaName())) cb(change.newValue);
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}
