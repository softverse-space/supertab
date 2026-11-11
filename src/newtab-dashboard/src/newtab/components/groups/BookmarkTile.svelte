<script lang="ts">
  import { deleteBookmark } from '$lib/actions';
  import { deletePreview } from '$lib/previews';
  import type { BookmarkNode } from '$lib/bookmarks';
  import { faviconUrl } from '$lib/favicon';
  import { previews, settings, ui } from '$lib/state.svelte';
  import { hostname } from '$lib/url';
  import { onTileDragStart, tileDropHandlers } from './dnd';
  import Thumb from './Thumb.svelte';

  let { node }: { node: BookmarkNode } = $props();
  const url = $derived(node.url ?? '');
  let over = $state(false);

  // Dropping on a link places the dragged item before it.
  const drop = tileDropHandlers(
    () => ({ parentId: node.parentId ?? '', index: node.index }),
    (v) => (over = v),
  );

  function menu(event: MouseEvent) {
    ui.openMenu(event, [
      { label: 'Otvoriť na novej karte', run: () => void chrome.tabs.create({ url, active: true }) },
      { label: 'Upraviť', run: () => (ui.bookmarkDialog = { mode: 'edit', node }) },
      { label: 'Kopírovať URL', run: () => void navigator.clipboard.writeText(url) },
      ...(settings.value.previews.enabled
        ? [{ label: 'Obnoviť náhľad pri ďalšej návšteve', run: () => void deletePreview(url).then(() => previews.version++) }]
        : []),
      { label: 'Vymazať', danger: true, run: () => void deleteBookmark(node) },
    ]);
  }
</script>

<div class="wrap" class:over role="listitem" {...drop}>
  <a
    class="tile"
    href={url}
    title="{node.title}&#10;{url}"
    draggable="true"
    ondragstart={(e) => onTileDragStart(e, node)}
    oncontextmenu={menu}
  >
    <Thumb {url} />
    <span class="label">
      <img src={faviconUrl(url, 16)} alt="" width="14" height="14" />
      <span class="title">{node.title || hostname(url)}</span>
    </span>
  </a>
  <button class="more" aria-label="Možnosti pre {node.title}" onclick={menu}>⋯</button>
</div>

<style>
  .wrap {
    position: relative;
    min-width: 0;
    border-radius: 12px;
  }
  .wrap.over {
    box-shadow: -3px 0 0 var(--accent);
  }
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
  .more {
    position: absolute;
    top: 8px;
    right: 8px;
    width: 26px;
    height: 26px;
    border-radius: 8px;
    border: 0;
    background: rgb(0 0 0 / 0.55);
    color: #fff;
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.12s;
  }
  .wrap:hover .more,
  .more:focus-visible {
    opacity: 1;
  }
</style>
