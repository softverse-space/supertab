<script lang="ts">
  import type { PickedItem } from '../newtab/components/PaletteView.svelte';
  import { onMount } from 'svelte';
  import { OPEN_PALETTE_MESSAGE } from '$lib/messages';
  import { openOverlay } from '$lib/overlay';
  import PaletteView from '../newtab/components/PaletteView.svelte';

  /**
   * Toolbar popup, opened by the global shortcut (⌘K by default) or by the toolbar icon (ADR-0013, ADR-0015).
   * 1. On the visible dashboard: the in-page palette opens and this popup closes.
   * 2. On a normal web page: the search opens in the middle of the page (overlay) and this popup closes.
   * 3. Where Chrome does not allow scripts (chrome://, Web Store): the search stays in this popup.
   */
  let ready = $state(false);

  const withTimeout = <T,>(p: Promise<T>, ms: number, fallback: T) =>
    Promise.race([p, new Promise<T>((r) => setTimeout(() => r(fallback), ms))]);

  onMount(async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const url = tab?.url ?? '';
    // A normal web page: search in the middle of the page.
    if (tab?.id !== undefined && /^(https?|file):/i.test(url)) {
      try {
        await openOverlay(tab.id);
        return window.close();
      } catch {
        // Scripts not allowed (e.g. Chrome Web Store): show the search in the popup.
      }
    }
    // Any other page (also when Chrome does not tell the URL of chrome://newtab):
    // ask the dashboard in this window to open its own palette.
    if (tab) {
      const handled = await withTimeout(
        chrome.runtime
          .sendMessage({ type: OPEN_PALETTE_MESSAGE, windowId: tab.windowId, tabId: tab.id })
          .then((r: unknown) => r === true, () => false),
        500,
        false,
      );
      if (handled) return window.close();
    }
    ready = true;
  });

  async function pick(hit: PickedItem, newTab: boolean) {
    if (hit.handled) {
      window.close();
      return;
    }
    if (!hit.url) {
      // A folder opens in the dashboard, in its folder modal.
      await chrome.tabs.create({ url: chrome.runtime.getURL(`src/newtab/index.html#folder=${encodeURIComponent(hit.id ?? '')}`) });
    } else if (newTab) {
      await chrome.tabs.create({ url: hit.url, active: false });
    } else {
      await chrome.tabs.update({ url: hit.url });
    }
    window.close();
  }
</script>

<main class:ready>
  {#if ready}<PaletteView onpick={(hit, newTab) => void pick(hit, newTab)} />{/if}
</main>

<style>
  :global(html),
  :global(body) {
    background: var(--panel-solid);
  }
  :global(body::before) {
    display: none;
  }
  main {
    width: 640px;
    min-height: 60px;
    opacity: 0;
  }
  main.ready {
    opacity: 1;
  }
</style>
