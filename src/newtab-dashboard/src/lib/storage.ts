/**
 * Single access point for extension settings. Phase 1 uses storage.local.
 * Sync across devices comes later: change the area here only (see docs/spec).
 */
export interface PinnedGroup {
  /** Bookmark folder id. */
  folderId: string;
  /** Folder path, fallback key for sync across devices, e.g. "Bookmarks Bar/Work". */
  folderPath: string;
  grid: { x: number; y: number; w: number; h: number };
}

export interface Settings {
  pinnedGroups: PinnedGroup[];
}

const DEFAULT_SETTINGS: Settings = { pinnedGroups: [] };
const area = chrome.storage.local;

export async function loadSettings(): Promise<Settings> {
  const stored = await area.get('settings');
  return { ...DEFAULT_SETTINGS, ...(stored.settings as Partial<Settings> | undefined) };
}

export async function saveSettings(settings: Settings): Promise<void> {
  await area.set({ settings });
}
