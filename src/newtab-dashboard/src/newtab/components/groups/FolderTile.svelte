<script lang="ts">
  import { deleteFolder, isPinned, openAllInFolder, pinFolder } from '$lib/actions';
  import { getChildren, isFolder, type BookmarkNode } from '$lib/bookmarks';
  import { faviconUrl } from '$lib/favicon';
  import { bookmarks, ui } from '$lib/state.svelte';
  import { onTileDragStart, tileDropHandlers } from './dnd';

  let { node }: { node: BookmarkNode } = $props();
  let children = $state<BookmarkNode[]>([]);
  let over = $state(false);

  $effect(() => {
    void bookmarks.version;
    getChildren(node.id).then((c) => (children = c), () => (children = []));
  });

  const icons = $derived(children.filter((c) => !isFolder(c) && c.url).slice(0, 4));

  // Dropping on a folder tile moves the item into the folder.
  const drop = tileDropHandlers(
    () => ({ parentId: node.id }),
    (v) => (over = v),
  );

  function menu(event: MouseEvent) {
    ui.openMenu(event, [
      { label: 'Otvoriť', run: () => (ui.folderModal = node.id) },
      ...(isPinned(node.id) ? [] : [{ label: 'Pripnúť ako skupinu', run: () => void pinFolder(node.id) }]),
      { label: 'Otvoriť všetky odkazy', run: () => void openAllInFolder(node.id) },
      { label: 'Premenovať', run: () => (ui.bookmarkDialog = { mode: 'edit', node }) },
      { label: 'Vymazať priečinok', danger: true, run: () => void deleteFolder(node, children.length) },
    ]);
  }
</script>

<div class="wrap" class:over role="listitem" {...drop}>
  <button
    class="tile"
    draggable="true"
    ondragstart={(e) => onTileDragStart(e, node)}
    onclick={() => (ui.folderModal = node.id)}
    oncontextmenu={menu}
    title={node.title}
  >
    <div class="stack">
      {#each icons as child (child.id)}
        <img src={faviconUrl(child.url ?? '', 32)} alt="" />
      {:else}
        <span class="empty">📁</span>
      {/each}
    </div>
    <span class="label">
      <span class="folder-icon" aria-hidden="true">📁</span>
      <span class="title">{node.title}</span>
      <span class="count">{children.length}</span>
    </span>
  </button>
</div>

<style>
  .wrap {
    min-width: 0;
    border-radius: 12px;
  }
  .wrap.over .stack {
    border-color: var(--accent);
    background: rgb(138 180 248 / 0.18);
  }
  .tile {
    width: 100%;
    display: grid;
    gap: 6px;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    border-radius: 12px;
    padding: 4px;
    cursor: pointer;
    min-width: 0;
  }
  .tile:hover,
  .tile:focus-visible {
    background: var(--hover);
    outline: none;
  }
  .stack {
    aspect-ratio: 16 / 10;
    border-radius: 10px;
    border: 1px solid var(--glass-border);
    background: rgb(255 255 255 / 0.06);
    display: grid;
    grid-template-columns: repeat(2, 28px);
    place-content: center;
    gap: 8px;
  }
  .stack img {
    width: 28px;
    height: 28px;
  }
  .empty {
    grid-column: span 2;
    font-size: 1.6rem;
    text-align: center;
  }
  .label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.8rem;
    min-width: 0;
  }
  .folder-icon {
    font-size: 0.75rem;
  }
  .title {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .count {
    margin-left: auto;
    color: var(--text-muted);
  }
</style>
