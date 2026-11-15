/** User actions that change settings or bookmarks. */
import { t } from './i18n';
import {
  collectIds,
  createBookmark,
  findFolderByPath,
  getChildren,
  getFolderPath,
  getNode,
  getTree,
  isFolder,
  moveBookmark,
  removeBookmark,
  removeFolderTree,
  type BookmarkNode,
} from './bookmarks';
import { loadBackgroundImage, saveBackgroundImage } from './background';
import { backupFileName, buildBackup, dataUrlToBlob, parseBackup } from './backup';
import { isSyncEnabled, readValue, writeValue } from './storage';
import { hueFor } from './url';
import {
  bottomRow,
  defaultSettings,
  itemsForHeader,
  newId,
  WIDGET_DEFAULTS,
  type GroupItem,
  type HeaderLayout,
  type Settings,
  type WidgetType,
} from './settings';
import { folderIdOf, groupFolders, settings, toasts, ui } from './state.svelte';

export async function pinFolder(folderId: string): Promise<void> {
  if (isPinned(folderId)) return;
  const folderPath = await getFolderPath(folderId);
  const id = newId();
  await groupFolders.set({ ...groupFolders.ids, [id]: folderId });
  settings.update((s) => {
    s.items.push({ id, kind: 'group', folderId, folderPath, grid: { x: 0, y: bottomRow(s.items), w: 7, h: 4 } });
  });
  toasts.push(t.actions.folderPinned(folderPath.at(-1) ?? ''));
}

export function isPinned(folderId: string): boolean {
  return settings.value.items.some((i) => i.kind === 'group' && folderIdOf(i) === folderId);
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

/** Changes the header layout. The 'widgets' layout adds the clock and search widgets, the others remove them. */
export function setHeaderLayout(layout: HeaderLayout): void {
  settings.update((s) => {
    s.header.layout = layout;
    s.items = itemsForHeader(s.items, layout);
  });
}

const TAB_GROUP_COLORS = ['blue', 'cyan', 'green', 'yellow', 'orange', 'red', 'pink', 'purple', 'grey'] as const;

/** Opens the links of a folder as a Chrome tab group named after the folder (B3). */
export async function openFolderAsTabGroup(folderId: string, title: string): Promise<void> {
  const links = (await getChildren(folderId)).filter((n) => !isFolder(n) && n.url);
  if (!links.length) {
    toasts.push(t.actions.folderEmpty);
    return;
  }
  const tabs = [];
  for (const link of links) tabs.push(await chrome.tabs.create({ url: link.url, active: false }));
  const tabIds = tabs.flatMap((t) => (t.id === undefined ? [] : [t.id])) as [number, ...number[]];
  const groupId = await chrome.tabs.group({ tabIds });
  const color = TAB_GROUP_COLORS[hueFor(title) % TAB_GROUP_COLORS.length];
  await chrome.tabGroups.update(groupId, { title, color, collapsed: false });
  if (tabs[0]?.id !== undefined) await chrome.tabs.update(tabs[0].id, { active: true });
}

export async function openAllInFolder(folderId: string): Promise<void> {
  const links = (await getChildren(folderId)).filter((n) => !isFolder(n) && n.url);
  for (const link of links) await chrome.tabs.create({ url: link.url, active: false });
}

// ---- Bookmark management (F2) -------------------------------------------------


export const BOOKMARK_MIME = 'application/x-newtab-bookmark-id';

export async function deleteBookmark(node: BookmarkNode): Promise<void> {
  const { parentId, index, title, url } = node;
  await removeBookmark(node.id);
  toasts.push(t.actions.linkDeleted(title), {
    label: t.common.undo,
    run: () => void createBookmark({ parentId, index, title, url }),
  });
}

export async function deleteFolder(node: BookmarkNode, itemCount: number): Promise<void> {
  const ok = await ui.ask(
    t.actions.deleteFolderConfirm(node.title, itemCount),
    t.common.delete,
  );
  if (!ok) return;
  await removeFolderTree(node.id);
  toasts.push(t.actions.folderDeleted(node.title));
}

/** Moves a bookmark before the target node, or to the end of a folder when index is undefined. */
export async function moveBookmarkTo(id: string, parentId: string, index?: number): Promise<void> {
  try {
    await moveBookmark(id, index === undefined ? { parentId } : { parentId, index });
  } catch {
    toasts.push(t.actions.cannotMove);
  }
}

/** Handles a drop of a dashboard tile or of a link dragged from another page. */
export async function handleDrop(event: DragEvent, parentId: string, index?: number): Promise<void> {
  const dt = event.dataTransfer;
  if (!dt) return;
  const id = dt.getData(BOOKMARK_MIME);
  if (id) {
    if (id !== parentId) await moveBookmarkTo(id, parentId, index);
    return;
  }
  const url = dt.getData('text/uri-list').split('\n').find((l) => l && !l.startsWith('#')) ?? dt.getData('text/plain');
  if (/^https?:\/\//i.test(url.trim())) {
    const title = dt.getData('text/html').match(/>([^<]+)</)?.[1]?.trim() || url.trim();
    await createBookmark({ parentId, index, title, url: url.trim() });
  }
}

export function canDrop(event: DragEvent): boolean {
  const types = event.dataTransfer?.types ?? [];
  return types.includes(BOOKMARK_MIME) || types.includes('text/uri-list');
}

/** Removes groups whose folder was deleted. Called from chrome.bookmarks.onRemoved. */
export function handleNodeRemoved(node: BookmarkNode): void {
  const ids = collectIds(node);
  const removed = settings.value.items.filter((i) => i.kind === 'group' && ids.has(folderIdOf(i)));
  if (!removed.length) return;
  settings.update((s) => {
    s.items = s.items.filter((i) => !removed.includes(i));
  });
  toasts.push(t.actions.groupRemoved(node.title));
}

/** Keeps folderPath of pinned groups current after a rename or move. */
export async function refreshGroupPaths(): Promise<void> {
  const groups = settings.value.items.filter((i): i is GroupItem => i.kind === 'group');
  const paths = await Promise.all(groups.map((g) => getFolderPath(folderIdOf(g))));
  const changed = groups.filter((g, i) => g.id in groupFolders.ids && paths[i]!.length > 0 && !samePath(paths[i]!, g.folderPath));
  if (!changed.length) return;
  settings.update((s) => {
    for (const item of s.items) {
      const idx = groups.findIndex((g) => g.id === item.id);
      if (item.kind === 'group' && idx >= 0 && changed.includes(groups[idx]!)) item.folderPath = paths[idx]!;
    }
  });
}

const samePath = (a: string[], b: string[]) => a.length === b.length && a.every((t, i) => t === b[i]);

/**
 * Finds the folder of each group on this device (ADR-0009).
 * Order: the known local id, the stored id when its path matches, a folder with the stored path.
 */
export async function resolveGroupFolders(): Promise<void> {
  const groups = settings.value.items.filter((i): i is GroupItem => i.kind === 'group');
  const [tree, sync] = await Promise.all([getTree(), isSyncEnabled()]);
  const next: Record<string, string> = {};
  for (const g of groups) {
    const known = groupFolders.ids[g.id];
    if (known && (await getNode(known))) {
      next[g.id] = known;
      continue;
    }
    const node = await getNode(g.folderId);
    if (node && !node.url && samePath(await getFolderPath(node.id), g.folderPath)) {
      next[g.id] = node.id;
      continue;
    }
    const found = findFolderByPath(tree, g.folderPath);
    if (found) next[g.id] = found.id;
    // Without sync the stored id is from this device, so it is safe even when the path is old.
    else if (!sync && node && !node.url) next[g.id] = node.id;
  }
  await groupFolders.set(next);
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** Saves the dashboard setup to a JSON file in the Downloads folder (ADR-0024). */
export async function exportBackup(): Promise<void> {
  await settings.flush();
  const current = JSON.parse(JSON.stringify(settings.value)) as Settings;
  const image = current.background.kind === 'image' ? await loadBackgroundImage() : undefined;
  const backup = buildBackup({
    settings: current,
    todos: await readValue('todos'),
    appVersion: chrome.runtime.getManifest().version,
    backgroundImage: image ? await blobToDataUrl(image) : undefined,
  });
  const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = backupFileName();
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  toasts.push(t.backup.exported);
}

/**
 * Replaces the dashboard setup with the content of a backup file (ADR-0024).
 * Groups find their folders on this device by folder path. Groups without a folder stay and show "missing".
 */
export async function importBackup(file: File): Promise<void> {
  const parsed = parseBackup(await file.text());
  if (!(await ui.ask(t.backup.confirm, t.backup.import))) return;

  const next = parsed.settings;
  if (next.background.kind === 'image') {
    const blob = parsed.backgroundImage ? dataUrlToBlob(parsed.backgroundImage) : undefined;
    if (blob) await saveBackgroundImage(blob);
    else if (!(await loadBackgroundImage())) next.background = defaultSettings().background;
  }

  const tree = await getTree();
  const folderIds: Record<string, string> = {};
  let missing = 0;
  for (const item of next.items) {
    if (item.kind !== 'group') continue;
    const node = await getNode(item.folderId);
    const id =
      node && !node.url && samePath(await getFolderPath(node.id), item.folderPath)
        ? node.id
        : findFolderByPath(tree, item.folderPath)?.id;
    if (id) {
      item.folderId = id;
      folderIds[item.id] = id;
    } else {
      // An id from another device can point to a different folder here. resolveGroupFolders finds it later by path.
      item.folderId = '';
      missing++;
    }
  }

  await groupFolders.set(folderIds);
  settings.update((s) => Object.assign(s, next));
  await settings.flush();
  await writeValue('todos', parsed.todos);
  toasts.push(missing ? t.backup.importedMissing(missing) : t.backup.imported);
}
