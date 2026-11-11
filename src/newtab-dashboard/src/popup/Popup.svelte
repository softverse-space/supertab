<script lang="ts">
  import { onMount } from 'svelte';
  import type { SearchHit } from '$lib/bookmarkSearch';
  import { OPEN_PALETTE_MESSAGE } from '$lib/messages';
  import PaletteView from '../newtab/components/PaletteView.svelte';

  /**
   * Toolbar popup, opened by the global shortcut (⌘K by default, chrome://extensions/shortcuts).
   * On the visible dashboard the in-page palette opens instead and this popup closes.
   */
  let ready = $state(false);

  onMount(() => {
    const timeout = new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 250));
    const asked = chrome.runtime
      .sendMessage({ type: OPEN_PALETTE_MESSAGE })
      .then((handled: unknown) => handled === true)
      .catch(() => false);
    void Promise.race([asked, timeout]).then((handled) => {
      if (handled) window.close();
      else ready = true;
    });
  });

  async function pick(hit: SearchHit, newTab: boolean) {
    if (!hit.url) {
      // A folder opens in the dashboard, in its folder modal.
      await chrome.tabs.create({ url: chrome.runtime.getURL(`src/newtab/index.html#folder=${encodeURIComponent(hit.id)}`) });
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
    width: 620px;
    min-height: 60px;
    opacity: 0;
  }
  main.ready {
    opacity: 1;
  }
</style>
