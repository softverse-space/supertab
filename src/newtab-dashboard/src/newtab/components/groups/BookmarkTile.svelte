<script lang="ts">
  import type { BookmarkNode } from '$lib/bookmarks';
  import { faviconUrl } from '$lib/favicon';
  import { hostname } from '$lib/url';
  import Thumb from './Thumb.svelte';

  let { node }: { node: BookmarkNode } = $props();
  const url = $derived(node.url ?? '');
</script>

<a class="tile" href={url} title="{node.title}&#10;{url}">
  <Thumb {url} />
  <span class="label">
    <img src={faviconUrl(url, 16)} alt="" width="14" height="14" />
    <span class="title">{node.title || hostname(url)}</span>
  </span>
</a>

<style>
  .tile {
    display: grid;
    gap: 6px;
    color: inherit;
    text-decoration: none;
    border-radius: 12px;
    padding: 4px;
    min-width: 0;
  }
  .tile:hover,
  .tile:focus-visible {
    background: var(--hover);
    outline: none;
  }
  .label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.8rem;
    min-width: 0;
  }
  .title {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
