<script lang="ts">
  import Plus from '@lucide/svelte/icons/plus';
  import { canDrop, handleDrop } from '$lib/actions';
  import { isFolder, type BookmarkNode } from '$lib/bookmarks';
  import { ui } from '$lib/state.svelte';
  import BookmarkTile from './BookmarkTile.svelte';
  import FolderTile from './FolderTile.svelte';

  let { nodes, parentId }: { nodes: BookmarkNode[]; parentId: string } = $props();
  let over = $state(false);

  function ondragover(e: DragEvent) {
    if (!canDrop(e)) return;
    e.preventDefault();
    over = true;
  }

  function ondrop(e: DragEvent) {
    e.preventDefault();
    over = false;
    void handleDrop(e, parentId);
  }
</script>

<div class="tiles" class:over {ondragover} ondragleave={() => (over = false)} {ondrop} role="list">
  {#each nodes as node (node.id)}
    {#if isFolder(node)}
      <FolderTile {node} />
    {:else if node.url}
      <BookmarkTile {node} />
    {/if}
  {/each}
  <button class="add" title="Pridať odkaz" onclick={() => (ui.bookmarkDialog = { mode: 'add', parentId })}>
    <Plus size={22} />
    <span class="sr">Pridať odkaz</span>
  </button>
</div>

<style>
  .tiles {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(150px, 100%), 1fr));
    gap: 14px;
    border-radius: var(--tile-radius);
    transition: background 0.15s;
  }
  .tiles.over {
    background: rgb(138 180 248 / 0.12);
    outline: 2px dashed var(--accent);
    outline-offset: 2px;
  }
  .add {
    min-height: 96px;
    border-radius: var(--tile-radius);
    border: 1px dashed var(--card-border-hover);
    background: none;
    color: var(--text-muted);
    font-size: 1.6rem;
    cursor: pointer;
  }
  .add:hover {
    background: var(--hover);
    color: var(--text);
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
</style>
