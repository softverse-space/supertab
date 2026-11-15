# ADR-0015: ⌘K search in the center of the page (overlay)

- **Status:** Accepted
- **Date:** 2026-11-11
- **Extends:** ADR-0013

## Context
Chrome always anchors the extension popup to the extension icon in the top right corner, and the popup is small. The user wants the search in the center of the window, like Spotlight.

## Decision
- The ⌘K shortcut still opens the popup (`_execute_action`). The popup is invisible at the start and decides:
  1. **The dashboard is the visible tab:** it opens the palette in the dashboard and closes.
  2. **A normal page:** it injects the overlay into the page with `chrome.scripting.executeScript` and closes.
  3. **A page where Chrome does not allow scripts** (`chrome://`, Chrome Web Store, PDF viewer): it stays as a popup with the palette.
- The overlay (`mountOverlay` in `src/lib/overlay.ts`) adds an element with a closed shadow DOM to the page. The shadow DOM contains a blurred background and a transparent iframe with the extension page `src/overlay/index.html`. This page shows a card with the palette (`PaletteView`) in the center, 16 % from the top.
- The iframe has the same `color-scheme` as the extension theme. Otherwise Chrome would draw it with an opaque background.
- Closing: Esc, a click outside the card, or ⌘K again. The iframe sends the message `ntd-overlay-close` to the page, and the page checks that the message came from this iframe.
- The `activeTab` and `scripting` permissions: access only to the tab where the user pressed the shortcut or clicked the icon. No warning at installation.
- `src/overlay/index.html` is in `web_accessible_resources`. It is also in `build.rollupOptions.input` in `vite.config.ts`. Otherwise CRXJS copies it without a build.

## Considered options
- A separate window (`chrome.windows.create`, type popup) in the center: it has a window title and looks like a different application.
- A permanent content script on all pages: it needs access to all pages and a warning at installation.

## Consequences
- When the popup injects the overlay, the popup exists for a fraction of a second, but it is invisible.
- The page sees the element `#newtab-dashboard-search`. The palette content is in the extension iframe. The page cannot read it.
- When the field is empty, the palette shows the recently added bookmarks and the recently visited pages.
