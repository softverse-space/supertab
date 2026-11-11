/** Page previews: screenshots of visited pages and og:image before the first visit (ADR-0004, ADR-0012). */
import { getTree, type BookmarkNode } from '$lib/bookmarks';
import {
  coverRect,
  cropRect,
  findOgImage,
  getMiss,
  getPreview,
  hasPreviewPermission,
  isFresh,
  looksLikeLogin,
  OG_REQUEST_MESSAGE,
  OG_RETRY_MS,
  PREVIEW_HEIGHT,
  PREVIEW_MESSAGE,
  PREVIEW_WIDTH,
  saveMiss,
  savePreview,
} from '$lib/previews';
import { loadSettings } from '$lib/storage';
import { isHttpUrl, urlKey } from '$lib/url';

/** Wait so the page can finish rendering (fonts, images) before the screenshot. */
const SETTLE_MS = 1500;
const pending = new Map<number, ReturnType<typeof setTimeout>>();

function collectUrls(nodes: BookmarkNode[], into: Map<string, string>): Map<string, string> {
  for (const n of nodes) {
    if (n.url) into.set(urlKey(n.url), n.url);
    if (n.children) collectUrls(n.children, into);
  }
  return into;
}

/** Returns the bookmarked or top-site URL for this page, or undefined. */
async function trackedUrl(url: string): Promise<string | undefined> {
  const [tree, top] = await Promise.all([getTree(), chrome.topSites.get()]);
  const urls = collectUrls(tree, new Map());
  top.forEach((s) => urls.set(urlKey(s.url), s.url));
  return urls.get(urlKey(url));
}

async function previewsAllowed(): Promise<boolean> {
  const settings = await loadSettings();
  return settings.previews.enabled && (await hasPreviewPermission());
}

async function toPreview(source: Blob, mode: 'top' | 'cover'): Promise<Blob> {
  const bitmap = await createImageBitmap(source);
  const canvas = new OffscreenCanvas(PREVIEW_WIDTH, PREVIEW_HEIGHT);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No 2d context');
  ctx.imageSmoothingQuality = 'high';
  if (mode === 'top') {
    const { sw, sh } = cropRect(bitmap.width, bitmap.height);
    ctx.drawImage(bitmap, 0, 0, sw, sh, 0, 0, PREVIEW_WIDTH, PREVIEW_HEIGHT);
  } else {
    const { sx, sy, sw, sh } = coverRect(bitmap.width, bitmap.height);
    ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, PREVIEW_WIDTH, PREVIEW_HEIGHT);
  }
  bitmap.close();
  return canvas.convertToBlob({ type: 'image/webp', quality: 0.86 });
}

function notify(url: string): void {
  chrome.runtime.sendMessage({ type: PREVIEW_MESSAGE, url }).catch(() => {
    // No open new tab page. Nothing to update.
  });
}

// ---- Screenshots -----------------------------------------------------------------

async function capture(tabId: number, pageUrl: string): Promise<void> {
  if (!(await previewsAllowed())) return;
  // The tab must still be visible and on the same page.
  const tab = await chrome.tabs.get(tabId);
  if (!tab.active || tab.status !== 'complete' || tab.url !== pageUrl) return;
  const bookmarkUrl = await trackedUrl(pageUrl);
  if (!bookmarkUrl) return;
  if (looksLikeLogin(bookmarkUrl, pageUrl, tab.title)) return;
  if (isFresh(await getPreview(bookmarkUrl))) return;
  const win = await chrome.windows.get(tab.windowId);
  if (win.state === 'minimized') return;

  const dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'png' });
  const blob = await toPreview(await (await fetch(dataUrl)).blob(), 'top');
  await savePreview(bookmarkUrl, { blob, capturedAt: Date.now(), source: 'screenshot' });
  notify(bookmarkUrl);
}

function schedule(tab: chrome.tabs.Tab): void {
  if (tab.id === undefined || !tab.active || !isHttpUrl(tab.url)) return;
  const tabId = tab.id;
  const url = tab.url;
  clearTimeout(pending.get(tabId));
  pending.set(
    tabId,
    setTimeout(() => {
      pending.delete(tabId);
      capture(tabId, url).catch((e: unknown) => console.debug('[previews] capture skipped:', e));
    }, SETTLE_MS),
  );
}

// ---- og:image before the first visit ----------------------------------------------

const OG_CONCURRENCY = 3;
const OG_TIMEOUT_MS = 8000;
const ogQueue: string[] = [];
const ogQueued = new Set<string>();
let ogRunning = 0;

async function fetchWithTimeout(url: string, init: RequestInit = {}): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), OG_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function loadOgPreview(url: string): Promise<void> {
  if (!(await previewsAllowed())) return;
  if (await getPreview(url)) return;
  const miss = await getMiss(url);
  if (miss && Date.now() - miss < OG_RETRY_MS) return;

  // Without cookies: only the public page. A login redirect then gives no og:image.
  const res = await fetchWithTimeout(url, { credentials: 'omit', redirect: 'follow' });
  const type = res.headers.get('content-type') ?? '';
  if (!res.ok || !type.includes('text/html') || looksLikeLogin(url, res.url)) return void (await saveMiss(url));
  const image = findOgImage(await res.text(), res.url);
  if (!image) return void (await saveMiss(url));
  const img = await fetchWithTimeout(image, { credentials: 'omit' });
  if (!img.ok || !(img.headers.get('content-type') ?? '').startsWith('image/')) return void (await saveMiss(url));
  const blob = await toPreview(await img.blob(), 'cover');
  // A screenshot may have arrived meanwhile. It wins.
  if (await getPreview(url)) return;
  await savePreview(url, { blob, capturedAt: Date.now(), source: 'og' });
  notify(url);
}

function pumpOg(): void {
  while (ogRunning < OG_CONCURRENCY && ogQueue.length) {
    const url = ogQueue.shift()!;
    ogRunning++;
    loadOgPreview(url)
      .catch(async (e: unknown) => {
        console.debug('[previews] og:image failed:', url, e);
        await saveMiss(url).catch(() => undefined);
      })
      .finally(() => {
        ogRunning--;
        ogQueued.delete(urlKey(url));
        pumpOg();
      });
  }
}

function enqueueOg(url: string): void {
  if (!isHttpUrl(url) || ogQueued.has(urlKey(url))) return;
  ogQueued.add(urlKey(url));
  ogQueue.push(url);
  pumpOg();
}

export function registerPreviewCapture(): void {
  chrome.tabs.onUpdated.addListener((_tabId, info, tab) => {
    if (info.status === 'complete') schedule(tab);
  });
  chrome.tabs.onActivated.addListener(({ tabId }) => {
    chrome.tabs.get(tabId).then((tab) => tab.status === 'complete' && schedule(tab), () => undefined);
  });
  chrome.runtime.onMessage.addListener((msg: { type?: string; url?: string }) => {
    if (msg?.type === OG_REQUEST_MESSAGE && msg.url) enqueueOg(msg.url);
  });
}
