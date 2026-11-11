<script lang="ts">
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import { openAllInFolder, openFolderAsTabGroup, removeItem } from '$lib/actions';
  import { getChildren, getNode, type BookmarkNode } from '$lib/bookmarks';
  import { findGroupColor, groupColorVars } from '$lib/colors';
  import type { GroupItem, GroupView } from '$lib/settings';
  import { bookmarks, folderIdOf, settings, ui } from '$lib/state.svelte';
  import Panel from '../ui/Panel.svelte';
  import { areaDropHandlers } from './dnd';
  import TileGrid from './TileGrid.svelte';

  let { item }: { item: GroupItem } = $props();

  let folder = $state<BookmarkNode | undefined>();
  let children = $state<BookmarkNode[]>([]);
  let missing = $state(false);
  let over = $state(false);
  const folderId = $derived(folderIdOf(item));
  const view = $derived<GroupView>(item.view ?? 'cards');
  const title = $derived(folder?.title ?? item.folderPath.at(-1) ?? 'Priečinok');
  const colorVars = $derived.by(() => {
    const hs = findGroupColor(item.color);
    return hs ? groupColorVars(hs, ui.theme) : undefined;
  });

  function setColor(color: string | undefined) {
    settings.update((s) => {
      const it = s.items.find((i) => i.id === item.id);
      if (it?.kind === 'group') it.color = color;
    });
  }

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

  // Dropping on the header or on empty space moves the item to the end of the folder.
  const drop = areaDropHandlers(
    () => folderId,
    (v) => (over = v),
  );

  const VIEWS: { id: GroupView; label: string }[] = [
    { id: 'cards', label: 'Karty s náhľadom' },
    { id: 'icons', label: 'Ikony' },
    { id: 'list', label: 'Zoznam' },
  ];

  function setView(v: GroupView) {
    settings.update((s) => {
      const it = s.items.find((i) => i.id === item.id);
      if (it?.kind === 'group') it.view = v;
    });
  }

  function menu(event: MouseEvent) {
    ui.openMenu(event, [
      { label: 'Pridať odkaz', run: () => (ui.bookmarkDialog = { mode: 'add', parentId: folderId }) },
      { label: 'Nový podpriečinok', run: () => (ui.bookmarkDialog = { mode: 'addFolder', parentId: folderId }) },
      {
        label: 'Farba skupiny…',
        run: () => (ui.colorPicker = { x: event.clientX, y: event.clientY, value: item.color, pick: setColor }),
      },
      ...VIEWS.filter((v) => v.id !== view).map((v) => ({ label: `Zobraziť: ${v.label}`, run: () => setView(v.id) })),
      { label: 'Otvoriť ako skupinu kariet', run: () => void openFolderAsTabGroup(folderId, title) },
      { label: 'Otvoriť všetky odkazy', run: () => void openAllInFolder(folderId) },
      { label: 'Upraviť rozloženie', run: () => (ui.editMode = true) },
      { label: 'Odopnúť skupinu', run: () => removeItem(item.id) },
    ]);
  }
</script>

<Panel
  {title}
  subtitle={missing ? undefined : String(children.length)}
  drop={missing ? undefined : drop}
  highlight={over}
  vars={colorVars}
>
  {#snippet actions()}
    <button class="icon-btn" aria-label="Menu skupiny" onclick={menu}><Ellipsis size={18} /></button>
  {/snippet}
  {#if missing}
    <p class="muted">
      Priečinok „{item.folderPath.join(' › ')}“ sa na tomto zariadení nenašiel. Možno ste ho vymazali alebo presunuli.
    </p>
    <button class="btn" onclick={() => removeItem(item.id)}>Odopnúť</button>
  {:else}
    <TileGrid nodes={children} parentId={folderId} {view} />
  {/if}
</Panel>

<style>
  .muted {
    color: var(--text-muted);
  }
</style>
