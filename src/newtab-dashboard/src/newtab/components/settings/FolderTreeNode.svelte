<script lang="ts">
  import { t } from '$lib/i18n';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Folder from '@lucide/svelte/icons/folder';
  import { isPinned, pinFolder } from '$lib/actions';
  import { isFolder, type BookmarkNode } from '$lib/bookmarks';
  import { settings } from '$lib/state.svelte';
  import Self from './FolderTreeNode.svelte';

  let { node, depth = 0 }: { node: BookmarkNode; depth?: number } = $props();
  let expanded = $state(false);

  const folders = $derived((node.children ?? []).filter(isFolder));
  const pinned = $derived((void settings.value.items, isPinned(node.id)));
</script>

<li>
  <div class="row" style:padding-left="{depth * 16}px">
    <button
      class="toggle"
      aria-label={expanded ? t.folderPicker.collapse : t.folderPicker.expand}
      aria-expanded={expanded}
      disabled={folders.length === 0}
      onclick={() => (expanded = !expanded)}
      >{#if folders.length}<ChevronRight size={16} class={expanded ? 'open' : ''} />{/if}</button
    >
    <span class="name"><Folder size={16} /> {node.title}</span>
    <button class="btn small" disabled={pinned} onclick={() => void pinFolder(node.id)}>
      {pinned ? t.folderPicker.pinned : t.folderPicker.pin}
    </button>
  </div>
  {#if expanded}
    <ul>
      {#each folders as child (child.id)}
        <Self node={child} depth={depth + 1} />
      {/each}
    </ul>
  {/if}
</li>

<style>
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 3px 0;
    border-radius: 8px;
  }
  .row:hover {
    background: var(--hover);
  }
  .toggle {
    width: 22px;
    background: none;
    border: 0;
    color: var(--text-muted);
    cursor: pointer;
  }
  .toggle :global(svg) {
    transition: transform 0.15s;
  }
  .toggle :global(svg.open) {
    transform: rotate(90deg);
  }
  .name {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
