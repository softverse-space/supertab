# ADR-0006: Settings model and a single grid

- **Status:** Accepted
- **Date:** 2026-11-11

## Context
The dashboard has bookmark groups and widgets (Top Sites, weather…). The user wants to change their position and size on one grid.

## Decision
- Settings are one `Settings` object (`src/lib/settings.ts`).
- Groups and widgets are items in one `items` list. An item has `kind: 'group' | 'widget'` and a position `grid: { x, y, w, h }`.
- The grid has 12 columns. A row is 80 px.
- A group stores `folderId` and `folderPath` (an array of folder names from the top level).
- `migrateSettings()` adds default values and removes invalid items. When the model changes, increase `version` and add a migration.
- The UI writes settings through `settings.update()` with a 400 ms delay. `storage.sync` has a write limit.
- Changes from other tabs come through `chrome.storage.onChanged`.

## Considered options
- Separate lists for groups and widgets: a more complex grid, two places for the position.

## Consequences
A new widget = a new `WidgetType`, an entry in `WIDGET_DEFAULTS` and a component in `widgets/registry.ts`.
