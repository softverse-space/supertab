import { BOOKMARK_MIME, canDrop, handleDrop } from '$lib/actions';
import type { BookmarkNode } from '$lib/bookmarks';
import type { GroupView } from '$lib/settings';
import { ui, type DropHint } from '$lib/state.svelte';

/** Drag source for a tile. */
export function onTileDragStart(e: DragEvent, node: BookmarkNode): void {
  ui.hover = null;
  if (!e.dataTransfer) return;
  e.dataTransfer.setData(BOOKMARK_MIME, node.id);
  if (node.url) e.dataTransfer.setData('text/uri-list', node.url);
  e.dataTransfer.effectAllowed = 'copyMove';
}

export function onTileDragEnd(): void {
  ui.dropHint = null;
}

/**
 * Where the pointer is over a tile: before or after it (by the half of the tile),
 * or into a folder (the middle half of a folder tile).
 */
function hintFor(e: DragEvent, el: HTMLElement, node: BookmarkNode, view: GroupView): DropHint['pos'] {
  const r = el.getBoundingClientRect();
  const vertical = view === 'list';
  const t = vertical ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width;
  if (!node.url && t > 0.25 && t < 0.75) return 'into';
  return t < 0.5 ? 'before' : 'after';
}

/** Drop target handlers for a tile. The target position follows the pointer. */
export function tileDropHandlers(getNode: () => BookmarkNode, getView: () => GroupView) {
  return {
    ondragover(e: DragEvent) {
      if (!canDrop(e)) return;
      e.preventDefault();
      e.stopPropagation();
      const node = getNode();
      const pos = hintFor(e, e.currentTarget as HTMLElement, node, getView());
      if (ui.dropHint?.id !== node.id || ui.dropHint.pos !== pos) ui.dropHint = { id: node.id, pos };
    },
    ondrop(e: DragEvent) {
      e.preventDefault();
      e.stopPropagation();
      const node = getNode();
      const pos = ui.dropHint?.id === node.id ? ui.dropHint.pos : 'before';
      ui.dropHint = null;
      if (pos === 'into') void handleDrop(e, node.id);
      else void handleDrop(e, node.parentId ?? '', (node.index ?? 0) + (pos === 'after' ? 1 : 0));
    },
  };
}

/** Drop target for a whole area (empty space of a group or modal): to the end of the folder. */
export function areaDropHandlers(getParentId: () => string, setOver: (v: boolean) => void) {
  return {
    ondragover(e: DragEvent) {
      if (!canDrop(e)) return;
      e.preventDefault();
      setOver(true);
      // Over empty space: no tile hint, the item goes to the end.
      if (ui.dropHint && !(e.target as HTMLElement).closest('[role="listitem"]')) ui.dropHint = null;
    },
    ondragleave(e: DragEvent) {
      if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) setOver(false);
    },
    ondrop(e: DragEvent) {
      e.preventDefault();
      e.stopPropagation();
      setOver(false);
      ui.dropHint = null;
      void handleDrop(e, getParentId());
    },
  };
}
