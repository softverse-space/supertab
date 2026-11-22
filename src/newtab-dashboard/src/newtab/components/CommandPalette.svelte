<script lang="ts">
  import type { PickedItem } from './PaletteView.svelte';
  import { t } from '$lib/i18n';
  import { OPEN_PALETTE_MESSAGE } from '$lib/messages';
  import { ui } from '$lib/state.svelte';
  import PaletteView from './PaletteView.svelte';

  let dialog: HTMLDialogElement | undefined = $state();

  $effect(() => {
    if (!dialog) return;
    if (ui.paletteOpen && !dialog.open) dialog.showModal();
    if (!ui.paletteOpen && dialog.open) dialog.close();
  });

  function pick(hit: PickedItem, newTab: boolean) {
    ui.closePalette(false);
    if (hit.handled) return;
    if (!hit.url) {
      if (hit.id) ui.folderModal = hit.id;
      return;
    }
    if (newTab) void chrome.tabs.create({ url: hit.url, active: false });
    else void chrome.tabs.update({ url: hit.url });
  }

  // "/" opens the palette when the user is not typing. ⌘K is the global extension shortcut:
  // Chrome sends it to the toolbar popup, and the popup asks this page to open the palette.
  // The keydown handler stays as a fallback when no global shortcut is set.
  function onWindowKeydown(e: KeyboardEvent) {
    const typing = (e.target as HTMLElement).closest('input, textarea, select, [contenteditable="true"]');
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (ui.paletteOpen) ui.closePalette();
      else ui.openPalette();
    } else if (e.key === '/' && !typing && !ui.paletteOpen) {
      e.preventDefault();
      ui.openPalette();
    }
  }

  // Answer the popup: open the palette here when this dashboard is the visible tab.
  $effect(() => {
    const listener = (
      msg: { type?: string; windowId?: number; tabId?: number },
      _sender: unknown,
      respond: (handled: boolean) => void,
    ) => {
      if (msg?.type !== OPEN_PALETTE_MESSAGE) return;
      void isTargetTab(msg).then((target) => {
        // Only the target dashboard answers. Others stay silent, so they do not answer "false" first.
        if (!target) return;
        ui.openPalette();
        respond(true);
      });
      return true; // Async response.
    };
    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  });

  /**
   * True when this dashboard is the active tab of the window where the user pressed ⌘K.
   * Compared by tab and window id, not by window focus: the popup takes the focus while it opens.
   */
  async function isTargetTab(msg: { windowId?: number; tabId?: number }): Promise<boolean> {
    const tab = await chrome.tabs.getCurrent();
    if (!tab?.active) return false;
    if (msg.tabId !== undefined) return tab.id === msg.tabId;
    if (msg.windowId !== undefined) return tab.windowId === msg.windowId;
    return (await chrome.windows.get(tab.windowId)).focused;
  }
</script>

<svelte:window onkeydown={onWindowKeydown} />

<dialog
  bind:this={dialog}
  class="palette"
  style:view-transition-name={ui.paletteOpen ? 'search-box' : 'none'}
  aria-label={t.search.placeholder}
  oncancel={(e) => {
    // Esc: close with the morph back into the search field.
    e.preventDefault();
    ui.closePalette();
  }}
  onclose={() => ui.closePalette(false)}
  onclick={(e) => e.target === dialog && ui.closePalette()}
>
  {#if ui.paletteOpen}<PaletteView onpick={pick} initialQuery={ui.paletteQuery} />{/if}
</dialog>

<style>
  .palette {
    width: min(calc(680px * var(--s) + 40px), calc(100vw - 32px));
    margin: 12vh auto auto;
    padding: 0;
    border: 1px solid var(--glass-border);
    border-radius: calc(var(--radius) + 4px);
    color: var(--text);
    /* Same glass as the panels, a bit more opaque, so the results are easy to read. */
    background: var(--noise), rgb(var(--glass-rgb) / 0.82);
    backdrop-filter: blur(30px) saturate(140%);
    box-shadow:
      var(--glass-highlight),
      0 30px 80px rgb(0 0 0 / calc(0.3 * var(--shadow-k))),
      0 6px 18px rgb(0 0 0 / calc(0.16 * var(--shadow-k)));
    overflow: hidden;
  }
  /* A light sheet: the dashboard stays visible behind the palette. */
  .palette::backdrop {
    background: var(--scrim-faint, rgb(0 0 0 / 0.14));
    backdrop-filter: blur(2px);
  }
</style>
