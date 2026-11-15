import { t } from './i18n';
import { idbDelete, idbGet, idbPut } from './idb';
import { findPhoto, photoUrl } from './photos';
import { GRADIENT_PRESETS, type Background } from './settings';

const IMAGE_KEY = 'current';
/** Only the selected preset photo is cached: { id, blob }. */
const PHOTO_KEY = 'photo';
/** The photo that is selected now. A slow download of an older selection must not overwrite the cache. */
let wantedPhotoId: string | undefined;
export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;

export async function saveBackgroundImage(file: Blob): Promise<void> {
  if (file.size > MAX_IMAGE_BYTES) throw new Error(t.background.imageTooLarge);
  await idbPut('backgrounds', IMAGE_KEY, file);
}

/** The own background image, when the user uploaded one. */
export async function loadBackgroundImage(): Promise<Blob | undefined> {
  return idbGet<Blob>('backgrounds', IMAGE_KEY);
}

export async function deleteBackgroundImage(): Promise<void> {
  await idbDelete('backgrounds', IMAGE_KEY);
}

/** CSS `url("…")` for any URL. Quotes, backslashes and line breaks cannot end the string. */
export function cssUrl(url: string): string {
  return `url("${url.replace(/[\\"]/g, '\\$&').replace(/[\n\r\f]/g, '')}")`;
}

/**
 * Returns a CSS background value. `src` is the image URL, when the background is an image.
 * The caller must revoke returned object URLs.
 */
export async function resolveBackground(bg: Background): Promise<{ css: string; src?: string; objectUrl?: string }> {
  if (bg.kind === 'image') {
    const blob = await idbGet<Blob>('backgrounds', IMAGE_KEY);
    if (blob) {
      const objectUrl = URL.createObjectURL(blob);
      return { css: cssUrl(objectUrl), src: objectUrl, objectUrl };
    }
  }
  if (bg.kind === 'photo') {
    const photo = findPhoto(bg.id);
    wantedPhotoId = photo?.id;
    if (photo) {
      const cached = await idbGet<{ id: string; blob: Blob }>('backgrounds', PHOTO_KEY);
      if (cached?.id === photo.id) {
        const objectUrl = URL.createObjectURL(cached.blob);
        return { css: cssUrl(objectUrl), src: objectUrl, objectUrl };
      }
      const url = photoUrl(photo);
      void cachePhoto(photo.id, url);
      return { css: cssUrl(url), src: url };
    }
  }
  if (bg.kind === 'url' && bg.url) return { css: cssUrl(bg.url), src: bg.url };
  const preset = bg.kind === 'gradient' ? bg.preset : 'night';
  return { css: GRADIENT_PRESETS[preset] ?? GRADIENT_PRESETS.night! };
}

/** Downloads the photo once, so the next new tab shows it at once and offline. */
async function cachePhoto(id: string, url: string): Promise<void> {
  try {
    const res = await fetch(url);
    if (!res.ok) return;
    const blob = await res.blob();
    if (id === wantedPhotoId) await idbPut('backgrounds', PHOTO_KEY, { id, blob });
  } catch {
    // Network or CORS error: the photo still shows from the URL.
  }
}
