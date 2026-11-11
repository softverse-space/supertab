import { describe, expect, it } from 'vitest';
import { hostname, hueFor, normalizeUserUrl, urlKey } from './url';

describe('url helpers', () => {
  it('normalizes keys', () => {
    expect(urlKey('https://Example.com/#top')).toBe('https://example.com');
    expect(urlKey('https://example.com/a/?q=1#x')).toBe('https://example.com/a/?q=1');
  });
  it('returns hostname without www', () => {
    expect(hostname('https://www.youtube.com/watch')).toBe('youtube.com');
  });
  it('returns a stable hue', () => {
    expect(hueFor('abc')).toBe(hueFor('abc'));
    expect(hueFor('abc')).toBeGreaterThanOrEqual(0);
  });
  it('adds a scheme to user URLs', () => {
    expect(normalizeUserUrl('example.com')).toBe('https://example.com');
    expect(normalizeUserUrl('http://x.sk')).toBe('http://x.sk');
  });
});
