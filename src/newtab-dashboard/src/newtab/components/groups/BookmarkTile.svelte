<script lang="ts">
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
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
    class="card"
    href={url}
    title="{node.title}&#10;{url}"
    draggable="true"
    ondragstart={(e) => onTileDragStart(e, node)}
    oncontextmenu={menu}
  >
    <Thumb {url} />
    <span class="label">
      <img src={faviconUrl(url, 32)} alt="" width="18" height="18" />
      <span class="title">{node.title || hostname(url)}</span>
    </span>
  </a>
  <button class="more" aria-label="Možnosti pre {node.title}" onclick={menu}><Ellipsis size={16} /></button>
</div>

<style>
  .wrap {
    position: relative;
    min-width: 0;
    border-radius: var(--tile-radius);
  }
  .wrap.over {
    box-shadow: -4px 0 0 var(--accent);
  }
  .card {
    display: flex;
    flex-direction: column;
    width: 100%;
    color: inherit;
    text-decoration: none;
    border-radius: var(--tile-radius);
    overflow: hidden;
    background: var(--card-bg);
    backdrop-filter: blur(10px);
    border: 1px solid var(--card-border);
    box-shadow: var(--card-shadow);
    transition:
      transform 0.15s ease,
      box-shadow 0.15s ease;
  }
  .card:hover,
  .card:focus-visible {
    transform: translateY(-2px);
    box-shadow:
      var(--card-shadow),
      0 0 0 1px var(--card-border-hover);
    outline: none;
  }
  .label {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 11px;
    font-size: 0.84rem;
    font-weight: 500;
    min-width: 0;
    background: var(--card-label-bg);
    border-top: 1px solid var(--card-border);
  }
  .title {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .more {
    display: grid;
    place-items: center;
    position: absolute;
    top: 8px;
    right: 8px;
    width: 26px;
    height: 26px;
    border-radius: 8px;
    border: 0;
    background: rgb(0 0 0 / 0.5);
    backdrop-filter: blur(8px);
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
