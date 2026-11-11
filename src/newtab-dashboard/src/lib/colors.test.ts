import { describe, expect, it } from 'vitest';
import { groupColorVars, snapHs, dominantHs, hslToRgb, hsFromGradient, rgbToHs, themeColorVars } from './colors';

describe('colors', () => {
  it('converts between HSL and RGB', () => {
    expect(hslToRgb(0, 100, 50)).toEqual([255, 0, 0]);
    expect(rgbToHs(0, 0, 255)).toEqual({ h: 240, s: 100 });
    expect(rgbToHs(128, 128, 128)).toEqual({ h: 0, s: 0 });
  });
  it('finds the dominant hue and ignores grey pixels', () => {
    const px = new Uint8ClampedArray([200, 200, 200, 255, 210, 210, 210, 255, 20, 120, 200, 255]);
    expect(dominantHs(px).h).toBeGreaterThan(195);
    expect(dominantHs(px).h).toBeLessThan(215);
  });
  it('reads the gradient hue', () => {
    expect(hsFromGradient('linear-gradient(160deg, #ff0000 0%, #000 100%)').h).toBe(0);
  });
  it('uses Google blue as the neutral accent', () => {
    expect(themeColorVars({ h: 0, s: 0 }, 'light')['--accent']).toBe('rgb(26 115 232)');
  });
  it('snaps muddy hues to clean accents', () => {
    expect(snapHs({ h: 61, s: 40 }).h).toBe(28);
    expect(snapHs({ h: 200, s: 40 }).h).toBe(187);
    expect(snapHs({ h: 200, s: 5 }).s).toBe(0);
  });
  it('builds group color variables for both themes', () => {
    const dark = groupColorVars({ h: 140, s: 55 }, 'dark');
    const light = groupColorVars({ h: 140, s: 55 }, 'light');
    expect(dark['--glass-rgb']).not.toBe(light['--glass-rgb']);
    expect(dark['--accent']).toMatch(/^rgb\(/);
  });
});
