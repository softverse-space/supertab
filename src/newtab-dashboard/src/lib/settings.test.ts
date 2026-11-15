import { describe, expect, it } from 'vitest';
import { bottomRow, defaultSettings, itemsForHeader, migrateSettings, type DashboardItem } from './settings';

describe('migrateSettings', () => {
  it('returns defaults for empty data', () => {
    expect(migrateSettings(undefined).items).toHaveLength(defaultSettings().items.length);
  });
  it('drops invalid items and keeps valid ones', () => {
    const s = migrateSettings({
      items: [
        { id: 'a', kind: 'group', folderId: '5', folderPath: ['Work'], grid: { x: 0, y: 0, w: 4, h: 3 } },
        { id: 'b', kind: 'widget', widget: 'unknown', grid: { x: 0, y: 0, w: 4, h: 3 } },
        { id: 'c', kind: 'group' },
      ],
      glassBlur: 10,
    });
    expect(s.items.map((i) => i.id)).toEqual(['a']);
    expect(s.glassBlur).toBe(10);
    expect(s.topSites.limit).toBe(8);
  });
});

describe('bottomRow', () => {
  it('returns the first free row', () => {
    expect(bottomRow([])).toBe(0);
    expect(bottomRow(defaultSettings().items)).toBe(6);
  });
});

describe('grid migration 12 → 14 columns', () => {
  it('keeps the layout centered', () => {
    const s = migrateSettings({
      version: 1,
      items: [
        { id: 'top', kind: 'widget', widget: 'topSites', grid: { x: 0, y: 0, w: 12, h: 2 } },
        { id: 'a', kind: 'widget', widget: 'weather', grid: { x: 0, y: 2, w: 6, h: 4 } },
        { id: 'b', kind: 'widget', widget: 'todo', grid: { x: 6, y: 2, w: 6, h: 4 } },
      ],
    });
    expect(s.version).toBe(2);
    expect(s.items.map((i) => [i.grid.x, i.grid.w])).toEqual([
      [0, 14],
      [1, 6],
      [7, 6],
    ]);
  });
  it('does not migrate twice', () => {
    const items = [{ id: 'a', kind: 'widget', widget: 'weather', grid: { x: 1, y: 0, w: 6, h: 4 } }];
    expect(migrateSettings({ version: 2, items }).items[0]?.grid.x).toBe(1);
  });
});

describe('migrateSettings validation', () => {
  it('replaces wrong types and clamps numbers from another device', () => {
    const s = migrateSettings({
      backgroundDim: 'x',
      glassBlur: 999,
      appearance: { scale: 5, panelOpacity: '0.5', accent: 3 },
      weather: { name: 'Bratislava', latitude: '48', longitude: 17 },
      background: { kind: 'url', url: 'javascript:alert(1)' },
      currency: { symbols: ['USD', 1] },
      topSites: { limit: -3 },
      previews: { enabled: 'yes' },
    });
    const d = defaultSettings();
    expect(s.backgroundDim).toBe(d.backgroundDim);
    expect(s.glassBlur).toBe(48);
    expect(s.appearance.scale).toBe(1.15);
    expect(s.appearance.panelOpacity).toBe(d.appearance.panelOpacity);
    expect(s.appearance.accent).toBe(d.appearance.accent);
    expect(s.weather).toBeNull();
    expect(s.background).toEqual(d.background);
    expect(s.currency.symbols).toEqual(['USD']);
    expect(s.topSites.limit).toBe(1);
    expect(s.previews.enabled).toBe(false);
  });
  it('keeps valid values', () => {
    const s = migrateSettings({
      weather: { name: 'Bratislava', latitude: 48.1, longitude: 17.1 },
      background: { kind: 'url', url: 'https://example.com/a.jpg' },
    });
    expect(s.weather).toEqual({ name: 'Bratislava', latitude: 48.1, longitude: 17.1 });
    expect(s.background).toEqual({ kind: 'url', url: 'https://example.com/a.jpg' });
  });
});

describe('header layout', () => {
  const top: DashboardItem = { id: 't', kind: 'widget', widget: 'topSites', grid: { x: 0, y: 0, w: 14, h: 1 } };

  it('defaults to the corner layout', () => {
    expect(migrateSettings({}).header.layout).toBe('corner');
    expect(migrateSettings({ header: { layout: 'nope' } }).header.layout).toBe('corner');
  });
  it('adds the clock and search widgets on top and moves the other items down', () => {
    const items = itemsForHeader([top], 'widgets');
    expect(items.map((i) => (i.kind === 'widget' ? i.widget : ''))).toEqual(['clock', 'search', 'topSites']);
    expect(items.find((i) => i.id === 't')?.grid.y).toBe(2);
    expect(itemsForHeader(items, 'widgets')).toBe(items);
  });
  it('removes the header widgets in a fixed layout', () => {
    const items = itemsForHeader(itemsForHeader([top], 'widgets'), 'bar');
    expect(items.map((i) => i.id)).toEqual(['t']);
  });
  it('drops header widgets from stored settings with a fixed layout', () => {
    const clock = { id: 'c', kind: 'widget', widget: 'clock', grid: { x: 0, y: 0, w: 4, h: 2 } };
    expect(migrateSettings({ version: 2, items: [clock, top], header: { layout: 'inline' } }).items).toHaveLength(1);
    expect(migrateSettings({ version: 2, items: [clock, top], header: { layout: 'widgets' } }).items).toHaveLength(2);
  });
});
