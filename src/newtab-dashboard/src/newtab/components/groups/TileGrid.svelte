<script lang="ts">
  import { isFolder, type BookmarkNode } from '$lib/bookmarks';
  import BookmarkTile from './BookmarkTile.svelte';
  import FolderTile from './FolderTile.svelte';

  let { nodes }: { nodes: BookmarkNode[] } = $props();
</script>

<div class="tiles">
  {#each nodes as node (node.id)}
    {#if isFolder(node)}
      <FolderTile {node} />
    {:else if node.url}
      <BookmarkTile {node} />
    {/if}
  {:else}
    <p class="muted">Priečinok je prázdny.</p>
  {/each}
</div>

<style>
  .tiles {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(130px, 100%), 1fr));
    gap: 8px;
  }
  .muted {
    color: var(--text-muted);
    margin: 0;
    font-size: 0.85rem;
  }
</style>
