import { describe, expect, it } from 'vitest';
import { asUrl } from './search';

describe('asUrl', () => {
  it('detects addresses', () => {
    expect(asUrl('github.com')).toBe('https://github.com');
    expect(asUrl('dev.azure.com/softec/_git')).toBe('https://dev.azure.com/softec/_git');
    expect(asUrl('http://x.sk')).toBe('http://x.sk');
    expect(asUrl('localhost:5173')).toBe('http://localhost:5173');
  });
  it('keeps search phrases', () => {
    expect(asUrl('počasie zajtra')).toBeUndefined();
    expect(asUrl('svelte')).toBeUndefined();
  });
});
