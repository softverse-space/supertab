# newtab-dashboard

A Chrome extension (Manifest V3) that replaces the new tab page with a personal dashboard.

Specification: [docs/spec/newtab-dashboard.md](../../docs/spec/newtab-dashboard.md).

## Commands

Run the commands in this folder, or in the repository root with the `-w newtab-dashboard` flag.

| Command | Result |
|---|---|
| `npm run dev` | Development build into `dist/` with automatic reload. |
| `npm run build` | Production build into `dist/`. |
| `npm run check` | Type check (TypeScript and Svelte). |
| `npm test` | Unit tests (Vitest). |
| `npm run package` | Build and zip for the Chrome Web Store into `release/`. |
| `npm run store-assets` | Screenshots and promo images for the Chrome Web Store into `release/store/` (ADR-0026). |
| `npm run icons` | Generates the icons into `public/icons/`. |

## Structure

| Path | Content |
|---|---|
| `manifest.config.ts` | Extension manifest (permissions, new tab, service worker). |
| `src/newtab/` | New tab UI (Svelte). |
| `src/background/` | Service worker. |
| `src/lib/` | Shared logic: bookmarks, settings, search, date, name days. |
| `public/` | Static files (icons). |
| `scripts/` | Icon generation and packaging for the Web Store. |
