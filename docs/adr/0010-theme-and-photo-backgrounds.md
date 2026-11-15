# ADR-0010: Light and dark mode, photo backgrounds

- **Status:** Accepted
- **Date:** 2026-11-11

## Context
The dashboard had only a dark look. The user wants to switch the mode (light, dark, system) and to choose good background photos without a search for an own image.

## Decision
**Mode**
- `Settings.theme`: `system` | `light` | `dark` (default `system`).
- `App.svelte` sets `data-theme` on `<html>`. With `system` it follows `prefers-color-scheme`.
- All colors are tokens (CSS variables) in `app.css`. `:root[data-theme='light']` overrides the same tokens. Components must not contain hard-coded colors.
- The last mode is also in `localStorage`. `public/theme-init.js` sets it before the app loads, so the light mode does not flash dark when a tab opens.
- The background overlay is black in dark mode and white in light mode.

**Photos**
- 22 Unsplash photos in the categories Nature, City, Abstract (`src/lib/photos.ts`). The Unsplash License allows free use.
- Background of type `{ kind: 'photo', id }`. The extension downloads the selected photo once (2560 px) and stores it in IndexedDB (key `photo`). Other tabs show it immediately, also without a network.
- The cache stores only the photo that is currently selected. A slow download of an older choice does not overwrite it.
- Default background after installation: the photo "Misty ridges".

## Considered options
- Photos in the package: works without a network, but the package would have several MB and the repository would contain binary files.
- Unsplash API with a key: more photos, but the key cannot be in the extension code.

## Consequences
- The gallery in the settings and the first display of a photo send requests to `images.unsplash.com`. The privacy policy states this.
- A new component must use tokens (`--surface`, `--card-bg`, `--btn-bg`…). Otherwise it will be unreadable in light mode.
