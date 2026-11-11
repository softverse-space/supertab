/** Reactive app state (Svelte 5 runes). */
import { onBookmarksChanged } from './bookmarks';
import type { BookmarkNode } from './bookmarks';
import { type Settings, defaultSettings, migrateSettings } from './settings';
import { loadSettings, onValueChanged, saveSettings } from './storage';

class SettingsStore {
  value = $state<Settings>(defaultSettings());
  loaded = $state(false);
  #lastSaved = '';
  #timer: ReturnType<typeof setTimeout> | undefined;

  async init(): Promise<void> {
    this.value = await loadSettings();
    this.#lastSaved = JSON.stringify(this.value);
    this.loaded = true;
    onValueChanged('settings', (raw) => {
      const next = migrateSettings(raw);
      const json = JSON.stringify(next);
      if (json === this.#lastSaved) return;
      this.#lastSaved = json;
      this.value = next;
    });
  }

  /** Changes settings and saves them with a short debounce (storage.sync has write limits). */
  update(change: (s: Settings) => void): void {
    change(this.value);
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => void this.flush(), 400);
  }

  async flush(): Promise<void> {
    clearTimeout(this.#timer);
    const snapshot = $state.snapshot(this.value) as Settings;
    const json = JSON.stringify(snapshot);
    if (json === this.#lastSaved) return;
    this.#lastSaved = json;
    await saveSettings(snapshot);
  }
}

export const settings = new SettingsStore();

/** Increments on every bookmark change. Read `bookmarks.version` in an effect to reload. */
class BookmarkSignal {
  version = $state(0);
  #started = false;
  start(): void {
    if (this.#started) return;
    this.#started = true;
    onBookmarksChanged(() => this.version++);
  }
}

export const bookmarks = new BookmarkSignal();

/** Increments when previews change. Components reload previews when it changes. */
class PreviewSignal {
  version = $state(0);
  #started = false;
  start(message: string): void {
    if (this.#started) return;
    this.#started = true;
    chrome.runtime.onMessage.addListener((msg: { type?: string }) => {
      if (msg?.type === message) this.version++;
    });
  }
}

export const previews = new PreviewSignal();

export type BookmarkDialogState =
  | { mode: 'add'; parentId: string }
  | { mode: 'addFolder'; parentId: string }
  | { mode: 'edit'; node: BookmarkNode };

export interface MenuItem {
  label: string;
  danger?: boolean;
  run: () => void;
}

class UiState {
  editMode = $state(false);
  settingsOpen = $state(false);
  /** Folder id shown in the folder modal. */
  folderModal = $state<string | null>(null);
  bookmarkDialog = $state<BookmarkDialogState | null>(null);
  menu = $state<{ x: number; y: number; items: MenuItem[] } | null>(null);
  confirm = $state<{ message: string; confirmLabel: string; resolve: (ok: boolean) => void } | null>(null);

  openMenu(event: MouseEvent, items: MenuItem[]): void {
    event.preventDefault();
    event.stopPropagation();
    this.menu = { x: event.clientX, y: event.clientY, items };
  }

  ask(message: string, confirmLabel = 'Potvrdiť'): Promise<boolean> {
    return new Promise((resolve) => (this.confirm = { message, confirmLabel, resolve }));
  }
}

export const ui = new UiState();

export interface Toast {
  id: number;
  message: string;
  action?: { label: string; run: () => void };
}

class ToastStore {
  items = $state<Toast[]>([]);
  #next = 1;

  push(message: string, action?: Toast['action'], timeoutMs = 5000): void {
    const id = this.#next++;
    this.items.push({ id, message, action });
    setTimeout(() => this.dismiss(id), timeoutMs);
  }

  dismiss(id: number): void {
    this.items = this.items.filter((t) => t.id !== id);
  }
}

export const toasts = new ToastStore();
