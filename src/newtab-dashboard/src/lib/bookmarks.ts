/**
 * Thin wrapper over chrome.bookmarks. Bookmarks are the single source of truth (ADR 0003).
 * The extension never keeps its own copy of bookmark data.
 */
export type BookmarkNode = chrome.bookmarks.BookmarkTreeNode;

export function isFolder(node: BookmarkNode): boolean {
  return node.url === undefined;
}

export async function getFolderTree(): Promise<BookmarkNode[]> {
  return chrome.bookmarks.getTree();
}

export async function getChildren(folderId: string): Promise<BookmarkNode[]> {
  return chrome.bookmarks.getChildren(folderId);
}
