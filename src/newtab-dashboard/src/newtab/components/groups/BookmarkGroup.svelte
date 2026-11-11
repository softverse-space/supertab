<script lang="ts">
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import { openAllInFolder, removeItem } from '$lib/actions';
  import { getChildren, getNode, type BookmarkNode } from '$lib/bookmarks';
  import type { GroupItem } from '$lib/settings';
  import { bookmarks, folderIdOf, ui } from '$lib/state.svelte';
  import Panel from '../ui/Panel.svelte';
  import TileGrid from './TileGrid.svelte';

  let { item }: { item: GroupItem } = $props();

  let folder = $state<BookmarkNode | undefined>();
  let children = $state<BookmarkNode[]>([]);
  let missing = $state(false);
  const folderId = $derived(folderIdOf(item));

  $effect(() => {
    void bookmarks.version;
    const id = folderId;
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
      { label: 'Pridať odkaz', run: () => (ui.bookmarkDialog = { mode: 'add', parentId: folderId }) },
      { label: 'Nový podpriečinok', run: () => (ui.bookmarkDialog = { mode: 'addFolder', parentId: folderId }) },
      { label: 'Otvoriť všetky odkazy', run: () => void openAllInFolder(folderId) },
      { label: 'Upraviť rozloženie', run: () => (ui.editMode = true) },
      { label: 'Odopnúť skupinu', run: () => removeItem(item.id) },
    ]);
  }
</script>

<Panel title={folder?.title ?? item.folderPath.at(-1) ?? 'Priečinok'} subtitle={missing ? undefined : String(children.length)}>
  {#snippet actions()}
    <button class="icon-btn" aria-label="Menu skupiny" onclick={menu}><Ellipsis size={18} /></button>
  {/snippet}
  {#if missing}
    <p class="muted">
      Priečinok „{item.folderPath.join(' › ')}“ sa na tomto zariadení nenašiel. Možno ste ho vymazali alebo
      presunuli.
    </p>
    <button class="btn" onclick={() => removeItem(item.id)}>Odopnúť</button>
  {:else}
    <TileGrid nodes={children} parentId={folderId} />
  {/if}
</Panel>

<style>
  .muted {
    color: var(--text-muted);
  }
</style>
