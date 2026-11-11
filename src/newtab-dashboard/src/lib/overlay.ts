/**
 * Spotlight-like search over the current page (ADR-0015).
 * The popup injects `mountOverlay` into the active tab (activeTab + scripting). It adds a blurred
 * backdrop and a transparent iframe with the extension page src/overlay/index.html.
 */
import { t } from './i18n';

export const OVERLAY_CLOSE = 'ntd-overlay-close';
export const OVERLAY_PATH = 'src/overlay/index.html';

/**
 * Runs in the page (isolated world). Must be self-contained: it is serialized by chrome.scripting.
 * Calling it again while the overlay is open closes the overlay (⌘K toggles).
 */
export function mountOverlay(src: string, theme: string, closeType: string, title: string): void {
  const ID = 'newtab-dashboard-search';
  const existing = document.getElementById(ID);
  if (existing) {
    existing.remove();
    return;
  }
  const host = document.createElement('div');
  host.id = ID;
  const root = host.attachShadow({ mode: 'closed' });
  const style = document.createElement('style');
  style.textContent = `
    .backdrop { position: fixed; inset: 0; z-index: 2147483646; background: rgb(0 0 0 / 0.16);
      backdrop-filter: blur(2px); animation: fade .16s ease-out; }
    iframe { position: fixed; inset: 0; width: 100vw; height: 100vh; border: 0; margin: 0; padding: 0;
      z-index: 2147483647; background: transparent; color-scheme: ${theme === 'light' ? 'light' : 'dark'}; }
    @keyframes fade { from { opacity: 0; } }`;
  const backdrop = document.createElement('div');
  backdrop.className = 'backdrop';
  const frame = document.createElement('iframe');
  frame.src = src;
  frame.title = title;
  frame.setAttribute('allowtransparency', 'true');
  root.append(style, backdrop, frame);

  const previous = document.activeElement as HTMLElement | null;
  const close = () => {
    host.remove();
    window.removeEventListener('message', onMessage, true);
    previous?.focus?.();
  };
  const onMessage = (e: MessageEvent) => {
    if (e.source === frame.contentWindow && (e.data as { type?: string } | null)?.type === closeType) close();
  };
  window.addEventListener('message', onMessage, true);
  frame.addEventListener('load', () => frame.focus());
  document.documentElement.appendChild(host);
}

/** Opens the overlay in a tab. Throws on pages where Chrome does not allow scripts (chrome://, Web Store). */
export async function openOverlay(tabId: number): Promise<void> {
  let theme = 'dark';
  try {
    theme = localStorage.getItem('theme') ?? 'dark';
  } catch {
    // Storage can be blocked.
  }
  await chrome.scripting.executeScript({
    target: { tabId },
    func: mountOverlay,
    args: [chrome.runtime.getURL(OVERLAY_PATH), theme, OVERLAY_CLOSE, t.common.searchBookmarks],
  });
}
