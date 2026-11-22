<script lang="ts">
  import { t } from '$lib/i18n';
  import Favicon from '../ui/Favicon.svelte';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import { deleteBookmark } from '$lib/actions';
  import type { BookmarkNode } from '$lib/bookmarks';
  import { deletePreview } from '$lib/previews';
  import type { GroupView } from '$lib/settings';
  import { previews, settings, ui } from '$lib/state.svelte';
  import { displayTitle } from '$lib/titles';
  import { hostname } from '$lib/url';
  import { onTileDragEnd, onTileDragStart, tileDropHandlers } from './dnd';
  import { hoverPreview } from './HoverTrigger';
  import Thumb from './Thumb.svelte';

  let { node, view = 'cards' }: { node: BookmarkNode; view?: GroupView } = $props();
  const url = $derived(node.url ?? '');
  const title = $derived(displayTitle(node.title, url) || hostname(url));
  const hint = $derived(ui.dropHint?.id === node.id ? ui.dropHint.pos : null);

  const drop = tileDropHandlers(
    () => node,
    () => view,
  );

  function menu(event: MouseEvent) {
    ui.hover = null;
    ui.openMenu(event, [
      { label: t.bookmarks.openNewTab, run: () => void chrome.tabs.create({ url, active: true }) },
      { label: t.bookmarks.edit, run: () => (ui.bookmarkDialog = { mode: 'edit', node }) },
      { label: t.bookmarks.copyUrl, run: () => void navigator.clipboard.writeText(url) },
      ...(settings.value.previews.enabled
        ? [{ label: t.bookmarks.refreshPreview, run: () => void deletePreview(url).then(() => previews.bump(url)) }]
        : []),
      { label: t.common.delete, danger: true, run: () => void deleteBookmark(node) },
    ]);
  }
</script>

<div class="wrap view-{view}" data-hint={hint} role="listitem" {...drop}>
  <a
    class="tile"
    href={url}
    title="{node.title}&#10;{url}"
    draggable="true"
    ondragstart={(e) => onTileDragStart(e, node)}
    ondragend={onTileDragEnd}
    oncontextmenu={menu}
    use:hoverPreview={{ url, title: node.title }}
  >
    {#if view === 'cards'}
      <Thumb {url} />
      <span class="label">
        <Favicon {url} size={18} />
        <span class="title">{title}</span>
      </span>
    {:else if view === 'icons'}
      <span class="app-icon"><Favicon {url} size={24} /></span>
      <span class="title">{title}</span>
    {:else}
      <Favicon {url} size={16} />
      <span class="title">{title}</span>
      <span class="host">{hostname(url)}</span>
    {/if}
  </a>
  <button class="more" aria-label={t.bookmarks.options(node.title)} onclick={menu}><Ellipsis size={16} /></button>
</div>

<style>
  .wrap {
    position: relative;
    min-width: 0;
  }
  .tile {
    color: inherit;
    text-decoration: none;
    min-width: 0;
  }
  /* A clear keyboard focus ring. The hover background alone is too weak to see. */
  .tile:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
  .title {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* --- Cards ------------------------------------------------------------- */
  .view-cards .tile {
    display: flex;
    flex-direction: column;
    border-radius: var(--tile-radius);
    overflow: hidden;
    background: var(--card-bg);
    /* No own blur: the panel behind the card is already blurred. A blur per card costs GPU time. */
    border: 1px solid var(--card-border);
    box-shadow: var(--card-shadow);
    transition:
      transform 0.15s ease,
      box-shadow 0.15s ease;
  }
  .view-cards .tile:hover,
  .view-cards .tile:focus-visible {
    transform: translateY(-2px);
    box-shadow:
      var(--card-shadow),
      0 0 0 1px var(--card-border-hover);
  }
  .label {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: calc(7px * var(--s)) 10px;
    font-size: 0.84rem;
    font-weight: 500;
    min-width: 0;
    background: var(--card-label-bg);
    border-top: 1px solid var(--card-border);
  }

  /* --- Icons ------------------------------------------------------------- */
  .view-icons .tile {
    display: grid;
    justify-items: center;
    gap: calc(4px * var(--s));
    padding: calc(4px * var(--s)) 4px calc(4px * var(--s));
    border-radius: 12px;
    font-size: var(--fs-xs);
    font-weight: 500;
    transition: background 0.15s;
  }
  .view-icons .tile:hover,
  .view-icons .tile:focus-visible {
    background: var(--hover);
  }
  .view-icons .title {
    max-width: 100%;
  }
  .app-icon {
    width: calc(44px * var(--s));
    height: calc(44px * var(--s));
    border-radius: 16px;
    display: grid;
    place-items: center;
    background: var(--card-label-bg);
    box-shadow:
      inset 0 0 0 1px var(--card-border),
      var(--card-shadow);
  }

  /* --- List -------------------------------------------------------------- */
  .view-list .tile {
    display: flex;
    align-items: center;
    gap: 10px;
    height: calc(34px * var(--s));
    padding: 0 40px 0 10px;
    border-radius: 10px;
    font-size: 0.875rem;
    transition: background 0.15s;
  }
  .view-list .tile:hover,
  .view-list .tile:focus-visible {
    background: var(--hover);
  }
  .host {
    margin-left: auto;
    padding-left: 12px;
    color: var(--text-muted);
    font-size: var(--fs-xs);
    white-space: nowrap;
  }

  /* --- Menu button ------------------------------------------------------- */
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
    background: var(--on-media-bg);
    backdrop-filter: blur(8px);
    color: var(--on-media);
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.12s;
  }
  .view-icons .more {
    top: 4px;
    right: 4px;
  }
  .view-list .more {
    top: 6px;
    right: 6px;
    background: none;
    color: var(--text-muted);
    backdrop-filter: none;
  }
  .wrap:hover .more,
  .more:focus-visible {
    opacity: 1;
  }

  /* --- Drop indicator ---------------------------------------------------- */
  .wrap[data-hint]::after {
    content: '';
    position: absolute;
    background: var(--accent);
    border-radius: 2px;
    box-shadow: 0 0 0 2px rgb(var(--accent-rgb) / 0.25);
    pointer-events: none;
  }
  .wrap[data-hint='before']:not(.view-list)::after,
  .wrap[data-hint='after']:not(.view-list)::after {
    top: 6px;
    bottom: 6px;
    width: 3px;
  }
  .wrap[data-hint='before']:not(.view-list)::after {
    left: -7px;
  }
  .wrap[data-hint='after']:not(.view-list)::after {
    right: -7px;
  }
  .view-list[data-hint='before']::after,
  .view-list[data-hint='after']::after {
    left: 6px;
    right: 6px;
    height: 3px;
  }
  .view-list[data-hint='before']::after {
    top: -2px;
  }
  .view-list[data-hint='after']::after {
    bottom: -2px;
  }
</style>
