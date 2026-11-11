/**
 * Page previews (ADR-0004, ADR-0012). Stored in IndexedDB by normalized URL.
 * Sources: a screenshot of the visited page, or the og:image of the page (before the first visit).
 * Used by the new tab page and by the service worker.
 */
import { idbClear, idbCount, idbDelete, idbGet, idbPut } from './idb';
import { urlKey } from './url';

export type PreviewSource = 'screenshot' | 'og';

export interface PreviewRecord {
  blob: Blob;
  capturedAt: number;
  /** Missing in records from version 0.9 = screenshot. */
  source?: PreviewSource;
}

/** 640×400 keeps previews sharp on Retina displays in cards up to ~320 px wide. */
export const PREVIEW_WIDTH = 640;
export const PREVIEW_HEIGHT = 400;
/** A screenshot older than this is captured again on the next visit. */
export const PREVIEW_MAX_AGE_MS = 24 * 60 * 60 * 1000;
/** A URL without og:image is tried again after this time. */
export const OG_RETRY_MS = 7 * 24 * 60 * 60 * 1000;
export const PREVIEW_PERMISSION: chrome.permissions.Permissions = { origins: ['<all_urls>'] };
export const PREVIEW_MESSAGE = 'newtab-dashboard/preview-updated';
export const OG_REQUEST_MESSAGE = 'newtab-dashboard/og-request';

export const getPreview = (url: string) => idbGet<PreviewRecord>('previews', urlKey(url));
export const savePreview = (url: string, record: PreviewRecord) => idbPut('previews', urlKey(url), record);
export const deletePreview = (url: string) =>
  Promise.all([idbDelete('previews', urlKey(url)), idbDelete('previewMisses', urlKey(url))]).then(() => undefined);
export const clearPreviews = () => Promise.all([idbClear('previews'), idbClear('previewMisses')]).then(() => undefined);
export const countPreviews = () => idbCount('previews');
export const getMiss = (url: string) => idbGet<number>('previewMisses', urlKey(url));
export const saveMiss = (url: string) => idbPut('previewMisses', urlKey(url), Date.now());

export function hasPreviewPermission(): Promise<boolean> {
  return chrome.permissions.contains(PREVIEW_PERMISSION);
}

/** Must be called directly from a user gesture (click), before any other await. */
export function requestPreviewPermission(): Promise<boolean> {
  return chrome.permissions.request(PREVIEW_PERMISSION);
}

/** A screenshot is fresh for 24 hours. An og:image never blocks a new screenshot. */
export function isFresh(record: PreviewRecord | undefined, now = Date.now()): boolean {
  return !!record && record.source !== 'og' && now - record.capturedAt < PREVIEW_MAX_AGE_MS;
}

/** Asks the service worker to load the og:image of a page that has no preview yet. */
export function requestOgPreview(url: string): void {
  chrome.runtime.sendMessage({ type: OG_REQUEST_MESSAGE, url }).catch(() => undefined);
}

/** Source rectangle that keeps the top of the page and the 16:10 ratio of the preview. */
export function cropRect(width: number, height: number): { sw: number; sh: number } {
  const ratio = PREVIEW_WIDTH / PREVIEW_HEIGHT;
  return { sw: width, sh: Math.min(height, Math.round(width / ratio)) };
}

/** Centered "cover" crop for og:image (any ratio) to 16:10. */
export function coverRect(width: number, height: number): { sx: number; sy: number; sw: number; sh: number } {
  const ratio = PREVIEW_WIDTH / PREVIEW_HEIGHT;
  if (width / height > ratio) {
    const sw = Math.round(height * ratio);
    return { sx: Math.round((width - sw) / 2), sy: 0, sw, sh: height };
  }
  const sh = Math.round(width / ratio);
  return { sx: 0, sy: Math.round((height - sh) / 2), sw: width, sh };
}

const LOGIN_URL = /(^|[/._?&=-])(log-?in|sign-?in|signon|sso|oauth2?|saml|auth(orize|enticate)?|openid-connect|adfs|cas)([/._?&=-]|$)/i;
const LOGIN_TITLE = /(prihlás|prihlas|log ?in|sign ?in|anmelden|přihlás|bejelentkez|single sign-on)/i;

/**
 * True when the visible page is a login or SSO page instead of the bookmarked page.
 * A screenshot of a login screen is not a useful preview (ADR-0012).
 */
export function looksLikeLogin(bookmarkUrl: string, pageUrl: string, pageTitle = ''): boolean {
  try {
    const b = new URL(bookmarkUrl);
    const p = new URL(pageUrl);
    if (b.hostname !== p.hostname) return true; // Redirect to another host, e.g. Keycloak or Microsoft login.
    if (!LOGIN_URL.test(b.pathname + b.search) && LOGIN_URL.test(p.pathname + p.search)) return true;
  } catch {
    return false;
  }
  return LOGIN_TITLE.test(pageTitle);
}

/** Finds the og:image / twitter:image / image_src URL in an HTML document. */
export function findOgImage(html: string, baseUrl: string): string | undefined {
  const head = html.slice(0, 300_000);
  const metas = head.match(/<meta\b[^>]*>/gi) ?? [];
  const attr = (tag: string, name: string) =>
    tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'))?.slice(2).find((v) => v !== undefined);
  const wanted = ['og:image:secure_url', 'og:image', 'og:image:url', 'twitter:image', 'twitter:image:src'];
  let found: string | undefined;
  for (const key of wanted) {
    const tag = metas.find((m) => (attr(m, 'property') ?? attr(m, 'name') ?? '').toLowerCase() === key);
    found = tag ? attr(tag, 'content') : undefined;
    if (found) break;
  }
  if (!found) {
    const link = (head.match(/<link\b[^>]*>/gi) ?? []).find((l) => /\brel\s*=\s*["']?image_src/i.test(l));
    found = link ? attr(link, 'href') : undefined;
  }
  if (!found) return undefined;
  try {
    const url = new URL(found.replace(/&amp;/g, '&').trim(), baseUrl);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}
