import { describe, expect, it } from 'vitest';
import { bottomRow, defaultSettings, migrateSettings } from './settings';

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
