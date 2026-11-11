import { describe, expect, it } from 'vitest';
import { flattenTree, fold, highlight, searchEntries } from './bookmarkSearch';
import type { BookmarkNode } from './bookmarks';

const tree = [
  {
    id: '0',
    title: '',
    children: [
      {
        id: '1',
        parentId: '0',
        title: 'Panel záložiek',
        children: [
          {
            id: '10',
            parentId: '1',
            title: 'SOFTEC',
            children: [
              { id: '11', parentId: '10', title: 'Portál KING - Domov', url: 'https://king.softec.sk' },
              { id: '12', parentId: '10', title: 'Azure DevOps', url: 'https://dev.azure.com/softec' },
            ],
          },
          { id: '13', parentId: '1', title: 'Kingston docs', url: 'https://kingston.com' },
        ],
      },
    ],
  },
] as unknown as BookmarkNode[];

describe('bookmark search', () => {
  const entries = flattenTree(tree);
  it('flattens with folder paths', () => {
    expect(entries.find((e) => e.id === '11')?.path).toBe('Panel záložiek › SOFTEC');
  });
  it('ignores diacritics and needs every word', () => {
    expect(searchEntries(entries, 'portal').map((h) => h.id)).toEqual(['11']);
    expect(searchEntries(entries, 'king softec').map((h) => h.id)).toEqual(['11']);
    expect(searchEntries(entries, 'azure').map((h) => h.id)).toEqual(['12']);
  });
  it('ranks title matches above URL matches', () => {
    expect(searchEntries(entries, 'king')[0]?.id).toBe('11');
    expect(searchEntries(entries, 'softec')[0]?.id).toBe('10');
  });
  it('highlights matches', () => {
    expect(fold('Portál')).toBe('portal');
    expect(highlight('Portál KING', 'king')).toEqual([
      { text: 'Portál ', match: false },
      { text: 'KING', match: true },
    ]);
  });
});
