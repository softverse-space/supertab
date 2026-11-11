import { describe, expect, it } from 'vitest';
import { dayKey } from './date';

describe('dayKey', () => {
  it('pads month and day', () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe('01-05');
  });
});
