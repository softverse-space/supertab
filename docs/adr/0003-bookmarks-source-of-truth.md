# ADR-0003: Chrome bookmarks as the only data source

- **Status:** Accepted
- **Date:** 2026-11-11

## Context
Dashboard groups show bookmarks. The user also wants to manage bookmarks from the dashboard.

## Decision
The extension does not store a copy of the bookmarks. It reads and writes them through `chrome.bookmarks`. The extension stores only the pinned folders (`folderId`, `folderPath`) and their position on the grid. It tracks changes outside the dashboard through the `chrome.bookmarks.on*` events.

## Considered options
- Own link database: independent of Chrome, but duplicate data and no Chrome bookmark sync.

## Consequences
- Bookmarks sync through the Chrome account with no extra work.
- Bookmark IDs are different on each device. For settings sync, `folderPath` is the fallback key.
- A restored bookmark ("Undo") gets a new ID. For this reason, previews are stored by URL.
