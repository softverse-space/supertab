<script lang="ts">
  import { t } from '$lib/i18n';
  import type { PickedItem } from '../newtab/components/PaletteView.svelte';
  import { OVERLAY_CLOSE } from '$lib/overlay';
  import PaletteView from '../newtab/components/PaletteView.svelte';

  /** The palette card in the middle of the page. The parent page draws the blurred backdrop. */
  function close() {
    window.parent.postMessage({ type: OVERLAY_CLOSE }, '*');
  }

  async function pick(hit: PickedItem, newTab: boolean) {
    if (hit.handled) {
      close();
      return;
    }
    if (!hit.url) {
      await chrome.tabs.create({ url: chrome.runtime.getURL(`src/newtab/index.html#folder=${encodeURIComponent(hit.id ?? '')}`) });
    } else if (newTab) {
      await chrome.tabs.create({ url: hit.url, active: false });
    } else {
      await chrome.tabs.update({ url: hit.url });
    }
    close();
  }

  function onKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  }
</script>

<svelte:window onkeydown={onKeydown} onfocus={() => document.querySelector('input')?.focus()} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="stage" onclick={(e) => e.target === e.currentTarget && close()}>
  <div class="card" role="dialog" aria-modal="true" aria-label={t.common.searchBookmarks}>
    <PaletteView onpick={(hit, newTab) => void pick(hit, newTab)} />
  </div>
</div>

<style>
  :global(html),
  :global(body) {
    background: transparent !important;
    overflow: hidden;
  }
  :global(body::before) {
    display: none;
  }
  .stage {
    position: fixed;
    inset: 0;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding: 14vh 16px 16px;
  }
  .card {
    width: min(calc(680px * var(--s) + 40px), 100%);
    border: 1px solid var(--glass-border);
    border-radius: calc(var(--radius) + 4px);
    overflow: hidden;
    color: var(--text);
    /* The iframe cannot blur the page behind it, so the card is almost opaque (same tint as panels). */
    background: var(--noise), rgb(var(--glass-rgb) / 0.96);
    box-shadow:
      var(--glass-highlight),
      0 30px 80px rgb(0 0 0 / calc(0.32 * var(--shadow-k))),
      0 6px 18px rgb(0 0 0 / calc(0.16 * var(--shadow-k)));
    animation: drop-in 0.18s cubic-bezier(0.2, 0.9, 0.3, 1.2);
  }
  @keyframes drop-in {
    from {
      opacity: 0;
      transform: translateY(-10px) scale(0.97);
    }
  }
</style>
