# ADR-0013: Global ⌘K shortcut to search bookmarks

- **Status:** Accepted
- **Date:** 2026-11-11

## Context
The ⌘K palette worked only on the dashboard page. The user wants to open it on any page. The default shortcut must stay ⌘K, and the user must be able to change it.

## Decision
- The manifest has an `action` with the popup `src/popup/index.html` and the `_execute_action` command with the shortcut `Command+K` (Mac) and `Ctrl+K` (other systems).
- Chrome opens the popup at the extension icon on every page, also on `chrome://` pages and when the cursor is in the address bar.
- The user changes the shortcut in `chrome://extensions/shortcuts`. The palette shows the current shortcut and a link to change it.
- **On the dashboard:** the popup first sends the `open-palette` message. If the dashboard is the visible tab (the active tab in the active window), it opens the palette in the page and the popup closes immediately. The popup waits for the response max. 250 ms. While it waits, it is invisible, so it does not flash.
- The palette core is one component, `PaletteView.svelte`. The dialog on the dashboard and the popup both use it.
- In the popup, Enter opens the page in the current tab, ⌘Enter in a new tab. A folder opens a new tab with the dashboard and the folder modal (`#folder=<id>`).

## Considered options
- An overlay in the page through a content script: needs access to all pages and does not work on `chrome://` pages.
- ⌘T: Chrome does not allow an extension to use this shortcut.

## Consequences
- If Chrome or another extension already uses ⌘K, Chrome does not assign the shortcut. The palette then shows "Set a shortcut".
- On Windows and Linux, Ctrl+K in Chrome normally moves the cursor to the address bar for a search. The extension shortcut has priority until the user changes it.
