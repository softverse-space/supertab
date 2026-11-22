<script lang="ts">
  import { t } from '$lib/i18n';
  import Favicon from '../ui/Favicon.svelte';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Folder from '@lucide/svelte/icons/folder';
  import FolderOpen from '@lucide/svelte/icons/folder-open';
  import { deleteFolder, isPinned, openAllInFolder, openFolderAsTabGroup, pinFolder } from '$lib/actions';
  import { getChildren, isFolder, type BookmarkNode } from '$lib/bookmarks';
  import type { GroupView } from '$lib/settings';
  import { bookmarks, ui } from '$lib/state.svelte';
  import { onTileDragEnd, onTileDragStart, tileDropHandlers } from './dnd';

  let { node, view = 'cards' }: { node: BookmarkNode; view?: GroupView } = $props();
  let children = $state<BookmarkNode[]>([]);

  $effect(() => {
    void bookmarks.version;
    getChildren(node.id).then((c) => (children = c), () => (children = []));
  });

  const icons = $derived(children.filter((c) => !isFolder(c) && c.url).slice(0, 4));
  const hint = $derived(ui.dropHint?.id === node.id ? ui.dropHint.pos : null);

  const drop = tileDropHandlers(
    () => node,
    () => view,
  );

  function menu(event: MouseEvent) {
    ui.openMenu(event, [
      { label: t.bookmarks.open, run: () => (ui.folderModal = node.id) },
      ...(isPinned(node.id) ? [] : [{ label: t.bookmarks.pinAsGroup, run: () => void pinFolder(node.id) }]),
      { label: t.bookmarks.openAsTabGroup, run: () => void openFolderAsTabGroup(node.id, node.title) },
      { label: t.bookmarks.openAll, run: () => void openAllInFolder(node.id) },
      { label: t.bookmarks.rename, run: () => (ui.bookmarkDialog = { mode: 'edit', node }) },
      { label: t.bookmarks.deleteFolder, danger: true, run: () => void deleteFolder(node, children.length) },
    ]);
  }
</script>

<div class="wrap view-{view}" data-hint={hint} role="listitem" {...drop}>
  <button
    class="tile"
    draggable="true"
    ondragstart={(e) => onTileDragStart(e, node)}
    ondragend={onTileDragEnd}
    onclick={() => (ui.folderModal = node.id)}
    oncontextmenu={menu}
    title={node.title}
  >
    {#if view === 'cards'}
      <div class="stack">
        {#each icons as child (child.id)}
          <Favicon url={child.url ?? ''} size={30} />
        {:else}
          <span class="empty"><FolderOpen size={30} strokeWidth={1.5} /></span>
        {/each}
      </div>
      <span class="label">
        <span class="folder-icon" aria-hidden="true"><Folder size={16} /></span>
        <span class="title">{node.title}</span>
        <span class="count">{children.length}</span>
      </span>
    {:else if view === 'icons'}
      <span class="app-icon folder"><Folder size={22} strokeWidth={1.75} /></span>
      <span class="title">{node.title}</span>
    {:else}
      <span class="folder-icon" aria-hidden="true"><Folder size={16} /></span>
      <span class="title">{node.title}</span>
      <span class="count">{children.length}</span>
      <ChevronRight size={16} class="chevron" />
    {/if}
  </button>
</div>

<style>
  .wrap {
    position: relative;
    min-width: 0;
  }
  .tile {
    width: 100%;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    padding: 0;
    cursor: pointer;
    min-width: 0;
  }
  /* A clear keyboard focus ring. The hover background alone is too weak to see. */
  .tile:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
  .title {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .folder-icon {
    display: grid;
    color: var(--accent);
  }
  .count {
    margin-left: auto;
    color: var(--text-muted);
    font-weight: 400;
    font-variant-numeric: tabular-nums;
  }
  .wrap[data-hint='into'] .tile {
    box-shadow: 0 0 0 2px var(--accent);
    background: rgb(var(--accent-rgb) / 0.14);
  }

  /* --- Cards ------------------------------------------------------------- */
  .view-cards .tile {
    display: flex;
    flex-direction: column;
    border-radius: var(--tile-radius);
    overflow: hidden;
    background: var(--card-bg);
    /* No own blur: the panel behind the card is already blurred. A blur per card costs GPU time. */
    border: 1px solid var(--card-border);
    box-shadow: var(--card-shadow);
    transition:
      transform 0.15s ease,
      box-shadow 0.15s ease;
  }
  .view-cards .tile:hover,
  .view-cards .tile:focus-visible {
    transform: translateY(-2px);
    box-shadow:
      var(--card-shadow),
      0 0 0 1px var(--card-border-hover);
  }
  .stack {
    aspect-ratio: 16 / 10;
    background: var(--surface);
    display: grid;
    grid-template-columns: repeat(2, 30px);
    place-content: center;
    gap: 10px;
  }
  .empty {
    grid-column: span 2;
    display: grid;
    place-items: center;
    color: var(--text-muted);
  }
  .label {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: calc(7px * var(--s)) 10px;
    font-size: 0.84rem;
    font-weight: 500;
    min-width: 0;
    background: var(--card-label-bg);
    border-top: 1px solid var(--card-border);
  }

  /* --- Icons ------------------------------------------------------------- */
  .view-icons .tile {
    display: grid;
    justify-items: center;
    gap: calc(4px * var(--s));
    padding: calc(4px * var(--s)) 4px calc(4px * var(--s));
    border-radius: 12px;
    font-size: var(--fs-xs);
    font-weight: 500;
    text-align: center;
    transition: background 0.15s;
  }
  .view-icons .tile:hover,
  .view-icons .tile:focus-visible {
    background: var(--hover);
  }
  .view-icons .title {
    max-width: 100%;
  }
  .app-icon {
    width: calc(44px * var(--s));
    height: calc(44px * var(--s));
    border-radius: 16px;
    display: grid;
    place-items: center;
    color: var(--accent);
    background: rgb(var(--accent-rgb) / 0.14);
    box-shadow:
      inset 0 0 0 1px var(--card-border),
      var(--card-shadow);
  }

  /* --- List -------------------------------------------------------------- */
  .view-list .tile {
    display: flex;
    align-items: center;
    gap: 10px;
    height: calc(34px * var(--s));
    padding: 0 10px;
    border-radius: 10px;
    font-size: 0.875rem;
    font-weight: 500;
    transition: background 0.15s;
  }
  .view-list .tile:hover,
  .view-list .tile:focus-visible {
    background: var(--hover);
  }
  .view-list :global(.chevron) {
    color: var(--text-muted);
  }

  /* --- Drop indicator (before/after) ------------------------------------- */
  .wrap[data-hint='before']::after,
  .wrap[data-hint='after']::after {
    content: '';
    position: absolute;
    background: var(--accent);
    border-radius: 2px;
    pointer-events: none;
  }
  .wrap:not(.view-list)[data-hint='before']::after,
  .wrap:not(.view-list)[data-hint='after']::after {
    top: 6px;
    bottom: 6px;
    width: 3px;
  }
  .wrap:not(.view-list)[data-hint='before']::after {
    left: -7px;
  }
  .wrap:not(.view-list)[data-hint='after']::after {
    right: -7px;
  }
  .view-list[data-hint='before']::after,
  .view-list[data-hint='after']::after {
    left: 6px;
    right: 6px;
    height: 3px;
  }
  .view-list[data-hint='before']::after {
    top: -2px;
  }
  .view-list[data-hint='after']::after {
    bottom: -2px;
  }
</style>
