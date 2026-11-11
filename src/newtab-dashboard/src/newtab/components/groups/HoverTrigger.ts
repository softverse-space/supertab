import { getPreview } from '$lib/previews';
import { settings, ui } from '$lib/state.svelte';

const DELAY_MS = 600;

/**
 * Svelte action: after the pointer rests on a tile, shows the large preview (A5).
 * Only when a preview exists.
 */
export function hoverPreview(node: HTMLElement, params: { url: string; title: string }) {
  let current = params;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const enter = () => {
    clearTimeout(timer);
    if (!settings.value.previews.enabled) return;
    timer = setTimeout(async () => {
      if (!(await getPreview(current.url))) return;
      if (!node.matches(':hover')) return;
      ui.hover = { url: current.url, title: current.title, rect: node.getBoundingClientRect() };
    }, DELAY_MS);
  };
  const leave = () => {
    clearTimeout(timer);
    if (ui.hover?.url === current.url) ui.hover = null;
  };

  node.addEventListener('mouseenter', enter);
  node.addEventListener('mouseleave', leave);
  node.addEventListener('mousedown', leave);
  return {
    update(next: { url: string; title: string }) {
      current = next;
    },
    destroy() {
      leave();
      node.removeEventListener('mouseenter', enter);
      node.removeEventListener('mouseleave', leave);
      node.removeEventListener('mousedown', leave);
    },
  };
}
