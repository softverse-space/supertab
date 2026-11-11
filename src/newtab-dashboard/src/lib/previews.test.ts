import { describe, expect, it } from 'vitest';
import { cropRect, isFresh, PREVIEW_MAX_AGE_MS } from './previews';

describe('previews', () => {
  it('crops the top of the page to 16:10', () => {
    expect(cropRect(1600, 1200)).toEqual({ sw: 1600, sh: 1000 });
    expect(cropRect(1600, 800)).toEqual({ sw: 1600, sh: 800 });
  });
  it('detects fresh previews', () => {
    const blob = new Blob();
    expect(isFresh(undefined)).toBe(false);
    expect(isFresh({ blob, capturedAt: 1000 }, 1000 + PREVIEW_MAX_AGE_MS - 1)).toBe(true);
    expect(isFresh({ blob, capturedAt: 1000 }, 1000 + PREVIEW_MAX_AGE_MS)).toBe(false);
  });
});
