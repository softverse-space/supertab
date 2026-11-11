<script lang="ts">
  import { t } from '$lib/i18n';
  import { isPinned, pinFolder } from '$lib/actions';
  import { getAncestors, getChildren, type BookmarkNode } from '$lib/bookmarks';
  import { bookmarks, settings, ui } from '$lib/state.svelte';
  import Dialog from '../ui/Dialog.svelte';
  import TileGrid from './TileGrid.svelte';
  import Grid3x3 from '@lucide/svelte/icons/grid-3x3';
  import LayoutGrid from '@lucide/svelte/icons/layout-grid';
  import List from '@lucide/svelte/icons/list';
  import Layers from '@lucide/svelte/icons/layers';
  import { openFolderAsTabGroup } from '$lib/actions';
  import type { GroupView } from '$lib/settings';

  let view = $state<GroupView>('cards');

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
    <nav class="crumbs" aria-label={t.bookmarks.folderPath}>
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
      {pinned ? t.folderPicker.pinned : t.bookmarks.pinAsGroup}
    </button>
    <button class="btn" onclick={() => ui.folderModal && (ui.bookmarkDialog = { mode: 'add', parentId: ui.folderModal })}>
      + {t.bookmarks.addLink}
    </button>
    <button class="btn" onclick={() => ui.folderModal && (ui.bookmarkDialog = { mode: 'addFolder', parentId: ui.folderModal })}>
      + {t.bookmarks.newFolder}
    </button>
      <button
      class="btn"
      onclick={() => ui.folderModal && current && void openFolderAsTabGroup(ui.folderModal, current.title)}
      ><Layers size={15} /> {t.bookmarks.openAsTabGroup}</button
    >
    <div class="views" role="radiogroup" aria-label={t.views.label}>
      {#each [{ id: 'cards', label: t.views.cards, Icon: LayoutGrid }, { id: 'icons', label: t.views.icons, Icon: Grid3x3 }, { id: 'list', label: t.views.list, Icon: List }] as v (v.id)}
        <button
          role="radio"
          aria-checked={view === v.id}
          class:active={view === v.id}
          title={v.label}
          aria-label={v.label}
          onclick={() => (view = v.id as GroupView)}><v.Icon size={16} /></button
        >
      {/each}
    </div>
  </div>
  {#if ui.folderModal}<TileGrid nodes={children} parentId={ui.folderModal} {view} />{/if}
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
  .views {
    margin-left: auto;
    display: flex;
    gap: 2px;
    padding: 3px;
    border-radius: 999px;
    background: var(--surface-strong);
  }
  .views button {
    width: 32px;
    height: 28px;
    display: grid;
    place-items: center;
    border: 0;
    border-radius: 999px;
    background: none;
    color: var(--text-muted);
    cursor: pointer;
  }
  .views button.active {
    background: var(--panel-solid);
    color: var(--text);
    box-shadow: 0 1px 3px rgb(0 0 0 / 0.15);
  }
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
  }
</style>
