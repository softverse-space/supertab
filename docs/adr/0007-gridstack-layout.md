# ADR-0007: Grid with the gridstack.js library

- **Status:** Accepted
- **Date:** 2026-11-11

## Context
The user wants to change the position and size of groups and widgets. Our own drag and resize implementation is a lot of work. Accessibility and touch control are also hard.

## Decision
- We use `gridstack` (v14), 12 columns, an 80 px row, mode `mode: 'top'` (panels move up).
- Svelte renders the items. The `use:gridItem` action registers them through `grid.makeWidget()`. The initial position is in the `gs-*` attributes.
- Outside edit mode the grid is static (`setStatic(true)`). Thus a click on a tile never starts a panel move.
- The `change` event saves the positions to `Settings.items[].grid`.
- Below a width of 760 px the grid has 1 column. In this mode positions are not saved, so the desktop layout is not overwritten.

## Considered options
- Own CSS grid with drag and resize: fewer dependencies, but a lot of work.
- `svelte-grid` and similar libraries: weaker maintenance, unclear Svelte 5 support.

## Consequences
- gridstack creates the drag and resize handles only on the first mouse hover over a panel (lazy init).
- With `mode: 'top'` a panel cannot stay below empty space. The grid moves it up.
- A position change from another tab shows only after the tab opens again.
- `animate` is off at startup. Otherwise gridstack moves the panels into place when the tab opens, and this looks jerky. Animation is on only in edit mode (`setAnimation`).
