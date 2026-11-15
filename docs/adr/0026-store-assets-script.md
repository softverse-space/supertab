# ADR-0026: Chrome Web Store images from a script

- **Status:** Accepted
- **Date:** 2026-11-13

## Context
The store listing needs 1280×800 screenshots, a 440×280 small tile and optionally a 1400×560 large tile, in English and Slovak. Manual screenshots would show the author's private bookmarks. Each UI change would make it necessary to take them again.

## Decision
- `scripts/store/screenshots.mjs` runs the built extension in a clean Chromium profile through Playwright. It creates sample bookmarks and settings, visits public pages to get the favicons and takes 5 scenes at 2560×1600.
- The script replaces Top Sites with a fixed list (`addInitScript`), so that the row does not depend on the profile history.
- `scripts/store/compose.mjs` makes the final images from them, with a title and a subtitle (HTML rendered through Playwright).
- `npm run store-assets -w newtab-dashboard` runs both scripts for `en` and `sk`. The output is in `release/store/` (not in git).
- `playwright` is a development dependency. It does not go into the extension package.

## Considered options
- Manual screenshots: fast once, but private data and much work for each version.
- A fake `chrome` API in Vite: no network, but much code and a risk that an image shows something different from the real extension.
- The real extension in Playwright (selected): the images match reality. Sample data is sufficient.

## Consequences
- The script needs the network (favicons, weather, Unsplash photos). The result can be slightly different by day and weather.
- It needs Chromium from Playwright (`npx playwright install chromium`) or a path in `PLAYWRIGHT_CHROMIUM`.
- Check the images visually before the upload.
