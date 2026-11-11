/** Captures page previews of bookmarked pages and top sites (ADR-0004). */
import { getTree, type BookmarkNode } from '$lib/bookmarks';
import {
  cropRect,
  getPreview,
  hasPreviewPermission,
  isFresh,
  PREVIEW_HEIGHT,
  PREVIEW_MESSAGE,
  PREVIEW_WIDTH,
  savePreview,
} from '$lib/previews';
import { loadSettings } from '$lib/storage';
import { isHttpUrl, urlKey } from '$lib/url';

/** Wait so the page can finish rendering (fonts, images) before the screenshot. */
const SETTLE_MS = 1500;
const pending = new Map<number, ReturnType<typeof setTimeout>>();

function collectUrls(nodes: BookmarkNode[], into: Set<string>): Set<string> {
  for (const n of nodes) {
    if (n.url) into.add(urlKey(n.url));
    if (n.children) collectUrls(n.children, into);
  }
  return into;
}

async function isTracked(url: string): Promise<boolean> {
  const key = urlKey(url);
  const [tree, top] = await Promise.all([getTree(), chrome.topSites.get()]);
  const urls = collectUrls(tree, new Set());
  top.forEach((s) => urls.add(urlKey(s.url)));
  return urls.has(key);
}

async function resize(dataUrl: string): Promise<Blob> {
  const source = await (await fetch(dataUrl)).blob();
  const bitmap = await createImageBitmap(source);
  const { sw, sh } = cropRect(bitmap.width, bitmap.height);
  const canvas = new OffscreenCanvas(PREVIEW_WIDTH, PREVIEW_HEIGHT);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No 2d context');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, sw, sh, 0, 0, PREVIEW_WIDTH, PREVIEW_HEIGHT);
  bitmap.close();
  return canvas.convertToBlob({ type: 'image/webp', quality: 0.82 });
}

async function capture(tabId: number, url: string): Promise<void> {
  const settings = await loadSettings();
  if (!settings.previews.enabled || !(await hasPreviewPermission())) return;
  if (isFresh(await getPreview(url))) return;
  if (!(await isTracked(url))) return;

  // The tab must still be visible and on the same page.
  const tab = await chrome.tabs.get(tabId);
  if (!tab.active || tab.status !== 'complete' || tab.url !== url) return;
  const win = await chrome.windows.get(tab.windowId);
  if (win.state === 'minimized') return;

  const dataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'jpeg', quality: 85 });
  await savePreview(url, { blob: await resize(dataUrl), capturedAt: Date.now() });
  chrome.runtime.sendMessage({ type: PREVIEW_MESSAGE, url }).catch(() => {
    // No open new tab page. Nothing to update.
  });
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

export function registerPreviewCapture(): void {
  chrome.tabs.onUpdated.addListener((_tabId, info, tab) => {
    if (info.status === 'complete') schedule(tab);
  });
  chrome.tabs.onActivated.addListener(({ tabId }) => {
    chrome.tabs.get(tabId).then((tab) => tab.status === 'complete' && schedule(tab), () => undefined);
  });
}
