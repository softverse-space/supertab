import { describe, expect, it } from 'vitest';
import { BACKUP_FORMAT, backupFileName, buildBackup, dataUrlToBlob, parseBackup } from './backup';
import { defaultSettings } from './settings';

describe('backup', () => {
  it('round-trips settings, layout and tasks', () => {
    const settings = defaultSettings();
    settings.items.push({ id: 'g', kind: 'group', folderId: '7', folderPath: ['Bar', 'Work'], grid: { x: 2, y: 6, w: 5, h: 3 }, view: 'list' });
    settings.appearance.scale = 1.05;
    const todos = [{ id: '1', text: 'Buy milk', done: false }, { bad: true }];
    const file = JSON.stringify(buildBackup({ settings, todos, appVersion: '1.0.0', now: new Date('2026-11-12T10:00:00Z') }));
    const parsed = parseBackup(file);
    expect(parsed.settings).toEqual(settings);
    expect(parsed.todos).toEqual([{ id: '1', text: 'Buy milk', done: false }]);
    expect(parsed.backgroundImage).toBeUndefined();
    expect(JSON.parse(file).exportedAt).toBe('2026-11-12T10:00:00.000Z');
  });

  it('rejects files that are not backups', () => {
    expect(() => parseBackup('not json')).toThrow();
    expect(() => parseBackup('{"settings":{}}')).toThrow();
    expect(() => parseBackup(JSON.stringify({ format: BACKUP_FORMAT, version: 99, settings: {} }))).toThrow();
  });

  it('cleans invalid values with defaults', () => {
    const parsed = parseBackup(JSON.stringify({ format: BACKUP_FORMAT, version: 1, settings: { glassBlur: 999, items: 'x' } }));
    expect(parsed.settings.glassBlur).toBe(48);
    expect(parsed.todos).toEqual([]);
  });

  it('keeps only image data URLs', () => {
    const base = { format: BACKUP_FORMAT, version: 1, settings: {} };
    expect(parseBackup(JSON.stringify({ ...base, backgroundImage: 'data:image/png;base64,AAAA' })).backgroundImage).toBeDefined();
    expect(parseBackup(JSON.stringify({ ...base, backgroundImage: 'https://x.test/a.png' })).backgroundImage).toBeUndefined();
  });

  it('decodes a data URL to a blob', async () => {
    const blob = dataUrlToBlob('data:image/png;base64,' + btoa('abc'))!;
    expect(blob.type).toBe('image/png');
    expect(await blob.text()).toBe('abc');
    expect(dataUrlToBlob('nope')).toBeUndefined();
  });

  it('names the file by date', () => {
    expect(backupFileName(new Date(2026, 0, 5))).toBe('supertab-dashboard-2026-01-05.json');
  });
});
