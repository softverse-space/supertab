<script lang="ts">
  import Move from '@lucide/svelte/icons/move';
  import X from '@lucide/svelte/icons/x';
  import { GridStack, type GridItemHTMLElement, type GridStackNode } from 'gridstack';
  import 'gridstack/dist/gridstack.min.css';
  import { onMount, tick } from 'svelte';
  import { removeItem } from '$lib/actions';
  import { t } from '$lib/i18n';
  import { GRID_COLUMNS, GRID_ROW, WIDGET_DEFAULTS, type DashboardItem } from '$lib/settings';
  import { settings, ui } from '$lib/state.svelte';
  import BookmarkGroup from './groups/BookmarkGroup.svelte';
  import { WIDGET_COMPONENTS } from './widgets/registry';

  let gridEl: HTMLDivElement | undefined = $state();
  let grid = $state<GridStack | undefined>();
  /** The grid fades in once, after all panels have their final position. */
  let ready = $state(false);

  onMount(() => {
    if (!gridEl) return;
    const g = GridStack.init(
      {
        column: GRID_COLUMNS,
        cellHeight: Math.round(GRID_ROW * settings.value.appearance.scale),
        margin: 5,
        mode: 'top',
        // Animation only in edit mode. On open, panels must not slide into place.
        animate: false,
        staticGrid: true,
        resizable: { handles: 'e,se,s,sw,w' },
        columnOpts: { breakpoints: [{ w: 760, c: 1 }], layout: 'list', columnMax: GRID_COLUMNS },
      },
      gridEl,
    );
    if (!g) return;
    g.on('change', (_event, nodes) => saveLayout(g, nodes));
    grid = g;
    // Svelte renders the items after `grid` is set. Show the grid in the next frame.
    void tick().then(() => requestAnimationFrame(() => (ready = true)));
    return () => g.destroy(false);
  });

  // Row height follows the interface scale (ADR-0017).
  $effect(() => {
    const height = Math.round(GRID_ROW * settings.value.appearance.scale);
    if (grid && grid.getCellHeight() !== height) grid.cellHeight(height);
  });

  $effect(() => {
    grid?.setStatic(!ui.editMode);
    grid?.setAnimation(ui.editMode);
  });

  function saveLayout(g: GridStack, nodes: GridStackNode[]) {
    // In the one-column mobile layout gridstack rewrites positions. Do not store them.
    if (g.getColumn() !== GRID_COLUMNS) return;
    settings.update((s) => {
      for (const n of nodes) {
        const item = s.items.find((i) => i.id === n.id);
        if (item && n.x !== undefined && n.y !== undefined && n.w !== undefined && n.h !== undefined) {
          item.grid = { x: n.x, y: n.y, w: n.w, h: n.h };
        }
      }
    });
  }

  /** gridstack reads the initial position from gs-* attributes. */
  function gsAttrs(item: DashboardItem): Record<string, string | number> {
    const { x, y, w, h } = item.grid;
    const minH = item.kind === 'widget' ? (WIDGET_DEFAULTS[item.widget].minH ?? 2) : 2;
    return { 'gs-id': item.id, 'gs-x': x, 'gs-y': y, 'gs-w': w, 'gs-h': h, 'gs-min-w': 2, 'gs-min-h': minH };
  }

  function itemName(item: DashboardItem): string {
    return item.kind === 'group' ? (item.folderPath.at(-1) ?? '') : t.widgets[item.widget];
  }

  function gridElement(id: string): GridItemHTMLElement | null {
    return gridEl?.querySelector<GridItemHTMLElement>(`.grid-stack-item[gs-id="${CSS.escape(id)}"]`) ?? null;
  }

  /** The nearest panel directly above (dir -1) or below (dir 1) that shares a column with the node. */
  function verticalNeighbor(n: GridStackNode, dir: -1 | 1): GridStackNode | undefined {
    const [x, w, y, h] = [n.x ?? 0, n.w ?? 1, n.y ?? 0, n.h ?? 1];
    const candidates = (grid?.engine.nodes ?? []).filter(
      (o) =>
        o !== n &&
        (o.x ?? 0) < x + w &&
        (o.x ?? 0) + (o.w ?? 1) > x &&
        (dir < 0 ? (o.y ?? 0) + (o.h ?? 1) <= y : (o.y ?? 0) >= y + h),
    );
    candidates.sort((a, b) => dir * ((a.y ?? 0) - (b.y ?? 0)));
    return candidates[0];
  }

  /**
   * Moves or resizes a panel without dragging (WCAG 2.5.7, ADR-0029). Up and down swap the panel
   * with its neighbor: in mode 'top' a panel cannot stay below empty space (ADR-0007).
   * The gridstack 'change' event saves the result.
   */
  function arrange(item: DashboardItem, move: { dx?: number; dy?: -1 | 1; dw?: number; dh?: number }) {
    const el = gridElement(item.id);
    const n = el?.gridstackNode;
    if (!grid || !el || !n) return;
    const { dx = 0, dy, dw = 0, dh = 0 } = move;
    if (dy) {
      const other = verticalNeighbor(n, dy);
      if (!other?.el) return;
      // Down: the neighbor takes this place and pushes the panel below itself. Up: the reverse.
      if (dy > 0) grid.update(other.el, { y: n.y });
      else grid.update(el, { y: other.y });
      return;
    }
    const minH = item.kind === 'widget' ? (WIDGET_DEFAULTS[item.widget].minH ?? 2) : 2;
    const w = Math.min(GRID_COLUMNS, Math.max(2, (n.w ?? 2) + dw));
    const h = Math.max(minH, (n.h ?? 2) + dh);
    const x = Math.min(GRID_COLUMNS - w, Math.max(0, (n.x ?? 0) + dx));
    grid.update(el, { x, w, h });
  }

  function arrangeMenu(event: MouseEvent, item: DashboardItem) {
    ui.openMenu(event, [
      { label: t.dashboard.moveUp, run: () => arrange(item, { dy: -1 }) },
      { label: t.dashboard.moveDown, run: () => arrange(item, { dy: 1 }) },
      { label: t.dashboard.moveLeft, run: () => arrange(item, { dx: -1 }) },
      { label: t.dashboard.moveRight, run: () => arrange(item, { dx: 1 }) },
      { label: t.dashboard.wider, run: () => arrange(item, { dw: 1 }) },
      { label: t.dashboard.narrower, run: () => arrange(item, { dw: -1 }) },
      { label: t.dashboard.taller, run: () => arrange(item, { dh: 1 }) },
      { label: t.dashboard.shorter, run: () => arrange(item, { dh: -1 }) },
    ]);
  }

  /** Arrow keys move the focused panel. Shift + arrow keys change its size. */
  function onArrangeKey(event: KeyboardEvent, item: DashboardItem) {
    const keys: Record<string, Parameters<typeof arrange>[1]> = event.shiftKey
      ? { ArrowLeft: { dw: -1 }, ArrowRight: { dw: 1 }, ArrowUp: { dh: -1 }, ArrowDown: { dh: 1 } }
      : { ArrowLeft: { dx: -1 }, ArrowRight: { dx: 1 }, ArrowUp: { dy: -1 }, ArrowDown: { dy: 1 } };
    const move = keys[event.key];
    if (!move) return;
    event.preventDefault();
    arrange(item, move);
  }

  /** Registers a Svelte-rendered element as a gridstack widget. */
  function gridItem(node: HTMLElement) {
    grid?.makeWidget(node);
    return {
      destroy() {
        grid?.removeWidget(node, false, false);
      },
    };
  }
</script>

{#if settings.value.items.length === 0}
  <div class="glass empty">
    <p>{t.dashboard.empty}</p>
    <button class="btn" onclick={() => (ui.settingsOpen = true)}>{t.dashboard.pinFolder}</button>
  </div>
{/if}

{#if ui.editMode}
  <div class="glass edit-bar">
    <span>{t.dashboard.editHint}</span>
    <span id="arrange-keys" hidden>{t.dashboard.arrangeKeys}</span>
    <button class="btn primary" onclick={() => (ui.editMode = false)}>{t.common.done}</button>
  </div>
{/if}

<div bind:this={gridEl} class="grid-stack" class:editing={ui.editMode} class:ready>
  {#if grid}
    {#each settings.value.items as item (item.id)}
      <div
        class="grid-stack-item"
        {...gsAttrs(item)}
        use:gridItem
      >
        <div class="grid-stack-item-content">
          {#if item.kind === 'group'}
            <BookmarkGroup {item} />
          {:else}
            {@const Widget = WIDGET_COMPONENTS[item.widget]}
            {#if Widget}<Widget />{/if}
          {/if}
          {#if ui.editMode}
            <!-- A focusable group: arrow keys move the panel (ADR-0029). -->
            <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
            <div
              class="edit-overlay"
              role="group"
              tabindex="0"
              aria-label={t.dashboard.arrange(itemName(item))}
              aria-describedby="arrange-keys"
              onkeydown={(e) => e.target === e.currentTarget && onArrangeKey(e, item)}
            >
              <button
                class="arrange"
                title={t.dashboard.arrange(itemName(item))}
                aria-label={t.dashboard.arrange(itemName(item))}
                onmousedown={(e) => e.stopPropagation()}
                onclick={(e) => arrangeMenu(e, item)}><Move size={16} /></button
              >
              <button
                class="remove"
                title={item.kind === 'group' ? t.dashboard.unpinGroup : t.dashboard.removeWidget}
                aria-label={item.kind === 'group' ? t.dashboard.unpinGroup : t.dashboard.removeWidget}
                onmousedown={(e) => e.stopPropagation()}
                onclick={() => removeItem(item.id)}><X size={16} strokeWidth={2.5} /></button
              >
            </div>
          {/if}
        </div>
      </div>
    {/each}
  {/if}
</div>

<style>
  .grid-stack {
    margin: 0 -5px;
    opacity: 0;
  }
  .grid-stack.ready {
    opacity: 1;
    transition: opacity 0.18s ease-out;
  }
  .grid-stack :global(.grid-stack-item-content) {
    overflow: visible;
  }
  .edit-overlay {
    position: absolute;
    inset: 0;
    border-radius: var(--radius);
    outline: 2px dashed rgb(var(--accent-rgb) / 0.7);
    background: rgb(var(--accent-rgb) / 0.06);
    cursor: move;
  }
  .edit-overlay:focus-visible {
    outline: 3px solid var(--accent);
    outline-offset: 2px;
  }
  .arrange {
    display: grid;
    place-items: center;
    position: absolute;
    top: -10px;
    left: -10px;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 0;
    background: var(--accent);
    color: var(--accent-contrast);
    box-shadow: var(--card-shadow);
    cursor: pointer;
  }
  .remove {
    display: grid;
    place-items: center;
    position: absolute;
    top: -10px;
    right: -10px;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 0;
    background: var(--danger);
    color: var(--on-danger);
    box-shadow: var(--card-shadow);
    cursor: pointer;
  }
  .editing :global(.ui-resizable-handle) {
    z-index: 5;
  }
  .empty {
    padding: 24px;
    text-align: center;
    margin-bottom: 12px;
  }
  .edit-bar {
    position: sticky;
    top: 8px;
    z-index: 50;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 8px 8px 18px;
    margin-bottom: 8px;
    background: var(--panel-solid);
  }
</style>
