<script lang="ts">
  import { openAllInFolder, removeItem } from '$lib/actions';
  import { getChildren, getNode, type BookmarkNode } from '$lib/bookmarks';
  import type { GroupItem } from '$lib/settings';
  import { bookmarks, ui } from '$lib/state.svelte';
  import Panel from '../ui/Panel.svelte';
  import TileGrid from './TileGrid.svelte';

  let { item }: { item: GroupItem } = $props();

  let folder = $state<BookmarkNode | undefined>();
  let children = $state<BookmarkNode[]>([]);
  let missing = $state(false);

  $effect(() => {
    void bookmarks.version;
    const id = item.folderId;
    Promise.all([getNode(id), getChildren(id)]).then(
      ([node, nodes]) => {
        folder = node;
        children = nodes;
        missing = !node;
      },
      () => (missing = true),
    );
  });

  function menu(event: MouseEvent) {
    ui.openMenu(event, [
      { label: 'Pridať odkaz', run: () => (ui.bookmarkDialog = { mode: 'add', parentId: item.folderId }) },
      { label: 'Nový podpriečinok', run: () => (ui.bookmarkDialog = { mode: 'addFolder', parentId: item.folderId }) },
      { label: 'Otvoriť všetky odkazy', run: () => void openAllInFolder(item.folderId) },
      { label: 'Upraviť rozloženie', run: () => (ui.editMode = true) },
      { label: 'Odopnúť skupinu', run: () => removeItem(item.id) },
    ]);
  }
</script>

<Panel title={folder?.title ?? item.folderPath.at(-1) ?? 'Priečinok'} subtitle={missing ? undefined : String(children.length)}>
  {#snippet actions()}
    <button class="icon-btn" aria-label="Menu skupiny" onclick={menu}>⋯</button>
  {/snippet}
  {#if missing}
    <p class="muted">Priečinok neexistuje. Možno ste ho vymazali alebo presunuli.</p>
    <button class="btn" onclick={() => removeItem(item.id)}>Odopnúť</button>
  {:else}
    <TileGrid nodes={children} parentId={item.folderId} />
  {/if}
</Panel>

<style>
  .muted {
    color: var(--text-muted);
  }
</style>
