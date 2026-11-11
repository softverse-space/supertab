import { idbDelete, idbGet, idbPut } from './idb';
import { GRADIENT_PRESETS, type Background } from './settings';

const IMAGE_KEY = 'current';
export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;

export async function saveBackgroundImage(file: Blob): Promise<void> {
  if (file.size > MAX_IMAGE_BYTES) throw new Error('Obrázok je väčší ako 20 MB.');
  await idbPut('backgrounds', IMAGE_KEY, file);
}

export async function deleteBackgroundImage(): Promise<void> {
  await idbDelete('backgrounds', IMAGE_KEY);
}

/** Returns a CSS background value. The caller must revoke returned object URLs. */
export async function resolveBackground(bg: Background): Promise<{ css: string; objectUrl?: string }> {
  if (bg.kind === 'image') {
    const blob = await idbGet<Blob>('backgrounds', IMAGE_KEY);
    if (blob) {
      const objectUrl = URL.createObjectURL(blob);
      return { css: `url("${objectUrl}")`, objectUrl };
    }
  }
  if (bg.kind === 'url' && bg.url) return { css: `url("${CSS.escape(bg.url).replace(/\\/g, '')}")` };
  const preset = bg.kind === 'gradient' ? bg.preset : 'night';
  return { css: GRADIENT_PRESETS[preset] ?? GRADIENT_PRESETS.night! };
}
