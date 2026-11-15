# ADR-0017: Wider grid (14 columns) and interface size

- **Status:** Accepted
- **Date:** 2026-11-11
- **Changes:** the column count and the row height from ADR-0006 and ADR-0007

## Context
With many groups of bookmarks, the user saw the lower groups only after scrolling. The grid was narrow (12 columns, 1200 px) and the elements were large.

## Decision
- **The grid has 14 columns** (one more cell on each side). The content width is `1400 px × interface size`.
- **Settings migration to `version: 2`** (`migrateGrid12to14`): a full-width panel (x = 0, w ≥ 12) gets 14 columns. The other panels move one column to the right, so that the layout stays centered. The migration runs at load. The extension saves it at the first layout change.
- gridstack needs `columnOpts.columnMax = 14`. Without it, the grid limits the column count to 12 and rearranges the panels.
- **Interface size** (`Settings.appearance.scale`, 80–115 %, default 90 %): the CSS variable `--s` changes the font size (`rem`), the clock, the search, Top Sites, the panels, the cards and the icons. The grid row height is `70 px × size`.
- Smaller spacing in general: header, Top Sites, panels, cards.

## Consequences
- Write new dimensions in components with `rem` or `calc(N px * var(--s))`.
- After the migration, an older layout has a free column on the left and on the right. The user can stretch panels into it in edit mode.
