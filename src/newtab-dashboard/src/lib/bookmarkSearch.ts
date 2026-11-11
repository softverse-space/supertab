/** Search in all bookmarks for the command palette (B2). Pure module: no Chrome API. */
import type { BookmarkNode } from './bookmarks';

export interface SearchEntry {
  id: string;
  title: string;
  url?: string;
  /** Folder path, e.g. "Panel záložiek › SOFTEC". */
  path: string;
}

export interface SearchHit extends SearchEntry {
  score: number;
}

/** Lower case without diacritics. Keeps the string length, so match positions stay valid. */
export function fold(text: string): string {
  return [...text].map((c) => c.normalize('NFD')[0] ?? c).join('').toLowerCase();
}

export function flattenTree(tree: BookmarkNode[]): SearchEntry[] {
  const out: SearchEntry[] = [];
  const walk = (nodes: BookmarkNode[], path: string[]) => {
    for (const n of nodes) {
      const isRoot = n.parentId === undefined;
      if (!isRoot) out.push({ id: n.id, title: n.title, url: n.url, path: path.join(' › ') });
      if (n.children) walk(n.children, isRoot ? path : [...path, n.title]);
    }
  };
  walk(tree, []);
  return out;
}

/** Every word must match the title, URL or path. Title matches score highest. */
export function searchEntries(entries: SearchEntry[], query: string, limit = 50): SearchHit[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const hits: SearchHit[] = [];
  for (const e of entries) {
    const title = fold(e.title);
    const url = fold(e.url ?? '');
    const path = fold(e.path);
    let score = 0;
    let ok = true;
    for (const w of words) {
      const esc = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`(^|[^a-z0-9])${esc}([^a-z0-9]|$)`).test(title)) score += 14; // whole word
      else if (title.startsWith(w)) score += 12;
      else if (new RegExp(`(^|[^a-z0-9])${esc}`).test(title)) score += 8; // start of a word
      else if (title.includes(w)) score += 5;
      else if (url.includes(w)) score += 3;
      else if (path.includes(w)) score += 1;
      else {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    if (!e.url) score += 1; // Folders slightly up: they group many links.
    hits.push({ ...e, score });
  }
  return hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, 'sk')).slice(0, limit);
}

/** Splits text into parts for highlighting the first match of each word. */
export function highlight(text: string, query: string): { text: string; match: boolean }[] {
  const folded = fold(text);
  const ranges: [number, number][] = [];
  for (const w of fold(query).split(/\s+/).filter(Boolean)) {
    const i = folded.indexOf(w);
    if (i >= 0) ranges.push([i, i + w.length]);
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const parts: { text: string; match: boolean }[] = [];
  let pos = 0;
  for (const [start, end] of ranges) {
    if (start < pos) continue;
    if (start > pos) parts.push({ text: text.slice(pos, start), match: false });
    parts.push({ text: text.slice(start, end), match: true });
    pos = end;
  }
  if (pos < text.length) parts.push({ text: text.slice(pos), match: false });
  return parts;
}
