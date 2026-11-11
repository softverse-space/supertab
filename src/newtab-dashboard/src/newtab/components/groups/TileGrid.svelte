<script lang="ts">
  import { t } from '$lib/i18n';
  import Plus from '@lucide/svelte/icons/plus';
  import { flip } from 'svelte/animate';
  import { isFolder, type BookmarkNode } from '$lib/bookmarks';
  import type { GroupView } from '$lib/settings';
  import { ui } from '$lib/state.svelte';
  import BookmarkTile from './BookmarkTile.svelte';
  import { areaDropHandlers } from './dnd';
  import FolderTile from './FolderTile.svelte';

  let { nodes, parentId, view = 'cards' }: { nodes: BookmarkNode[]; parentId: string; view?: GroupView } = $props();
  let over = $state(false);

  const area = areaDropHandlers(
    () => parentId,
    (v) => (over = v),
  );
  const visible = $derived(nodes.filter((n) => isFolder(n) || n.url));
</script>

<div class="tiles view-{view}" class:over role="list" {...area}>
  {#each visible as node (node.id)}
    <!-- Other tiles slide to their new place after a move (FLIP). -->
    <div class="slot" animate:flip={{ duration: 220 }}>
      {#if isFolder(node)}
        <FolderTile {node} {view} />
      {:else}
        <BookmarkTile {node} {view} />
      {/if}
    </div>
  {/each}
  <button class="add" title={t.bookmarks.addLink} onclick={() => (ui.bookmarkDialog = { mode: 'add', parentId })}>
    <Plus size={view === 'list' ? 16 : 22} />
    {#if view === 'list'}<span>{t.bookmarks.addLink}</span>{:else}<span class="sr">{t.bookmarks.addLink}</span>{/if}
  </button>
</div>

<style>
  .tiles {
    display: grid;
    border-radius: var(--tile-radius);
    transition: background 0.15s;
  }
  .view-cards {
    grid-template-columns: repeat(auto-fill, minmax(min(calc(140px * var(--s)), 100%), 1fr));
    gap: calc(12px * var(--s));
  }
  .view-icons {
    grid-template-columns: repeat(auto-fill, minmax(calc(80px * var(--s)), 1fr));
    gap: 4px 6px;
  }
  .view-list {
    grid-template-columns: 1fr;
    gap: 2px;
  }
  .slot {
    min-width: 0;
  }
  .tiles.over {
    background: rgb(var(--accent-rgb) / 0.08);
  }
  .add {
    display: grid;
    place-items: center;
    border: 1px dashed var(--card-border-hover);
    background: none;
    color: var(--text-muted);
    cursor: pointer;
    transition:
      background 0.15s,
      color 0.15s;
  }
  .view-cards .add {
    min-height: calc(84px * var(--s));
    border-radius: var(--tile-radius);
  }
  .view-icons .add {
    width: calc(44px * var(--s));
    height: calc(44px * var(--s));
    margin: 10px auto 0;
    border-radius: 16px;
  }
  .view-list .add {
    display: flex;
    gap: 10px;
    height: calc(34px * var(--s));
    padding: 0 10px;
    border: 0;
    border-radius: 10px;
    font: inherit;
    font-size: 0.875rem;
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
