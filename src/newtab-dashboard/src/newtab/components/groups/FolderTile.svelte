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
    class="card"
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
    border-radius: var(--tile-radius);
  }
  .wrap.over .card {
    box-shadow:
      var(--card-shadow),
      0 0 0 2px var(--accent);
  }
  .card {
    display: flex;
    flex-direction: column;
    width: 100%;
    color: inherit;
    font: inherit;
    text-align: left;
    padding: 0;
    cursor: pointer;
    border-radius: var(--tile-radius);
    overflow: hidden;
    background: rgb(28 30 34 / 0.4);
    backdrop-filter: blur(10px);
    border: 1px solid rgb(255 255 255 / 0.1);
    box-shadow: var(--card-shadow);
    transition:
      transform 0.15s ease,
      box-shadow 0.15s ease;
  }
  .card:hover,
  .card:focus-visible {
    transform: translateY(-2px);
    box-shadow:
      var(--card-shadow),
      0 0 0 1px rgb(255 255 255 / 0.14);
    outline: none;
  }
  .label {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 11px;
    font-size: 0.84rem;
    font-weight: 500;
    min-width: 0;
    background: rgb(255 255 255 / 0.09);
    border-top: 1px solid rgb(255 255 255 / 0.07);
  }
  .title {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .stack {
    aspect-ratio: 16 / 10;
    background: rgb(255 255 255 / 0.05);
    display: grid;
    grid-template-columns: repeat(2, 30px);
    place-content: center;
    gap: 10px;
  }
  .stack img {
    width: 30px;
    height: 30px;
  }
  .empty {
    grid-column: span 2;
    font-size: 1.8rem;
    text-align: center;
    opacity: 0.7;
  }
  .folder-icon {
    font-size: 0.85rem;
  }
  .count {
    margin-left: auto;
    color: var(--text-muted);
    font-weight: 400;
  }
</style>
