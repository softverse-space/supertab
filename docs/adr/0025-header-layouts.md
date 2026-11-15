# ADR-0025: Header layout and the Clock and Search widgets

- **Status:** Accepted
- **Date:** 2026-11-13

## Context
The clock, date, name days, search and Top Sites were stacked in the center. The header used about 38 % of the window height. The panels started low. Different users want different layouts. Some users want to place the clock and the search themselves.

## Decision
The setting `settings.header.layout` (Settings › Appearance › Header) has 4 values:

| Value | Name in the UI | Layout |
|---|---|---|
| `corner` | Top left | Clock, date and name days in the top left. Search at the top center. Default. |
| `inline` | Center | Time and date side by side in the center, with a line between them. Search below them. |
| `bar` | One line | Small clock on the left and the search in one line with the buttons. |
| `widgets` | Custom | No fixed header. The clock and the search are widgets in the grid. |

- The `clock` and `search` widgets exist only in the `widgets` layout. A switch to `widgets` adds them at the top and moves the other items down. A switch to a different layout removes them (`itemsForHeader`).
- `migrateSettings` removes the header widgets when the layout is not `widgets` (e.g. settings from sync).
- The Clock widget adapts the font size to the panel size (container queries). In a panel with a height of 1 row, the time and date are side by side.
- The Clock, Search and Top Sites widgets can have a height of 1 row (`WIDGET_DEFAULTS.minH`). The other panels have min. 2 rows.
- Top Sites are only icons without a title. The title is in the tooltip. The default height is 1 row.
- The header renders only after the settings load, so that a wrong layout does not flash.

## Considered options
- One fixed layout: simple, but it does not suit everybody.
- Only widgets, without a fixed header: the most freedom, but a new user must first arrange the dashboard.
- Fixed layouts and a Custom mode (selected): a good start and freedom for advanced users.

## Consequences
- In a window narrower than 1100 px, with `corner` and `bar` the clock is centered above the search, because there is no space next to the field.
- With `corner`, the clock does not use space in the page flow. If the first grid row is not Top Sites, the clock can cover the left edge of a panel.
- With `widgets`, the page has 64 px of free space at the top, so that the buttons in the top right do not cover a panel.
- The search can be on the page max. once, because the animation into the palette (ADR-0018) uses one `view-transition-name`.
