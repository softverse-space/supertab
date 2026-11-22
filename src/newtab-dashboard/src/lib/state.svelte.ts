/** Reactive app state (Svelte 5 runes). */
import { flushSync } from 'svelte';
import { onBookmarksChanged } from './bookmarks';
import { t } from './i18n';
import { urlKey } from './url';
import type { BookmarkNode } from './bookmarks';
import { type GroupItem, type Settings, defaultSettings, migrateSettings } from './settings';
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
    try {
      await saveSettings(snapshot);
    } catch (e) {
      // storage.sync has quotas (8 KB per item, write rate limits).
      toasts.push(t.settings.saveFailed(e instanceof Error ? e.message : String(e)));
    }
  }

  /** Reloads settings, e.g. after sync was turned on or off. */
  async reload(): Promise<void> {
    this.value = await loadSettings();
    this.#lastSaved = JSON.stringify(this.value);
  }
}

/**
 * Folder id of each group on this device: { [groupItemId]: folderId }.
 * Stored only in storage.local, because bookmark ids differ between devices (ADR-0009).
 */
class GroupFolderMap {
  ids = $state<Record<string, string>>({});

  async load(): Promise<void> {
    const r = await chrome.storage.local.get('groupFolderIds');
    this.ids = (r.groupFolderIds as Record<string, string> | undefined) ?? {};
  }

  async set(next: Record<string, string>): Promise<void> {
    if (JSON.stringify(next) === JSON.stringify(this.ids)) return;
    this.ids = next;
    await chrome.storage.local.set({ groupFolderIds: next });
  }
}

export const groupFolders = new GroupFolderMap();

/** Folder id of a group on this device. */
export function folderIdOf(item: GroupItem): string {
  return groupFolders.ids[item.id] ?? item.folderId;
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
  /** Changes for every preview: counters, settings. */
  version = $state(0);
  /** Changes per URL key: a card reloads only its own preview. */
  byUrl = $state<Record<string, number>>({});
  #started = false;

  start(message: string): void {
    if (this.#started) return;
    this.#started = true;
    chrome.runtime.onMessage.addListener((msg: { type?: string; url?: string }) => {
      if (msg?.type === message) this.bump(msg.url);
    });
  }

  /** Marks a preview as changed. Without a URL, all previews reload. */
  bump(url?: string): void {
    this.version++;
    if (url) {
      const key = urlKey(url);
      this.byUrl[key] = (this.byUrl[key] ?? 0) + 1;
    } else {
      this.byUrl = {};
      this.all++;
    }
  }

  all = $state(0);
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

export interface DropHint {
  id: string;
  pos: 'before' | 'after' | 'into';
}

export interface HoverPreviewState {
  url: string;
  title: string;
  rect: DOMRect;
}

export interface ColorPickerState {
  x: number;
  y: number;
  value: string | undefined;
  pick: (color: string | undefined) => void;
}

class UiState {
  editMode = $state(false);
  /** Resolved theme of the page (light or dark). */
  theme = $state<'light' | 'dark'>('dark');
  colorPicker = $state<ColorPickerState | null>(null);
  paletteOpen = $state(false);
  /** Text that the palette starts with (typed into the search field on the dashboard). */
  paletteQuery = $state('');

  /** Opens the palette. The search field morphs into the palette (ADR-0018). */
  openPalette(query = ''): void {
    if (this.paletteOpen) return;
    this.paletteQuery = query;
    morph(() => (this.paletteOpen = true));
  }

  /** Closes the palette. With `animate`, the palette morphs back into the search field. */
  closePalette(animate = true): void {
    if (!this.paletteOpen) return;
    if (animate) morph(() => (this.paletteOpen = false));
    else this.paletteOpen = false;
  }
  /** Where a dragged bookmark will land. One hint for the whole page. */
  dropHint = $state<DropHint | null>(null);
  /** Large preview shown after the pointer rests on a tile. */
  hover = $state<HoverPreviewState | null>(null);
  settingsOpen = $state(false);
  /** Folder id shown in the folder modal. */
  folderModal = $state<string | null>(null);
  bookmarkDialog = $state<BookmarkDialogState | null>(null);
  menu = $state<{ x: number; y: number; items: MenuItem[] } | null>(null);
  confirm = $state<{ message: string; confirmLabel: string; resolve: (ok: boolean) => void } | null>(null);

  openMenu(event: MouseEvent, items: MenuItem[]): void {
    event.preventDefault();
    event.stopPropagation();
    // A click from the keyboard (Enter, Space) has no pointer position: open the menu below the button.
    const target = event.currentTarget;
    if (event.detail === 0 && target instanceof Element) {
      const r = target.getBoundingClientRect();
      this.menu = { x: r.left, y: r.bottom + 4, items };
      return;
    }
    this.menu = { x: event.clientX, y: event.clientY, items };
  }

  ask(message: string, confirmLabel = t.common.confirm): Promise<boolean> {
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

/**
 * Runs a DOM change as a View Transition: elements with the same view-transition-name
 * (search field ↔ palette) morph into each other. Without support or with reduced motion: no animation.
 */
function morph(update: () => void): void {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduce) {
    update();
    return;
  }
  document.startViewTransition(() => {
    update();
    flushSync();
  });
}
