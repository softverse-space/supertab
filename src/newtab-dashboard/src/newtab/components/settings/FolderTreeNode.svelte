<script lang="ts">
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
      aria-label={expanded ? 'Zbaliť' : 'Rozbaliť'}
      aria-expanded={expanded}
      disabled={folders.length === 0}
      onclick={() => (expanded = !expanded)}>{folders.length ? (expanded ? '▾' : '▸') : ''}</button
    >
    <span class="name">📁 {node.title}</span>
    <button class="btn small" disabled={pinned} onclick={() => void pinFolder(node.id)}>
      {pinned ? 'Pripnuté ✓' : 'Pripnúť'}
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
  .name {
    flex: 1;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
