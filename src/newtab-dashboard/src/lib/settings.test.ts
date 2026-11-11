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
    expect(bottomRow(defaultSettings().items)).toBe(3);
  });
});
