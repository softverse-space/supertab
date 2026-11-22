/**
 * Theme color derived from the background (like Material You in Chrome) or chosen by the user.
 * One hue and saturation produce the panel tint and the accent for both themes (ADR-0011).
 */
import { t } from './i18n';

export interface Hs {
  h: number; // 0-360
  s: number; // 0-100
}

/** Accent presets that follow the color choices in "Customize Chrome". */
export const ACCENT_PRESETS: { id: string; label: string; hs: Hs }[] = [
  { id: 'blue', label: t.colors.blue, hs: { h: 217, s: 80 } },
  { id: 'aqua', label: t.colors.aqua, hs: { h: 187, s: 70 } },
  { id: 'green', label: t.colors.green, hs: { h: 140, s: 55 } },
  { id: 'citron', label: t.colors.citron, hs: { h: 65, s: 60 } },
  { id: 'orange', label: t.colors.orange, hs: { h: 28, s: 80 } },
  { id: 'rose', label: t.colors.rose, hs: { h: 345, s: 70 } },
  { id: 'fuchsia', label: t.colors.fuchsia, hs: { h: 310, s: 60 } },
  { id: 'violet', label: t.colors.violet, hs: { h: 265, s: 65 } },
];

export const NEUTRAL: Hs = { h: 217, s: 0 };

/** Hues that give a clean accent in both themes. Yellow-green hues give a muddy olive. */
const CLEAN_HUES = [217, 187, 150, 28, 345, 310, 265];

/** Snaps the background hue to the nearest clean hue. Very grey backgrounds stay neutral. */
export function snapHs(hs: Hs): Hs {
  if (hs.s < 12) return NEUTRAL;
  const dist = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));
  const h = CLEAN_HUES.reduce((best, c) => (dist(c, hs.h) < dist(best, hs.h) ? c : best), CLEAN_HUES[0]!);
  return { h, s: Math.max(hs.s, 55) };
}

export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const sat = s / 100;
  const lig = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => lig - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}

export function rgbToHs(r: number, g: number, b: number): Hs {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;
  if (d === 0) return { h: 0, s: 0 };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === rn) h = ((gn - bn) / d) % 6;
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return { h: Math.round((h * 60 + 360) % 360), s: Math.round(s * 100) };
}

/**
 * Dominant hue of pixels (RGBA array): an average weighted by saturation, so grey areas
 * (sky, fog) do not hide the main color.
 */
export function dominantHs(data: Uint8ClampedArray): Hs {
  let x = 0;
  let y = 0;
  let wSum = 0;
  let sSum = 0;
  let n = 0;
  for (let i = 0; i < data.length; i += 4) {
    const { h, s } = rgbToHs(data[i]!, data[i + 1]!, data[i + 2]!);
    const w = s * s;
    x += Math.cos((h * Math.PI) / 180) * w;
    y += Math.sin((h * Math.PI) / 180) * w;
    wSum += w;
    sSum += s;
    n++;
  }
  if (!wSum || !n) return NEUTRAL;
  const h = Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360);
  return { h, s: Math.round(sSum / n) };
}

/** Samples a decoded image on a small canvas. */
export function hsFromImage(img: HTMLImageElement): Hs {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 20;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return NEUTRAL;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return dominantHs(ctx.getImageData(0, 0, canvas.width, canvas.height).data);
  } catch {
    // Cross-origin image without CORS: the canvas is tainted.
    return NEUTRAL;
  }
}

/** Hue of the first color in a CSS gradient, e.g. "linear-gradient(160deg, #3a4a44 0%, …)". */
export function hsFromGradient(css: string): Hs {
  const hex = css.match(/#([0-9a-f]{6})/i)?.[1];
  if (!hex) return NEUTRAL;
  const n = parseInt(hex, 16);
  return rgbToHs((n >> 16) & 255, (n >> 8) & 255, n & 255);
}

export type ThemeName = 'light' | 'dark';

/** CSS variables for a theme color. */
export function themeColorVars(hs: Hs, theme: ThemeName, tintHs: Hs = hs): Record<string, string> {
  const tintS = Math.min(tintHs.s, 60) * 0.45;
  const accentS = hs.s < 8 ? 0 : Math.max(45, Math.min(hs.s, 85));
  const neutralAccent = hs.s < 8;
  const glass = theme === 'dark' ? hslToRgb(tintHs.h, tintS, 12) : hslToRgb(tintHs.h, tintS * 0.8, 97);
  const accent = neutralAccent
    ? theme === 'dark'
      ? [138, 180, 248]
      : [26, 115, 232]
    : theme === 'dark'
      ? hslToRgb(hs.h, accentS, 76)
      : hslToRgb(hs.h, Math.max(accentS, 72), 44);
  const contrast = theme === 'dark' ? hslToRgb(hs.h, 30, 10) : [255, 255, 255];
  return {
    '--glass-rgb': glass.join(' '),
    '--accent': `rgb(${accent.join(' ')})`,
    '--accent-rgb': accent.join(' '),
    '--accent-contrast': `rgb(${contrast.join(' ')})`,
  };
}

/** Extra colors for groups, in addition to the accent presets. */
export const GROUP_COLORS: { id: string; label: string; hs: Hs }[] = [
  ...ACCENT_PRESETS,
  { id: 'red', label: t.colors.red, hs: { h: 4, s: 75 } },
  { id: 'brown', label: t.colors.brown, hs: { h: 25, s: 35 } },
  { id: 'slate', label: t.colors.slate, hs: { h: 215, s: 18 } },
];

export function findGroupColor(id: string | undefined): Hs | undefined {
  return id ? GROUP_COLORS.find((c) => c.id === id)?.hs : undefined;
}

/**
 * CSS variables for a colored group panel. The tint is stronger than the page tint,
 * so the group stands out, and the accent of the panel takes the group color.
 */
export function groupColorVars(hs: Hs, theme: ThemeName): Record<string, string> {
  const s = Math.min(hs.s, 75);
  // Light: a softer pastel. A fully saturated light panel competed with the icons.
  const glass = theme === 'dark' ? hslToRgb(hs.h, s * 0.85, 21) : hslToRgb(hs.h, s * 0.6, 92);
  const accent = theme === 'dark' ? hslToRgb(hs.h, Math.max(s, 45), 74) : hslToRgb(hs.h, Math.max(s, 65), 42);
  return {
    '--glass-rgb': glass.join(' '),
    '--accent': `rgb(${accent.join(' ')})`,
    '--accent-rgb': accent.join(' '),
    '--accent-contrast': theme === 'dark' ? `rgb(${hslToRgb(hs.h, 30, 10).join(' ')})` : '#ffffff',
    '--glass-border': `rgb(${accent.join(' ')} / ${theme === 'dark' ? 0.35 : 0.45})`,
    // A colored panel is a bit more opaque, so its color wins over a busy photo.
    '--glass-bg': 'rgb(var(--glass-rgb) / min(0.92, calc(var(--glass-alpha) + 0.18)))',
  };
}
