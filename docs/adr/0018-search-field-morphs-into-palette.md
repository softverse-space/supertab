# ADR-0018: The search field morphs into the palette

- **Status:** Accepted
- **Date:** 2026-11-11
- **Changes:** the F6 search (the Google/YouTube switch in the field)

## Context
The dashboard had two searches: the field below the clock (Google/YouTube) and the ⌘K palette. The palette can do more (bookmarks, history, web). The field was not necessary.

## Decision
- The field below the clock is the entry to the palette. A click only sets the cursor. The first typed (or pasted) character opens the palette with this text. The cursor is at the end of the text, and further typing continues in the palette.
- **Animation:** View Transitions API (`document.startViewTransition`). The field and the palette dialog have the same `view-transition-name: search-box` (always only one of them), so Chrome smoothly changes the shape and position of the field into the palette. Esc and a click outside the palette close it back into the field. When the user selects an item, the palette closes without animation.
- Without View Transitions support or with `prefers-reduced-motion`, the palette opens without animation.
- The Google/YouTube switch in the field no longer exists. The **Web** section in the palette has the rows "Search the web in a new tab" (default search engine) and "Search YouTube in a new tab". For an address, it has "Open the address in a new tab".
- The palette has the same look as the panels (glass, noise, theme color, `--radius` rounding). The backdrop behind it is lighter (14 % dark, 2 px blur). The overlay on web pages has the same style. Its card is almost opaque, because the iframe cannot blur the page behind it.

## Consequences
- Open and close the palette with `ui.openPalette(text)` and `ui.closePalette(animate)`, not directly with `ui.paletteOpen`.
- The dashboard no longer uses `src/lib/search.ts` (`search()`). `asUrl()` stays.
