<script lang="ts">
  import CornerDownLeft from '@lucide/svelte/icons/corner-down-left';
  import Folder from '@lucide/svelte/icons/folder';
  import History from '@lucide/svelte/icons/history';
  import Search from '@lucide/svelte/icons/search';
  import { onMount, tick } from 'svelte';
  import {
    flattenTree,
    highlight,
    searchEntries,
    searchHistory,
    type HistoryEntry,
    type SearchEntry,
  } from '$lib/bookmarkSearch';
  import { getTree, onBookmarksChanged } from '$lib/bookmarks';
  import { faviconUrl } from '$lib/favicon';
  import { hasHistoryPermission, loadHistory, relativeTime, requestHistoryPermission } from '$lib/history';
  import { hostname } from '$lib/url';

  /**
   * Search in bookmarks and browsing history (B2, ADR-0014). Used by the dashboard dialog
   * and by the toolbar popup. The parent mounts it on open, so every open starts empty.
   */
  let { onpick }: { onpick: (hit: { id?: string; url?: string }, newTab: boolean) => void } = $props();

  let input: HTMLInputElement | undefined = $state();
  let list: HTMLDivElement | undefined = $state();
  let query = $state('');
  let entries = $state<SearchEntry[]>([]);
  let history = $state<HistoryEntry[]>([]);
  let historyAllowed = $state<boolean | null>(null);
  let active = $state(0);
  let shortcut = $state('');

  function loadAll() {
    void getTree().then((t) => (entries = flattenTree(t)));
    void hasHistoryPermission().then((ok) => {
      historyAllowed = ok;
      if (ok) void loadHistory().then((h) => (history = h));
    });
  }

  onMount(() => {
    loadAll();
    void tick().then(() => input?.focus());
    chrome.commands
      .getAll()
      .then((cmds) => (shortcut = cmds.find((c) => c.name === '_execute_action')?.shortcut ?? ''))
      .catch(() => undefined);
    chrome.permissions.onAdded.addListener(loadAll);
    chrome.permissions.onRemoved.addListener(loadAll);
    const off = onBookmarksChanged(loadAll);
    return () => {
      off();
      chrome.permissions.onAdded.removeListener(loadAll);
      chrome.permissions.onRemoved.removeListener(loadAll);
    };
  });

  const bookmarkHits = $derived(searchEntries(entries, query, 30));
  const bookmarkUrls = $derived(new Set(entries.flatMap((e) => (e.url ? [e.url] : []))));
  const historyHits = $derived(historyAllowed ? searchHistory(history, query, bookmarkUrls) : []);
  /** One list for keyboard navigation: bookmarks first, then history. */
  const all = $derived<{ id?: string; url?: string }[]>([...bookmarkHits, ...historyHits]);

  $effect(() => {
    void query;
    active = 0;
  });

  function open(hit: { id?: string; url?: string } | undefined, newTab: boolean) {
    if (hit) onpick(hit, newTab);
  }

  function onKeydown(e: KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = all.length;
      if (!n) return;
      active = (active + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
      void tick().then(() => list?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      open(all[active], e.metaKey || e.ctrlKey);
    }
  }

  async function allowHistory() {
    // The permission request must be the first await in the click handler.
    historyAllowed = await requestHistoryPermission();
    if (historyAllowed) history = await loadHistory();
    input?.focus();
  }

  function changeShortcut() {
    void chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
  }
</script>

<div class="field">
  <Search size={20} />
  <input
    bind:this={input}
    bind:value={query}
    onkeydown={onKeydown}
    placeholder={historyAllowed ? 'Hľadať v bookmarkoch a histórii…' : 'Hľadať v bookmarkoch…'}
    aria-label="Hľadať v bookmarkoch a histórii"
    aria-controls="palette-results"
    autocomplete="off"
    spellcheck="false"
  />
  <kbd>Esc</kbd>
</div>

{#if query}
  <div id="palette-results" class="results" bind:this={list} role="listbox">
    {#if bookmarkHits.length}
      <div class="section" role="presentation">Bookmarky</div>
      {#each bookmarkHits as hit, i (hit.id)}
        <div
          role="option"
          tabindex="-1"
          aria-selected={i === active}
          class="row"
          class:active={i === active}
          onmousemove={() => (active = i)}
          onclick={(e) => open(hit, e.metaKey || e.ctrlKey)}
          onkeydown={() => undefined}
        >
          {#if hit.url}
            <img src={faviconUrl(hit.url, 32)} alt="" width="18" height="18" />
          {:else}
            <span class="icon folder"><Folder size={18} /></span>
          {/if}
          <span class="text">
            <span class="title">
              {#each highlight(hit.title, query) as part, k (k)}{#if part.match}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}
            </span>
            <span class="sub">{hit.url ? hostname(hit.url) : 'Priečinok'}{hit.path ? ` · ${hit.path}` : ''}</span>
          </span>
          {#if i === active}<span class="enter"><CornerDownLeft size={16} /></span>{/if}
        </div>
      {/each}
    {/if}

    {#if historyHits.length}
      <div class="section" role="presentation">História</div>
      {#each historyHits as hit, j (hit.url)}
        {@const i = bookmarkHits.length + j}
        <div
          role="option"
          tabindex="-1"
          aria-selected={i === active}
          class="row"
          class:active={i === active}
          onmousemove={() => (active = i)}
          onclick={(e) => open(hit, e.metaKey || e.ctrlKey)}
          onkeydown={() => undefined}
        >
          <img src={faviconUrl(hit.url, 32)} alt="" width="18" height="18" />
          <span class="text">
            <span class="title">
              {#each highlight(hit.title, query) as part, k (k)}{#if part.match}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}
            </span>
            <span class="sub">{hostname(hit.url)}</span>
          </span>
          <span class="meta" title="Počet návštev: {hit.visitCount}">
            <History size={13} />
            {relativeTime(hit.lastVisitTime)}
          </span>
          {#if i === active}<span class="enter"><CornerDownLeft size={16} /></span>{/if}
        </div>
      {/each}
    {/if}

    {#if !all.length}
      <div class="empty">Nič sa nenašlo.</div>
    {/if}

    {#if historyAllowed === false}
      <button class="allow" onclick={allowHistory}>
        <History size={16} />
        <span>Hľadať aj v histórii prehliadania</span>
        <span class="allow-cta">Povoliť</span>
      </button>
    {/if}
  </div>
{/if}

<footer>
  <span><kbd>↑</kbd><kbd>↓</kbd> výber</span>
  <span><kbd>Enter</kbd> otvoriť</span>
  <span><kbd>⌘</kbd><kbd>Enter</kbd> na novej karte</span>
  <button class="shortcut" onclick={changeShortcut} title="Zmeniť klávesovú skratku">
    {shortcut ? `Skratka ${shortcut}` : 'Nastaviť skratku'}
  </button>
</footer>

<style>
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
  .results {
    padding: 4px 6px 6px;
    max-height: min(56vh, 480px);
    overflow: auto;
  }
  .section {
    padding: 10px 12px 4px;
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 12px;
    border-radius: 12px;
    cursor: pointer;
    outline: none;
  }
  .row.active {
    background: rgb(var(--accent-rgb) / 0.16);
  }
  .icon {
    display: grid;
  }
  .folder {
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
  .meta {
    display: flex;
    align-items: center;
    gap: 5px;
    flex: none;
    font-size: 0.75rem;
    color: var(--text-muted);
    white-space: nowrap;
  }
  .enter {
    display: grid;
    color: var(--text-muted);
  }
  .empty {
    padding: 24px;
    text-align: center;
    color: var(--text-muted);
  }
  .allow {
    display: flex;
    align-items: center;
    gap: 10px;
    width: calc(100% - 12px);
    margin: 6px;
    padding: 10px 12px;
    border: 1px dashed var(--card-border-hover);
    border-radius: 12px;
    background: none;
    color: var(--text-muted);
    font: inherit;
    font-size: 0.85rem;
    cursor: pointer;
    text-align: left;
  }
  .allow:hover {
    background: var(--hover);
    color: var(--text);
  }
  .allow-cta {
    margin-left: auto;
    color: var(--accent);
    font-weight: 600;
  }
  .shortcut {
    margin-left: auto;
    border: 0;
    background: none;
    color: var(--text-muted);
    font: inherit;
    cursor: pointer;
    text-decoration: underline dotted;
    text-underline-offset: 3px;
  }
  .shortcut:hover {
    color: var(--text);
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
