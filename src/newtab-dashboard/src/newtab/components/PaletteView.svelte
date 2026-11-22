<script lang="ts">
  import Favicon from './ui/Favicon.svelte';
  import CornerDownLeft from '@lucide/svelte/icons/corner-down-left';
  import Folder from '@lucide/svelte/icons/folder';
  import History from '@lucide/svelte/icons/history';
  import Globe from '@lucide/svelte/icons/globe';
  import Search from '@lucide/svelte/icons/search';
  import { asUrl } from '$lib/search';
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
  import { hasHistoryPermission, loadHistory, relativeTime, requestHistoryPermission } from '$lib/history';
  import { t } from '$lib/i18n';
  import { hostname } from '$lib/url';

  /**
   * Search in bookmarks and browsing history (B2, ADR-0014). Used by the dashboard dialog
   * and by the toolbar popup. The parent mounts it on open, so every open starts empty.
   */
  /** A picked item. `handled: true` = the palette already did the action (web row); the parent only closes. */
  export interface PickedItem {
    id?: string;
    url?: string;
    handled?: boolean;
  }
  let { onpick, initialQuery = '' }: { onpick: (hit: PickedItem, newTab: boolean) => void; initialQuery?: string } =
    $props();

  let input: HTMLInputElement | undefined = $state();
  let list: HTMLDivElement | undefined = $state();
  let query = $state('');
  let entries = $state<SearchEntry[]>([]);
  let history = $state<HistoryEntry[]>([]);
  let historyAllowed = $state<boolean | null>(null);
  let active = $state(0);
  let shortcut = $state('');
  let recentBookmarks = $state<SearchEntry[]>([]);

  function loadAll() {
    void getTree().then((t) => (entries = flattenTree(t)));
    void chrome.bookmarks.getRecent(5).then((r) =>
      (recentBookmarks = r.flatMap((n) => (n.url ? [{ id: n.id, title: n.title, url: n.url, path: '' }] : [])))
    );
    void hasHistoryPermission().then((ok) => {
      historyAllowed = ok;
      if (ok) void loadHistory().then((h) => (history = h));
    });
  }

  onMount(() => {
    loadAll();
    // Continue with the text typed into the search field; the caret goes to the end.
    query = initialQuery;
    void tick().then(() => {
      input?.focus();
      input?.setSelectionRange(query.length, query.length);
    });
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

  const bookmarkUrls = $derived(new Set(entries.flatMap((e) => (e.url ? [e.url] : []))));
  // Empty query: recently added bookmarks and recently visited pages, so the palette is useful at once.
  const bookmarkHits = $derived(
    query.trim() ? searchEntries(entries, query, 30) : recentBookmarks.map((e) => ({ ...e, score: 0 })),
  );
  const historyHits = $derived(
    !historyAllowed
      ? []
      : query.trim()
        ? searchHistory(history, query, bookmarkUrls)
        : [...history]
            .filter((h) => !bookmarkUrls.has(h.url))
            .sort((a, b) => b.lastVisitTime - a.lastVisitTime)
            .slice(0, 5)
            .map((h) => ({ ...h, score: 0 })),
  );
  const browsing = $derived(!query.trim());
  /** One list for keyboard navigation: bookmarks first, then history. */
  /**
   * Last row, like the Chrome address bar: an address opens, other text is searched with the
   * default search engine. Both in a new tab. With no other result it is the only row.
   */
  type WebItem = { kind: 'url'; text: string; url: string } | { kind: 'search' | 'youtube'; text: string };
  const webItems = $derived.by<WebItem[]>(() => {
    const text = query.trim();
    if (!text) return [];
    const url = asUrl(text);
    if (url) return [{ kind: 'url', text, url }];
    return [
      { kind: 'search', text },
      { kind: 'youtube', text },
    ];
  });
  const webIndex = $derived(bookmarkHits.length + historyHits.length);
  const all = $derived<PickedItem[]>([
    ...bookmarkHits,
    ...historyHits,
    ...webItems.map((_, k) => ({ web: k }) as PickedItem),
  ]);

  async function openWeb(item: WebItem | undefined) {
    if (!item) return;
    if (item.kind === 'url') await chrome.tabs.create({ url: item.url });
    else if (item.kind === 'youtube')
      await chrome.tabs.create({ url: `https://www.youtube.com/results?search_query=${encodeURIComponent(item.text)}` });
    else await chrome.search.query({ text: item.text, disposition: 'NEW_TAB' });
    onpick({ handled: true }, true);
  }

  $effect(() => {
    void query;
    active = 0;
  });

  function open(hit: PickedItem | undefined, newTab: boolean) {
    if (!hit) return;
    const web = (hit as { web?: number }).web;
    if (web !== undefined) void openWeb(webItems[web]);
    else onpick(hit, newTab);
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
    placeholder={historyAllowed ? `${t.search.placeholder}…` : `${t.palette.placeholderNoHistory}…`}
    aria-label={historyAllowed ? t.search.placeholder : t.palette.placeholderNoHistory}
    aria-controls="palette-results"
    autocomplete="off"
    spellcheck="false"
  />
  <kbd>Esc</kbd>
</div>

<div id="palette-results" class="results" bind:this={list} role="listbox">
    {#if bookmarkHits.length}
      <div class="section" role="presentation">{browsing ? t.palette.recentlyAdded : t.palette.bookmarks}</div>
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
            <span class="icon"><Favicon url={hit.url} size={18} /></span>
          {:else}
            <span class="icon folder"><Folder size={18} /></span>
          {/if}
          <span class="text">
            <span class="title">
              {#each highlight(hit.title, query) as part, k (k)}{#if part.match}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}
            </span>
            <span class="sub">{hit.url ? hostname(hit.url) : t.bookmarks.folder}{hit.path ? ` · ${hit.path}` : ''}</span>
          </span>
          {#if i === active}<span class="enter"><CornerDownLeft size={16} /></span>{/if}
        </div>
      {/each}
    {/if}

    {#if historyHits.length}
      <div class="section" role="presentation">{browsing ? t.palette.recentlyVisited : t.palette.history}</div>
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
          <span class="icon"><Favicon url={hit.url} size={18} /></span>
          <span class="text">
            <span class="title">
              {#each highlight(hit.title, query) as part, k (k)}{#if part.match}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}
            </span>
            <span class="sub">{hostname(hit.url)}</span>
          </span>
          <span class="meta" title={t.palette.visits(hit.visitCount)}>
            <History size={13} />
            {relativeTime(hit.lastVisitTime)}
          </span>
          {#if i === active}<span class="enter"><CornerDownLeft size={16} /></span>{/if}
        </div>
      {/each}
    {/if}

    {#if webItems.length}
      {#if webIndex === 0}<div class="nothing">{t.palette.nothing}</div>{/if}
      <div class="section" role="presentation">{t.palette.web}</div>
      {#each webItems as item, k (item.kind)}
        {@const i = webIndex + k}
        <div
          role="option"
          tabindex="-1"
          aria-selected={i === active}
          class="row"
          class:active={i === active}
          onmousemove={() => (active = i)}
          onclick={() => void openWeb(item)}
          onkeydown={() => undefined}
        >
          {#if item.kind === 'url'}
            <span class="icon web"><Globe size={18} /></span>
          {:else if item.kind === 'search'}
            <span class="icon"><Favicon url="https://www.google.com" size={18} /></span>
          {:else}
            <span class="icon"><Favicon url="https://www.youtube.com" size={18} /></span>
          {/if}
          <span class="text">
            <span class="title">{item.kind === 'url' ? item.text : t.palette.quoted(item.text)}</span>
            <span class="sub"
              >{item.kind === 'url'
                ? t.palette.openAddress
                : item.kind === 'search'
                  ? t.palette.searchWeb
                  : t.palette.searchYouTube}</span
            >
          </span>
          {#if i === active}<span class="enter"><CornerDownLeft size={16} /></span>{/if}
        </div>
      {/each}
    {/if}

    {#if historyAllowed === false && !browsing}
      <button class="allow" onclick={allowHistory}>
        <History size={16} />
        <span>{t.searchSettings.history}</span>
        <span class="allow-cta">{t.recentlyClosed.allow}</span>
      </button>
    {/if}
  </div>

<footer>
  <span><kbd>↑</kbd><kbd>↓</kbd> {t.palette.select}</span>
  <span><kbd>Enter</kbd> {t.palette.open}</span>
  <span><kbd>⌘</kbd><kbd>Enter</kbd> {t.palette.newTab}</span>
  <button class="shortcut" onclick={changeShortcut} title={t.palette.changeShortcut}>
    {shortcut ? t.palette.shortcut(shortcut) : t.palette.setShortcut}
  </button>
</footer>

<style>
  .field {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 0 20px;
    height: calc(60px * var(--s) + 4px);
    color: var(--accent);
    border-bottom: 1px solid var(--card-border);
  }
  .field kbd {
    color: var(--text-muted);
  }
  input {
    flex: 1;
    height: 100%;
    border: 0;
    background: none;
    color: var(--text);
    font: inherit;
    font-size: 1.2rem;
    font-weight: 300;
    outline: none;
  }
  input::placeholder {
    color: var(--text-muted);
  }
  .results {
    padding: 2px 8px 8px;
    max-height: min(56vh, 480px);
    overflow: auto;
  }
  .section {
    padding: 10px 12px 4px;
    font-size: var(--fs-2xs);
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .row {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 7px 12px 7px 10px;
    border-radius: var(--tile-radius);
    cursor: pointer;
    outline: none;
    transition: background 0.1s;
  }
  .row.active {
    background: rgb(var(--accent-rgb) / 0.14);
  }
  .row.active::before {
    content: '';
    position: absolute;
    left: 0;
    top: 10px;
    bottom: 10px;
    width: 3px;
    border-radius: 3px;
    background: var(--accent);
  }
  .icon {
    width: 32px;
    height: 32px;
    flex: none;
    display: grid;
    place-items: center;
    border-radius: 9px;
    background: var(--surface-strong);
    box-shadow: inset 0 0 0 1px var(--card-border);
  }
  .folder {
    color: var(--accent);
    background: rgb(var(--accent-rgb) / 0.14);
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
    font-size: var(--fs-xs);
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
    font-size: var(--fs-xs);
    color: var(--text-muted);
    white-space: nowrap;
  }
  .enter {
    display: grid;
    color: var(--text-muted);
  }
  .nothing {
    padding: 14px 12px 2px;
    font-size: 0.85rem;
    color: var(--text-muted);
  }
  .web {
    color: var(--accent);
    background: rgb(var(--accent-rgb) / 0.14);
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
    padding: 9px 20px;
    font-size: var(--fs-xs);
    color: var(--text-muted);
    background: var(--surface);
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
    font-size: var(--fs-xs);
    text-align: center;
  }
</style>
