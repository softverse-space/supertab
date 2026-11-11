<script lang="ts">
  import type { PickedItem } from './PaletteView.svelte';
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
    ui.paletteOpen = false;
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
      ui.paletteOpen = !ui.paletteOpen;
    } else if (e.key === '/' && !typing && !ui.paletteOpen) {
      e.preventDefault();
      ui.paletteOpen = true;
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
        ui.paletteOpen = true;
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
  aria-label="Hľadať v bookmarkoch"
  onclose={() => (ui.paletteOpen = false)}
  onclick={(e) => e.target === dialog && (ui.paletteOpen = false)}
>
  {#if ui.paletteOpen}<PaletteView onpick={pick} />{/if}
</dialog>

<style>
  .palette {
    width: min(640px, calc(100vw - 32px));
    margin: 14vh auto auto;
    padding: 0;
    border: 1px solid var(--glass-border);
    border-radius: 20px;
    color: var(--text);
    background: var(--noise), var(--panel-solid);
    box-shadow:
      0 30px 80px rgb(0 0 0 / 0.4),
      0 6px 20px rgb(0 0 0 / 0.2);
    overflow: hidden;
  }
  .palette::backdrop {
    background: rgb(0 0 0 / 0.35);
    backdrop-filter: blur(6px);
  }
  .palette[open] {
    animation: drop-in 0.16s ease-out;
  }
  @keyframes drop-in {
    from {
      opacity: 0;
      transform: translateY(-8px) scale(0.98);
    }
  }
</style>
