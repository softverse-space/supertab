<script lang="ts">
  import CornerDownLeft from '@lucide/svelte/icons/corner-down-left';
  import Folder from '@lucide/svelte/icons/folder';
  import Search from '@lucide/svelte/icons/search';
  import { tick } from 'svelte';
  import { flattenTree, highlight, searchEntries, type SearchEntry, type SearchHit } from '$lib/bookmarkSearch';
  import { getTree } from '$lib/bookmarks';
  import { faviconUrl } from '$lib/favicon';
  import { bookmarks, ui } from '$lib/state.svelte';
  import { hostname } from '$lib/url';

  let dialog: HTMLDialogElement | undefined = $state();
  let input: HTMLInputElement | undefined = $state();
  let list: HTMLUListElement | undefined = $state();
  let query = $state('');
  let entries = $state<SearchEntry[]>([]);
  let active = $state(0);

  $effect(() => {
    void bookmarks.version;
    if (ui.paletteOpen) getTree().then((t) => (entries = flattenTree(t)));
  });

  $effect(() => {
    if (!dialog) return;
    if (ui.paletteOpen && !dialog.open) {
      query = '';
      active = 0;
      dialog.showModal();
      void tick().then(() => input?.focus());
    }
    if (!ui.paletteOpen && dialog.open) dialog.close();
  });

  const hits = $derived<SearchHit[]>(searchEntries(entries, query));

  $effect(() => {
    void query;
    active = 0;
  });

  function open(hit: SearchHit | undefined, newTab: boolean) {
    if (!hit) return;
    ui.paletteOpen = false;
    if (!hit.url) {
      ui.folderModal = hit.id;
      return;
    }
    if (newTab) void chrome.tabs.create({ url: hit.url, active: false });
    else void chrome.tabs.update({ url: hit.url });
  }

  function onKeydown(e: KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = hits.length;
      if (!n) return;
      active = (active + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
      void tick().then(() => list?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      open(hits[active], e.metaKey || e.ctrlKey);
    }
  }

  // ⌘K / Ctrl+K anywhere, "/" when the user is not typing.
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
</script>

<svelte:window onkeydown={onWindowKeydown} />

<dialog
  bind:this={dialog}
  class="palette"
  aria-label="Hľadať v bookmarkoch"
  onclose={() => (ui.paletteOpen = false)}
  onclick={(e) => e.target === dialog && (ui.paletteOpen = false)}
>
  <div class="field">
    <Search size={20} />
    <input
      bind:this={input}
      bind:value={query}
      onkeydown={onKeydown}
      placeholder="Hľadať v bookmarkoch…"
      aria-label="Hľadať v bookmarkoch"
      aria-controls="palette-results"
      autocomplete="off"
      spellcheck="false"
    />
    <kbd>Esc</kbd>
  </div>
  {#if query}
    <ul id="palette-results" bind:this={list} role="listbox">
      {#each hits as hit, i (hit.id)}
        <li
          role="option"
          aria-selected={i === active}
          class:active={i === active}
          onmousemove={() => (active = i)}
          onclick={(e) => open(hit, e.metaKey || e.ctrlKey)}
          onkeydown={() => undefined}
        >
          {#if hit.url}
            <img src={faviconUrl(hit.url, 32)} alt="" width="18" height="18" />
          {:else}
            <span class="folder"><Folder size={18} /></span>
          {/if}
          <span class="text">
            <span class="title">
              {#each highlight(hit.title, query) as part, k (k)}{#if part.match}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}
            </span>
            <span class="sub">{hit.url ? hostname(hit.url) : 'Priečinok'}{hit.path ? ` · ${hit.path}` : ''}</span>
          </span>
          {#if i === active}<span class="enter"><CornerDownLeft size={16} /></span>{/if}
        </li>
      {:else}
        <li class="empty">Nič sa nenašlo.</li>
      {/each}
    </ul>
  {/if}
  <footer>
    <span><kbd>↑</kbd><kbd>↓</kbd> výber</span>
    <span><kbd>Enter</kbd> otvoriť</span>
    <span><kbd>⌘</kbd><kbd>Enter</kbd> na novej karte</span>
  </footer>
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
  .field {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 18px;
    height: 60px;
    color: var(--text-muted);
    border-bottom: 1px solid var(--card-border);
  }
  input {
    flex: 1;
    height: 100%;
    border: 0;
    background: none;
    color: var(--text);
    font: inherit;
    font-size: 1.05rem;
    outline: none;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 6px;
    max-height: min(56vh, 480px);
    overflow: auto;
  }
  li {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 9px 12px;
    border-radius: 12px;
    cursor: pointer;
  }
  li.active {
    background: rgb(var(--accent-rgb) / 0.16);
  }
  .folder {
    display: grid;
    color: var(--accent);
  }
  .text {
    display: grid;
    min-width: 0;
    flex: 1;
  }
  .title,
  .sub {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .title {
    font-size: 0.92rem;
    font-weight: 500;
  }
  .sub {
    font-size: 0.75rem;
    color: var(--text-muted);
  }
  mark {
    background: none;
    color: var(--accent);
    font-weight: 700;
  }
  .enter {
    display: grid;
    color: var(--text-muted);
  }
  .empty {
    justify-content: center;
    color: var(--text-muted);
    cursor: default;
    padding: 24px;
  }
  footer {
    display: flex;
    gap: 18px;
    padding: 10px 18px;
    font-size: 0.75rem;
    color: var(--text-muted);
    border-top: 1px solid var(--card-border);
  }
  kbd {
    display: inline-block;
    min-width: 20px;
    padding: 1px 6px;
    margin-right: 3px;
    border-radius: 6px;
    background: var(--surface-strong);
    border: 1px solid var(--card-border);
    font: inherit;
    font-size: 0.72rem;
    text-align: center;
  }
</style>
