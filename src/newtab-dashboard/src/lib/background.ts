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
  if (bg.kind === 'photo') {
    const photo = findPhoto(bg.id);
    wantedPhotoId = photo?.id;
    if (photo) {
      const cached = await idbGet<{ id: string; blob: Blob }>('backgrounds', PHOTO_KEY);
      if (cached?.id === photo.id) {
        const objectUrl = URL.createObjectURL(cached.blob);
        return { css: `url("${objectUrl}")`, objectUrl };
      }
      const url = photoUrl(photo);
      void cachePhoto(photo.id, url);
      return { css: `url("${url}")` };
    }
  }
  if (bg.kind === 'url' && bg.url) return { css: `url("${CSS.escape(bg.url).replace(/\\/g, '')}")` };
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
