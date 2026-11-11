<script lang="ts">
  import { isPinned, pinFolder } from '$lib/actions';
  import { getAncestors, getChildren, type BookmarkNode } from '$lib/bookmarks';
  import { bookmarks, settings, ui } from '$lib/state.svelte';
  import Dialog from '../ui/Dialog.svelte';
  import TileGrid from './TileGrid.svelte';

  let ancestors = $state<BookmarkNode[]>([]);
  let children = $state<BookmarkNode[]>([]);

  $effect(() => {
    void bookmarks.version;
    const id = ui.folderModal;
    if (!id) return;
    Promise.all([getAncestors(id), getChildren(id)]).then(
      ([a, c]) => {
        ancestors = a;
        children = c;
      },
      () => (ui.folderModal = null),
    );
  });

  const current = $derived(ancestors.at(-1));
  const pinned = $derived(ui.folderModal !== null && (void settings.value.items, isPinned(ui.folderModal)));
</script>

<Dialog open={ui.folderModal !== null} title={current?.title ?? ''} wide onclose={() => (ui.folderModal = null)}>
  {#snippet header()}
    <nav class="crumbs" aria-label="Cesta k priečinku">
      {#each ancestors as node, i (node.id)}
        {#if i > 0}<span class="sep">›</span>{/if}
        <button class="crumb" class:current={i === ancestors.length - 1} onclick={() => (ui.folderModal = node.id)}>
          {node.title}
        </button>
      {/each}
    </nav>
  {/snippet}
  <div class="toolbar">
    <button class="btn" disabled={pinned} onclick={() => ui.folderModal && void pinFolder(ui.folderModal)}>
      {pinned ? 'Pripnuté ✓' : 'Pripnúť ako skupinu'}
    </button>
    <button class="btn" onclick={() => ui.folderModal && (ui.bookmarkDialog = { mode: 'add', parentId: ui.folderModal })}>
      + Pridať odkaz
    </button>
    <button class="btn" onclick={() => ui.folderModal && (ui.bookmarkDialog = { mode: 'addFolder', parentId: ui.folderModal })}>
      + Nový priečinok
    </button>
  </div>
  {#if ui.folderModal}<TileGrid nodes={children} parentId={ui.folderModal} />{/if}
</Dialog>

<style>
  .crumbs {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px;
    font-size: 1rem;
  }
  .crumb {
    background: none;
    border: 0;
    color: var(--text-muted);
    font: inherit;
    padding: 4px 6px;
    border-radius: 6px;
    cursor: pointer;
  }
  .crumb:hover {
    background: var(--hover);
  }
  .crumb.current {
    color: var(--text);
    font-weight: 600;
  }
  .sep {
    color: var(--text-muted);
  }
  .toolbar {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
  }
</style>
