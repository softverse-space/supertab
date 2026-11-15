# Architecture overview

## Parts of the `newtab-dashboard` extension

| Part | Path | Task |
|---|---|---|
| New tab | `src/newtab/` | Dashboard UI (Svelte 5). |
| Popup | `src/popup/` | Target of the ⌘K shortcut. It decides where the search opens (ADR-0013, ADR-0015). |
| Overlay | `src/overlay/` | Search in the center of a normal page (iframe, ADR-0015). |
| Service worker | `src/background/` | Screenshots for previews (`previews.ts`), active time measurement (`screenTime.ts`, ADR-0020). Listeners register synchronously at startup. |
| Library | `src/lib/` | Access to the Chrome API and to storage. The UI does not call the Chrome API directly. |

## Modules in `src/lib/`

| Module | Task |
|---|---|
| `settings.ts` | Settings model, default values, migration (ADR-0006). No Chrome API. |
| `storage.ts` | Reads and writes `chrome.storage` (local or sync). |
| `state.svelte.ts` | Reactive state: settings, group folder map (`folderIdOf`), bookmark and preview change signals, UI state, notifications. |
| `actions.ts` | User actions: pin a folder, add a widget, remove an item, export and import a backup. |
| `backup.ts` | Backup file format: creation, validation, image data URL (ADR-0024). No Chrome API. |
| `bookmarks.ts` | Wrapper around `chrome.bookmarks`. |
| `background.ts`, `idb.ts` | Background and binary data in IndexedDB. |
| `cache.ts`, `weather.ts`, `currency.ts` | Network data of widgets and their cache (ADR-0008). |
| `calendar.ts`, `downloads.ts` | Month grid and calendar content by size; download state and format (ADR-0023). |
| `screenTime.ts` | Active time: daily records in IndexedDB, summary for the widget (ADR-0020). The service worker also uses it. |
| `previews.ts` | Page previews: read, write, permission (ADR-0004). The service worker also uses it. |
| `namedays.ts`, `holidays.ts`, `date.ts` | Name days, public holidays, date format. |
| `favicon.ts`, `url.ts`, `search.ts` | Favicons, URL handling, search. |
| `i18n/` | UI text in Slovak and English, language from the browser, `intlLocale` for date and number format (ADR-0021). |

## Components in `src/newtab/components/`

| Folder | Content |
|---|---|
| `groups/` | Group, tiles, folder modal. |
| `widgets/` | Widgets and `registry.ts` (list of available widgets). |
| `settings/` | Settings panel with tabs, settings sections (`Section`), switch (`Toggle`), slider (`Slider`), folder picker, background, backup. |
| `ui/` | Shared elements: Dialog, Panel, ContextMenu, Toasts, ConfirmDialog. |

## Storage

| Data | Storage | Reason |
|---|---|---|
| Bookmarks and folders | Chrome bookmarks | The single source of truth (ADR-0003). |
| Settings, pinned groups, grid, tasks | `chrome.storage.local` or `sync` | Small data. Access only through `lib/storage.ts`. |
| Weather and exchange rate cache | `chrome.storage.local` (`cache:*`) | Device data, it does not sync. |
| Sync flag, `groupFolderIds` map | `chrome.storage.local` | Device data (ADR-0009). |
| Background, previews | IndexedDB | Large binary data, `unlimitedStorage`. |
| Active time by day | IndexedDB (`screenTime`) | A write every minute, 90 days (ADR-0020). |
| Open measurement segment | `chrome.storage.session` | It survives when the service worker stops (ADR-0020). |

## Data flow when a new tab opens

```
Chrome opens a new tab
  → newtab/index.html → main.ts → App.svelte
  → lib/storage.ts: loads the pinned groups
  → lib/bookmarks.ts: loads the folder content
  → render (no wait for the network)
  → then: previews from IndexedDB, network widgets
```

## Monorepo
Each service is a separate npm workspace in `src/<name>/` (ADR-0001).

## Scripts in `src/newtab-dashboard/scripts/`

| Script | Task |
|---|---|
| `generate-icons.mjs` | Generates the icons into `public/icons/` (`npm run icons`). No dependencies. |
| `package.mjs` | Packs `dist/` into `release/newtab-dashboard-<version>.zip` (`npm run package`). It needs the `zip` command. |
