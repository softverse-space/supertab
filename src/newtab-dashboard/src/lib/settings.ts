/** Settings model and migration. Pure module: no Chrome API calls. */
import { t } from './i18n';

export interface GridPos {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type WidgetType = 'topSites' | 'weather' | 'currency' | 'recentlyClosed' | 'todo' | 'screenTime';

/** How a group shows its bookmarks (B1). */
export type GroupView = 'cards' | 'icons' | 'list';

export interface GroupItem {
  id: string;
  kind: 'group';
  /** Missing = 'cards'. */
  view?: GroupView;
  /** Color of the group panel: an accent preset id from src/lib/colors.ts. Missing = no own color. */
  color?: string;
  /** Bookmark folder id on this device. */
  folderId: string;
  /** Folder titles from the top-level folder down. Fallback key across devices (ADR-0003). */
  folderPath: string[];
  grid: GridPos;
}

export interface WidgetItem {
  id: string;
  kind: 'widget';
  widget: WidgetType;
  grid: GridPos;
}

export type DashboardItem = GroupItem | WidgetItem;

export type ThemeMode = 'system' | 'light' | 'dark';

export type Background =
  | { kind: 'gradient'; preset: string }
  | { kind: 'photo'; id: string }
  | { kind: 'image' }
  | { kind: 'url'; url: string };

export interface WeatherLocation {
  name: string;
  latitude: number;
  longitude: number;
}

export interface Appearance {
  /** Opacity of the panel background, 0 to 0.9. */
  panelOpacity: number;
  /** Shadow strength of panels and cards, 0 to 1. */
  shadow: number;
  /** Corner radius of panels in px. */
  panelRadius: number;
  /** Corner radius of bookmark cards in px. */
  tileRadius: number;
  /** Theme color: from the background, neutral, or an accent preset id (src/lib/colors.ts). */
  accent: string;
  /** Size of the whole interface, 0.8 to 1.15 (ADR-0017). */
  scale: number;
}

export interface Settings {
  /** 2 = grid with 14 columns (ADR-0017). */
  version: 2;
  theme: ThemeMode;
  items: DashboardItem[];
  background: Background;
  /** Dark overlay over the background, 0 to 0.8. */
  backgroundDim: number;
  /** Blur of glass panels in px. */
  glassBlur: number;
  appearance: Appearance;
  previews: { enabled: boolean };
  weather: WeatherLocation | null;
  currency: { symbols: string[] };
  topSites: { limit: number };
}

export const GRID_COLUMNS = 14;
/** Row height of the grid in px at scale 1. */
export const GRID_ROW = 70;

export const WIDGET_DEFAULTS: Record<WidgetType, { title: string; w: number; h: number }> = {
  topSites: { title: t.widgets.topSites, w: 14, h: 2 },
  weather: { title: t.widgets.weather, w: 7, h: 4 },
  currency: { title: t.widgets.currency, w: 6, h: 4 },
  recentlyClosed: { title: t.widgets.recentlyClosed, w: 4, h: 4 },
  todo: { title: t.widgets.todo, w: 4, h: 4 },
  screenTime: { title: t.widgets.screenTime, w: 5, h: 5 },
};

export const GRADIENT_PRESETS: Record<string, string> = {
  night: 'linear-gradient(160deg, #2b2d33 0%, #1b1d22 60%, #121317 100%)',
  forest: 'linear-gradient(170deg, #3a4a44 0%, #1f2a27 55%, #0f1513 100%)',
  dusk: 'linear-gradient(165deg, #4b3f5c 0%, #2a2438 50%, #15121c 100%)',
  ocean: 'linear-gradient(160deg, #23405a 0%, #152636 55%, #0b141d 100%)',
  ember: 'linear-gradient(160deg, #5a3a2b 0%, #2e1f19 55%, #15100d 100%)',
  mist: 'linear-gradient(160deg, #f4f6f9 0%, #dfe4ea 55%, #cbd2db 100%)',
  sand: 'linear-gradient(160deg, #f6efe6 0%, #e8dccb 55%, #d6c5ae 100%)',
};

export function newId(): string {
  return crypto.randomUUID();
}

export function defaultSettings(): Settings {
  return {
    version: 2,
    theme: 'system',
    items: [
      { id: newId(), kind: 'widget', widget: 'topSites', grid: { x: 0, y: 0, w: 14, h: 2 } },
      { id: newId(), kind: 'widget', widget: 'weather', grid: { x: 0, y: 2, w: 7, h: 4 } },
    ],
    background: { kind: 'photo', id: 'misty-ridges' },
    backgroundDim: 0.15,
    glassBlur: 24,
    appearance: { panelOpacity: 0.5, shadow: 0.45, panelRadius: 20, tileRadius: 14, accent: 'auto', scale: 0.9 },
    previews: { enabled: false },
    weather: null,
    currency: { symbols: ['USD', 'CZK', 'HUF', 'PLN', 'GBP'] },
    topSites: { limit: 8 },
  };
}

/** Returns the first free row below all items. */
export function bottomRow(items: DashboardItem[]): number {
  return items.reduce((max, i) => Math.max(max, i.grid.y + i.grid.h), 0);
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function isGrid(v: unknown): v is GridPos {
  return isObject(v) && ['x', 'y', 'w', 'h'].every((k) => typeof v[k] === 'number');
}

function isItem(v: unknown): v is DashboardItem {
  if (!isObject(v) || typeof v.id !== 'string' || !isGrid(v.grid)) return false;
  if (v.kind === 'group') return typeof v.folderId === 'string' && Array.isArray(v.folderPath);
  if (v.kind === 'widget') return typeof v.widget === 'string' && v.widget in WIDGET_DEFAULTS;
  return false;
}

/**
 * Version 1 had 12 columns. The grid now has one more column on each side (ADR-0017):
 * full-width items grow to 14 columns, the others move one column right and stay centered.
 */
export function migrateGrid12to14(items: DashboardItem[]): DashboardItem[] {
  return items.map((i) => ({
    ...i,
    grid: i.grid.x === 0 && i.grid.w >= 12 ? { ...i.grid, w: GRID_COLUMNS } : { ...i.grid, x: i.grid.x + 1 },
  }));
}

/** Merges stored data with defaults, drops invalid items and migrates old versions. */
export function migrateSettings(raw: unknown): Settings {
  const base = defaultSettings();
  if (!isObject(raw)) return base;
  const items = Array.isArray(raw.items) ? raw.items.filter(isItem) : base.items;
  return {
    ...base,
    ...(raw as Partial<Settings>),
    version: 2,
    theme: raw.theme === 'light' || raw.theme === 'dark' ? raw.theme : 'system',
    items: raw.version === 2 || !Array.isArray(raw.items) ? items : migrateGrid12to14(items),
    previews: { ...base.previews, ...(isObject(raw.previews) ? raw.previews : {}) },
    appearance: { ...base.appearance, ...(isObject(raw.appearance) ? raw.appearance : {}) },
    currency: { ...base.currency, ...(isObject(raw.currency) ? raw.currency : {}) },
    topSites: { ...base.topSites, ...(isObject(raw.topSites) ? raw.topSites : {}) },
  };
}
