import { describe, expect, it } from 'vitest';
import { cssUrl } from './background';

describe('cssUrl', () => {
  it('keeps a normal URL', () => {
    expect(cssUrl('https://example.com/a.jpg?x=1')).toBe('url("https://example.com/a.jpg?x=1")');
  });
  it('escapes quotes and backslashes and drops line breaks', () => {
    expect(cssUrl('https://e.com/a"b\\c\nd')).toBe('url("https://e.com/a\\"b\\\\cd")');
  });
});
