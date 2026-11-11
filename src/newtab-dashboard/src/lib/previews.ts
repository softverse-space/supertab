/**
 * Page previews (ADR-0004). Screenshots are stored in IndexedDB by normalized URL.
 * Used by the new tab page and by the service worker.
 */
import { idbClear, idbCount, idbDelete, idbGet, idbPut } from './idb';
import { urlKey } from './url';

export interface PreviewRecord {
  blob: Blob;
  capturedAt: number;
}

export const PREVIEW_WIDTH = 480;
export const PREVIEW_HEIGHT = 300;
/** A preview older than this is captured again on the next visit. */
export const PREVIEW_MAX_AGE_MS = 24 * 60 * 60 * 1000;
export const PREVIEW_PERMISSION: chrome.permissions.Permissions = { origins: ['<all_urls>'] };
export const PREVIEW_MESSAGE = 'newtab-dashboard/preview-updated';

export const getPreview = (url: string) => idbGet<PreviewRecord>('previews', urlKey(url));
export const savePreview = (url: string, record: PreviewRecord) => idbPut('previews', urlKey(url), record);
export const deletePreview = (url: string) => idbDelete('previews', urlKey(url));
export const clearPreviews = () => idbClear('previews');
export const countPreviews = () => idbCount('previews');

export function hasPreviewPermission(): Promise<boolean> {
  return chrome.permissions.contains(PREVIEW_PERMISSION);
}

/** Must be called directly from a user gesture (click), before any other await. */
export function requestPreviewPermission(): Promise<boolean> {
  return chrome.permissions.request(PREVIEW_PERMISSION);
}

export function isFresh(record: PreviewRecord | undefined, now = Date.now()): boolean {
  return !!record && now - record.capturedAt < PREVIEW_MAX_AGE_MS;
}

/** Source rectangle that keeps the top of the page and the 16:10 ratio of the preview. */
export function cropRect(width: number, height: number): { sw: number; sh: number } {
  const ratio = PREVIEW_WIDTH / PREVIEW_HEIGHT;
  return { sw: width, sh: Math.min(height, Math.round(width / ratio)) };
}
