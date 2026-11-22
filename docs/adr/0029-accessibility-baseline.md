# ADR-0029: Accessibility baseline and layout editing without drag

- **Status:** Accepted
- **Date:** 2026-11-22

## Context
A UI review of the dashboard found these problems:
- Small text went down to 8 px. 1rem is 15 px × interface size, so 0.6rem is only 8 px at the default size.
- Muted text was too weak on glass over a photo. Some places reduced it more with `opacity`.
- Bookmark tiles removed the focus outline. Only a weak hover background showed the keyboard focus.
- The context menu had `role="menu"`, but the arrow keys did not work. The focus did not go back to the opener.
- The user could move and resize panels only by dragging. WCAG 2.2 (2.5.7 Dragging movements) requires another way.
- Some components had hard-coded colors (edit mode outline, scrim, buttons on images).
- In light mode, a colored group was a strong pastel that competed with the icons.
- Each card had its own `backdrop-filter`, inside a panel that is already blurred.

## Decision
- **Small text.** Two tokens in `app.css`: `--fs-2xs: max(11px, 0.7rem)` and `--fs-xs: max(11px, 0.78rem)`. Components do not write font sizes below 0.8rem directly.
- **Muted text.** `--text-muted` is 74 % in dark mode and 70 % in light mode. Components do not add `opacity` to muted text.
- **Focus.** Tiles show `outline: 2px solid var(--accent)` on `:focus-visible`.
- **Context menu.** ↑, ↓, Home and End move between the items. Tab closes the menu. On close, the focus goes back to the element that had it before, if the focus is still in the menu. A menu opened from the keyboard opens below its button.
- **Layout without drag.** In edit mode, each panel has a move button. It opens a menu: Move up, Move down, Move left, Move right, Wider, Narrower, Taller, Shorter. The panel overlay also takes the focus. The arrow keys move the panel. Shift + arrow keys change its size. Up and down swap the panel with its nearest neighbor above or below, because in mode `top` a panel cannot stay below empty space (ADR-0007).
- **Color tokens.** New tokens: `--scrim`, `--scrim-soft`, `--scrim-faint`, `--on-media`, `--on-media-bg`, `--on-danger`, `--group-glow`. The edit mode outline uses `--accent-rgb`.
- **Light group colors.** The light panel color of a group has 60 % of the saturation at 92 % lightness. The glow at the top is weaker in light mode (`--group-glow: 0.15`).
- **Cards.** Cards have no own `backdrop-filter`.
- **Toolbar search.** The search button in the toolbar shows only when the header search field is not on screen.

## Considered options
- Grid rows that grow to fill the window height ("Fill the window height"): rejected after a test. The panels looked stretched, and the page could scroll a little with nothing below. The row height stays fixed (ADR-0017).
- Arrow key moves with `y ± 1` for up and down: gridstack moves the panel back up in mode `top`, so the panel does not move.
- A web font from the design review (Plus Jakarta Sans): a network request on each new tab. The system font stays.

## Consequences
- Small text is larger at the smallest interface sizes. Dense widgets (Calendar year view, hourly weather) have less free space.
- The `::backdrop` scrims use a fallback color, because Chrome before version 122 does not pass custom properties to `::backdrop`.
