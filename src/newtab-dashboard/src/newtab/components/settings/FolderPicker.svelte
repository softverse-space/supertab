<script lang="ts">
  import { t } from '$lib/i18n';
  import { getTree, type BookmarkNode } from '$lib/bookmarks';
  import { bookmarks } from '$lib/state.svelte';
  import FolderTreeNode from './FolderTreeNode.svelte';

  let roots = $state<BookmarkNode[]>([]);

  $effect(() => {
    void bookmarks.version;
    getTree().then((tree) => (roots = tree[0]?.children ?? []));
  });
</script>

<p class="hint">{t.folderPicker.hint}</p>
<ul class="tree">
  {#each roots as node (node.id)}
    <FolderTreeNode {node} />
  {/each}
</ul>

<style>
  .tree {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .hint {
    color: var(--text-muted);
    font-size: 0.85rem;
    margin-top: 0;
  }
</style>
