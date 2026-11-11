import { BOOKMARK_MIME, canDrop, handleDrop } from '$lib/actions';
import type { BookmarkNode } from '$lib/bookmarks';

/** Drag source for a tile. */
export function onTileDragStart(e: DragEvent, node: BookmarkNode): void {
  if (!e.dataTransfer) return;
  e.dataTransfer.setData(BOOKMARK_MIME, node.id);
  if (node.url) e.dataTransfer.setData('text/uri-list', node.url);
  e.dataTransfer.effectAllowed = 'copyMove';
}

/** Drop target handlers for a tile. Returns handlers bound to a state setter for the highlight. */
export function tileDropHandlers(target: () => { parentId: string; index?: number }, setOver: (v: boolean) => void) {
  return {
    ondragover(e: DragEvent) {
      if (!canDrop(e)) return;
      e.preventDefault();
      e.stopPropagation();
      setOver(true);
    },
    ondragleave() {
      setOver(false);
    },
    ondrop(e: DragEvent) {
      e.preventDefault();
      e.stopPropagation();
      setOver(false);
      const t = target();
      void handleDrop(e, t.parentId, t.index);
    },
  };
}
