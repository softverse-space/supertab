import { describe, expect, it } from 'vitest';
import { basename, downloadStatus, extension, formatBytes, formatWhen, progress, type DownloadLike } from './downloads';

const item = (over: Partial<DownloadLike> = {}): DownloadLike => ({
  filename: '/Users/me/Downloads/report.pdf',
  state: 'complete',
  paused: false,
  exists: true,
  bytesReceived: 500,
  totalBytes: 1000,
  fileSize: 1000,
  ...over,
});

describe('downloads', () => {
  it('reads the file name on every platform', () => {
    expect(basename('/Users/me/Downloads/report.pdf')).toBe('report.pdf');
    expect(basename('C:\\Users\\me\\Downloads\\setup.exe')).toBe('setup.exe');
    expect(extension('archive.TAR.GZ')).toBe('gz');
    expect(extension('.bashrc')).toBe('');
  });

  it('gives the status of a download', () => {
    expect(downloadStatus(item())).toBe('done');
    expect(downloadStatus(item({ exists: false }))).toBe('missing');
    expect(downloadStatus(item({ state: 'in_progress' }))).toBe('progress');
    expect(downloadStatus(item({ state: 'in_progress', paused: true }))).toBe('paused');
    expect(downloadStatus(item({ state: 'interrupted' }))).toBe('failed');
  });

  it('computes the progress', () => {
    expect(progress(item())).toBe(0.5);
    expect(progress(item({ totalBytes: 0 }))).toBeUndefined();
  });

  it('formats sizes', () => {
    expect(formatBytes(512, 'en-US')).toBe('512 byte');
    expect(formatBytes(1_234_000, 'en-US')).toBe('1.2 MB');
    expect(formatBytes(1_234_000, 'sk-SK')).toBe('1,2 MB');
    expect(formatBytes(250_000_000, 'en-US')).toBe('250 MB');
  });

  it('formats the time of a download', () => {
    const now = new Date(2026, 10, 12, 15, 0);
    expect(formatWhen(new Date(2026, 10, 12, 14, 55).toISOString(), now, 'en-US')).toBe('5 min. ago');
    expect(formatWhen(new Date(2026, 10, 12, 9, 0).toISOString(), now, 'en-US')).toBe('6 hr. ago');
    expect(formatWhen(new Date(2026, 10, 11, 9, 0).toISOString(), now, 'en-US')).toBe('yesterday');
    expect(formatWhen(new Date(2026, 9, 3).toISOString(), now, 'en-US')).toBe('10/3');
    expect(formatWhen(new Date(2025, 9, 3).toISOString(), now, 'en-US')).toBe('10/3/2025');
  });
});
