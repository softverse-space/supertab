/**
 * Wrapper over chrome.bookmarks. Bookmarks are the single source of truth (ADR-0003).
 * The extension never keeps its own copy of bookmark data.
 */
export type BookmarkNode = chrome.bookmarks.BookmarkTreeNode;

export function isFolder(node: BookmarkNode): boolean {
  return node.url === undefined;
}

export async function getTree(): Promise<BookmarkNode[]> {
  return chrome.bookmarks.getTree();
}

export async function getNode(id: string): Promise<BookmarkNode | undefined> {
  try {
    const [node] = await chrome.bookmarks.get(id);
    return node;
  } catch {
    return undefined;
  }
}

export async function getChildren(folderId: string): Promise<BookmarkNode[]> {
  return chrome.bookmarks.getChildren(folderId);
}

/** Folder titles from the top-level folder (e.g. "Bookmarks bar") down to the folder. */
export async function getFolderPath(folderId: string): Promise<string[]> {
  const path: string[] = [];
  let node = await getNode(folderId);
  while (node && node.parentId !== undefined) {
    path.unshift(node.title);
    node = await getNode(node.parentId);
  }
  return path;
}

/** Breadcrumb nodes from the top-level folder down to the folder. */
export async function getAncestors(folderId: string): Promise<BookmarkNode[]> {
  const nodes: BookmarkNode[] = [];
  let node = await getNode(folderId);
  while (node && node.parentId !== undefined) {
    nodes.unshift(node);
    node = await getNode(node.parentId);
  }
  return nodes;
}

/** Finds a folder by its title path. Used when the folder id differs on another device. */
export function findFolderByPath(tree: BookmarkNode[], path: string[]): BookmarkNode | undefined {
  let level = tree[0]?.children ?? [];
  let found: BookmarkNode | undefined;
  for (const title of path) {
    found = level.find((n) => isFolder(n) && n.title === title);
    if (!found) return undefined;
    level = found.children ?? [];
  }
  return found;
}

/** Collects ids of a node and all its descendants. */
export function collectIds(node: BookmarkNode, into = new Set<string>()): Set<string> {
  into.add(node.id);
  node.children?.forEach((c) => collectIds(c, into));
  return into;
}

export function countItems(node: BookmarkNode): number {
  return node.children?.length ?? 0;
}

export const createBookmark = (details: chrome.bookmarks.CreateDetails) => chrome.bookmarks.create(details);
export const updateBookmark = (id: string, changes: { title?: string; url?: string }) => chrome.bookmarks.update(id, changes);
export const moveBookmark = (id: string, destination: { parentId?: string; index?: number }) => chrome.bookmarks.move(id, destination);
export const removeBookmark = (id: string) => chrome.bookmarks.remove(id);
export const removeFolderTree = (id: string) => chrome.bookmarks.removeTree(id);

/** Subscribes to every bookmark change. Returns an unsubscribe function. */
export function onBookmarksChanged(cb: () => void): () => void {
  const events = [
    chrome.bookmarks.onCreated,
    chrome.bookmarks.onChanged,
    chrome.bookmarks.onMoved,
    chrome.bookmarks.onRemoved,
    chrome.bookmarks.onChildrenReordered,
    chrome.bookmarks.onImportEnded,
  ] as const;
  const listener = () => cb();
  events.forEach((e) => e.addListener(listener));
  return () => events.forEach((e) => e.removeListener(listener));
}
