import { describe, expect, it } from 'vitest';
import { collectIds, findFolderByPath, type BookmarkNode } from './bookmarks';

const tree = [
  {
    id: '0',
    title: '',
    children: [
      {
        id: '1',
        title: 'Bar',
        parentId: '0',
        children: [
          { id: '10', title: 'Work', parentId: '1', children: [{ id: '11', title: 'Jira', parentId: '10', url: 'https://jira' }] },
          { id: '12', title: 'Work', parentId: '1', url: 'https://work' },
        ],
      },
    ],
  },
] as unknown as BookmarkNode[];

describe('findFolderByPath', () => {
  it('finds a folder and skips links with the same title', () => {
    expect(findFolderByPath(tree, ['Bar', 'Work'])?.id).toBe('10');
    expect(findFolderByPath(tree, ['Bar', 'Missing'])).toBeUndefined();
  });
});

describe('collectIds', () => {
  it('collects all descendants', () => {
    expect([...collectIds(tree[0]!)]).toEqual(['0', '1', '10', '11', '12']);
  });
});
