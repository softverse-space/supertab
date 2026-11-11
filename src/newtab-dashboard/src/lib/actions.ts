/** User actions that change settings or bookmarks. */
import { getChildren, getFolderPath, isFolder } from './bookmarks';
import { bottomRow, newId, WIDGET_DEFAULTS, type WidgetType } from './settings';
import { settings, toasts } from './state.svelte';

export async function pinFolder(folderId: string): Promise<void> {
  if (isPinned(folderId)) return;
  const folderPath = await getFolderPath(folderId);
  settings.update((s) => {
    s.items.push({ id: newId(), kind: 'group', folderId, folderPath, grid: { x: 0, y: bottomRow(s.items), w: 6, h: 3 } });
  });
  toasts.push(`Priečinok „${folderPath.at(-1) ?? ''}“ je pripnutý.`);
}

export function isPinned(folderId: string): boolean {
  return settings.value.items.some((i) => i.kind === 'group' && i.folderId === folderId);
}

export function removeItem(id: string): void {
  settings.update((s) => {
    s.items = s.items.filter((i) => i.id !== id);
  });
}

export function addWidget(widget: WidgetType): void {
  const d = WIDGET_DEFAULTS[widget];
  settings.update((s) => {
    s.items.push({ id: newId(), kind: 'widget', widget, grid: { x: 0, y: bottomRow(s.items), w: d.w, h: d.h } });
  });
}

export async function openAllInFolder(folderId: string): Promise<void> {
  const links = (await getChildren(folderId)).filter((n) => !isFolder(n) && n.url);
  for (const link of links) await chrome.tabs.create({ url: link.url, active: false });
}
