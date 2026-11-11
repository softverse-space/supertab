<script lang="ts">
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
    <span aria-hidden="true">+</span>
    <span class="sr">Pridať odkaz</span>
  </button>
</div>

<style>
  .tiles {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(130px, 100%), 1fr));
    gap: 8px;
    min-height: 100%;
    border-radius: 12px;
    transition: background 0.15s;
  }
  .tiles.over {
    background: rgb(138 180 248 / 0.12);
    outline: 2px dashed var(--accent);
    outline-offset: 2px;
  }
  .add {
    aspect-ratio: 16 / 10;
    margin: 4px;
    border-radius: 10px;
    border: 1px dashed var(--glass-border);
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
