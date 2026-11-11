<script lang="ts">
  import Search from '@lucide/svelte/icons/search';
  import { ui } from '$lib/state.svelte';

  /**
   * Entry to the palette (ADR-0018). A click only focuses the field. The first typed character
   * opens the palette with this text: the field morphs into the palette (View Transition).
   */
  let value = $state('');
  let input: HTMLInputElement | undefined = $state();
  let wasOpen = false;

  // After the palette closes, the caret returns to the field.
  $effect(() => {
    const open = ui.paletteOpen;
    if (wasOpen && !open) input?.focus();
    wasOpen = open;
  });
  let shortcut = $state('⌘K');

  $effect(() => {
    chrome.commands
      .getAll()
      .then((cmds) => (shortcut = cmds.find((c) => c.name === '_execute_action')?.shortcut || '/'))
      .catch(() => undefined);
  });

  function onInput() {
    if (!value.trim()) return;
    const text = value;
    value = '';
    ui.openPalette(text);
  }
</script>

<form
  class="search"
  class:hidden={ui.paletteOpen}
  style:view-transition-name={ui.paletteOpen ? 'none' : 'search-box'}
  onsubmit={(e) => e.preventDefault()}
  role="search"
>
  <span class="lead" aria-hidden="true"><Search size={20} strokeWidth={2} /></span>
  <!-- svelte-ignore a11y_autofocus -->
  <input
    bind:this={input}
    bind:value
    oninput={onInput}
    type="text"
    autofocus
    autocomplete="off"
    spellcheck="false"
    placeholder="Hľadať v bookmarkoch, histórii a na webe"
    aria-label="Hľadať v bookmarkoch, histórii a na webe"
  />
  <kbd>{shortcut}</kbd>
</form>

<style>
  .search {
    display: flex;
    align-items: center;
    gap: 4px;
    height: calc(46px * var(--s));
    padding: 0 12px 0 16px;
    border-radius: 999px;
    background: var(--noise), var(--search-bg);
    border: 1px solid var(--glass-border);
    backdrop-filter: blur(24px) saturate(140%);
    box-shadow: var(--glass-highlight), var(--card-shadow);
    transition: box-shadow 0.2s;
  }
  .search.hidden {
    visibility: hidden;
  }
  .search:focus-within {
    box-shadow:
      var(--glass-highlight),
      var(--panel-shadow),
      0 0 0 2px rgb(var(--accent-rgb) / 0.55);
  }
  .lead {
    display: grid;
    color: var(--text-muted);
    margin-right: 8px;
  }
  .search:focus-within .lead {
    color: var(--accent);
  }
  input {
    flex: 1;
    min-width: 0;
    height: 100%;
    background: transparent;
    border: 0;
    color: var(--text);
    font: inherit;
    font-size: 1rem;
    outline: none;
  }
  input::placeholder {
    color: var(--text-muted);
  }
  kbd {
    padding: 2px 8px;
    border-radius: 7px;
    background: var(--surface-strong);
    border: 1px solid var(--card-border);
    color: var(--text-muted);
    font: inherit;
    font-size: 0.75rem;
  }
</style>
