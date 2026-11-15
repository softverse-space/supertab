/** Settings model and migration. Pure module: no Chrome API calls. */
import { t } from './i18n';

export interface GridPos {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type WidgetType =
  | 'clock'
  | 'search'
  | 'topSites'
  | 'weather'
  | 'currency'
  | 'recentlyClosed'
  | 'todo'
  | 'screenTime'
  | 'downloads'
  | 'calendar';

/**
 * Where the clock and the search are (ADR-0025). 'corner' = clock top left, search top center.
 * 'inline' = clock and date side by side in the center, search below. 'bar' = all in one line.
 * 'widgets' = no fixed header: the clock and the search are widgets in the grid.
 */
export type HeaderLayout = 'corner' | 'inline' | 'bar' | 'widgets';
export const HEADER_LAYOUTS: HeaderLayout[] = ['corner', 'inline', 'bar', 'widgets'];

/** Widgets that exist only in the 'widgets' header layout. */
export const HEADER_WIDGETS: WidgetType[] = ['clock', 'search'];

/** View of the calendar widget (ADR-0023). */
export type CalendarView = 'month' | 'year';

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
  header: { layout: HeaderLayout };
  calendar: { view: CalendarView };
}

export const GRID_COLUMNS = 14;
/** Row height of the grid in px at scale 1. */
export const GRID_ROW = 70;

/** `minH` = minimum height in rows. Missing = 2. */
export const WIDGET_DEFAULTS: Record<WidgetType, { title: string; w: number; h: number; minH?: number }> = {
  clock: { title: t.widgets.clock, w: 4, h: 2, minH: 1 },
  search: { title: t.widgets.search, w: 6, h: 1, minH: 1 },
  topSites: { title: t.widgets.topSites, w: 14, h: 1, minH: 1 },
  weather: { title: t.widgets.weather, w: 7, h: 4 },
  currency: { title: t.widgets.currency, w: 6, h: 4 },
  recentlyClosed: { title: t.widgets.recentlyClosed, w: 4, h: 4 },
  todo: { title: t.widgets.todo, w: 4, h: 4 },
  screenTime: { title: t.widgets.screenTime, w: 5, h: 5 },
  downloads: { title: t.widgets.downloads, w: 4, h: 4 },
  calendar: { title: t.widgets.calendar, w: 4, h: 5 },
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
      { id: newId(), kind: 'widget', widget: 'topSites', grid: { x: 0, y: 0, w: 14, h: 1 } },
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
    header: { layout: 'corner' },
    calendar: { view: 'month' },
  };
}

function isHeaderWidget(i: DashboardItem): boolean {
  return i.kind === 'widget' && HEADER_WIDGETS.includes(i.widget);
}

/** Items for a header layout: the clock and search widgets exist only in the 'widgets' layout. */
export function itemsForHeader(items: DashboardItem[], layout: HeaderLayout): DashboardItem[] {
  if (layout !== 'widgets') return items.filter((i) => !isHeaderWidget(i));
  const has = (w: WidgetType) => items.some((i) => i.kind === 'widget' && i.widget === w);
  const added: DashboardItem[] = [];
  if (!has('clock')) added.push({ id: newId(), kind: 'widget', widget: 'clock', grid: { x: 0, y: 0, w: 4, h: 2 } });
  if (!has('search')) added.push({ id: newId(), kind: 'widget', widget: 'search', grid: { x: 4, y: 0, w: 6, h: 1 } });
  if (!added.length) return items;
  // The new widgets take the top rows. Everything else moves down.
  const rows = Math.max(...added.map((i) => i.grid.h));
  return [...added, ...items.map((i) => ({ ...i, grid: { ...i.grid, y: i.grid.y + rows } }))];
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

/** A finite number in [min, max], or the fallback. Settings can come from another device (sync). */
function num(v: unknown, min: number, max: number, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
}

function validBackground(v: unknown, fallback: Background): Background {
  if (!isObject(v)) return fallback;
  if (v.kind === 'gradient' && typeof v.preset === 'string') return { kind: 'gradient', preset: v.preset };
  if (v.kind === 'photo' && typeof v.id === 'string') return { kind: 'photo', id: v.id };
  if (v.kind === 'image') return { kind: 'image' };
  if (v.kind === 'url' && typeof v.url === 'string' && /^https:\/\//i.test(v.url)) return { kind: 'url', url: v.url };
  return fallback;
}

function validWeather(v: unknown): WeatherLocation | null {
  if (!isObject(v) || typeof v.name !== 'string') return null;
  const latitude = num(v.latitude, -90, 90, NaN);
  const longitude = num(v.longitude, -180, 180, NaN);
  return Number.isNaN(latitude) || Number.isNaN(longitude) ? null : { name: v.name, latitude, longitude };
}

function validAppearance(v: unknown, base: Appearance): Appearance {
  const a = isObject(v) ? v : {};
  return {
    panelOpacity: num(a.panelOpacity, 0, 0.9, base.panelOpacity),
    shadow: num(a.shadow, 0, 1, base.shadow),
    panelRadius: num(a.panelRadius, 0, 32, base.panelRadius),
    tileRadius: num(a.tileRadius, 0, 28, base.tileRadius),
    accent: typeof a.accent === 'string' ? a.accent : base.accent,
    scale: num(a.scale, 0.8, 1.15, base.scale),
  };
}

/** Merges stored data with defaults, drops invalid items and migrates old versions. */
export function migrateSettings(raw: unknown): Settings {
  const base = defaultSettings();
  if (!isObject(raw)) return base;
  const items = Array.isArray(raw.items) ? raw.items.filter(isItem) : base.items;
  const previews = isObject(raw.previews) ? raw.previews : {};
  const currency = isObject(raw.currency) ? raw.currency : {};
  const topSites = isObject(raw.topSites) ? raw.topSites : {};
  const calendar = isObject(raw.calendar) ? raw.calendar : {};
  const header = isObject(raw.header) ? raw.header : {};
  const layout = HEADER_LAYOUTS.find((l) => l === header.layout) ?? base.header.layout;
  const migrated = raw.version === 2 || !Array.isArray(raw.items) ? items : migrateGrid12to14(items);
  return {
    version: 2,
    theme: raw.theme === 'light' || raw.theme === 'dark' ? raw.theme : 'system',
    // Settings from sync can have header widgets for another layout. Do not add them here.
    items: layout === 'widgets' ? migrated : itemsForHeader(migrated, layout),
    background: validBackground(raw.background, base.background),
    backgroundDim: num(raw.backgroundDim, 0, 0.8, base.backgroundDim),
    glassBlur: num(raw.glassBlur, 0, 48, base.glassBlur),
    appearance: validAppearance(raw.appearance, base.appearance),
    previews: { enabled: typeof previews.enabled === 'boolean' ? previews.enabled : base.previews.enabled },
    weather: validWeather(raw.weather),
    currency: {
      symbols: Array.isArray(currency.symbols)
        ? currency.symbols.filter((c): c is string => typeof c === 'string')
        : base.currency.symbols,
    },
    topSites: { limit: Math.round(num(topSites.limit, 1, 50, base.topSites.limit)) },
    header: { layout },
    calendar: { view: calendar.view === 'year' ? 'year' : 'month' },
  };
}
