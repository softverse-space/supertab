# Specification: SuperTab Dashboard

- **Status:** phases 1 to 5 done, version 1.0.0 ready for publication in the Chrome Web Store (ADR-0022). It requires Chrome 130 or later.
- **Service:** `src/newtab-dashboard`
- **Last change:** 2026-11-11

## Goal

The extension replaces the Chrome new tab page with a personal dashboard. The dashboard mainly shows pinned bookmark groups with page previews. Visual style: a dark background with a photo and panels with a "glass" effect (blurred background).

## Scope

### F1: Pinned bookmark groups
1. In the settings, the user selects a folder from the bookmark tree and pins it.
2. The user can pin any folder at any depth, also a single subfolder.
3. The extension does not pin anything automatically.
4. Each pinned folder is one group on the grid.
5. A group shows the direct links of the folder as tiles with a preview.
6. A group shows a subfolder as a subfolder tile (folder icon and number of items).
7. A click on a subfolder tile opens the folder modal.
8. The folder modal shows the content of the subfolder. A nested subfolder opens in the same modal.
9. The modal has navigation (breadcrumb), for example `Work › Clients › Softec`.
10. The modal has a "Pin as group" button.
11. Unpinning a group removes it from the dashboard. The bookmarks stay.
12. A group has a view: cards with a preview, icons or a list (group menu). The folder modal has its own switch.
13. Names show in a short form: without "Domov"/"Home" and without the site name at the end. The full name is in the tooltip (ADR-0012).
14. "Open as tab group" opens the folder links as a Chrome tab group with the folder name.
15. The palette searches all bookmarks and, as an option, the browsing history of the last 90 days (title and address, ADR-0014). The results are in the Bookmarks and History sections. Enter opens the page, ⌘Enter opens it in a new tab, a folder opens in the modal.
16. The global shortcut ⌘K (Windows: Ctrl+K) opens the palette on any page in the center of the window with a blurred background (ADR-0015). On `chrome://` pages and in the Web Store, it opens as a popup at the extension icon. On the dashboard, it opens in the page. With an empty field, it shows the most recently added bookmarks and recently visited pages.
18. The last row of the palette is **Web**, like the Chrome address bar: text that looks like an address (`slovensko.sk`) opens in a new tab, other text is searched with the default search engine in a new tab. If bookmarks and history find nothing, it is the only row and Enter runs it immediately. On the dashboard, `/` also works. The user changes the shortcut in `chrome://extensions/shortcuts` (ADR-0013).
17. A group can have a custom color (group menu › "Group color…"): 11 colors or no color (`GroupItem.color`). The color tints the panel background, cards, border and highlight in the group. A colored dot is next to the group name. A colored panel is slightly less transparent, so that the color is visible also on a colorful photo. It works in light and dark mode.

### F2: Bookmark management
All changes go directly to the Chrome bookmarks through `chrome.bookmarks` (ADR-0003).

| Action | Control | API |
|---|---|---|
| Add a link | "+" button in the group; add the current tab | `bookmarks.create` |
| Edit the name or URL | tile context menu | `bookmarks.update` |
| Change the order | drag & drop in the group | `bookmarks.move` (index) |
| Move to another group | drag & drop between groups or into the modal | `bookmarks.move` (parentId) |
| Delete a link | context menu; then "Undo" for 5 s | `bookmarks.remove` |
| Delete a subfolder | only after confirmation | `bookmarks.removeTree` |

Drag & drop rules:
- A line in the highlight color shows the drop position.
- Left half of a tile (top half in a list): the item goes **before** it. Right (bottom) half: the item goes **after** it.
- Middle half of a subfolder tile: the item moves **into** the subfolder (to the end).
- Drop on empty space or on the group header: the item moves to the end of the folder.
- The other tiles move smoothly to their new position.
- Drop of a link from another page or from the address bar: a new bookmark is created.
- A folder cannot move into itself or into its own subfolder. The dashboard shows a notification.

Context menu (right click or the "⋯" button):
- Link: open in a new tab, edit, copy URL, delete.
- Subfolder: open, pin as group, open all links, rename, delete.
- Group: add link, new subfolder, open all links, edit layout, unpin.

Deleting a folder has no "Undo". For this reason, the dashboard asks for confirmation first.

Changes outside the dashboard (the Chrome bookmark manager) show immediately through the `onCreated`, `onChanged`, `onMoved` and `onRemoved` events. If the user deletes a pinned folder (also a parent folder), the group disappears and the dashboard shows a notification. After a rename or move of a folder, `folderPath` updates.

### F3: Grid
- The "✎" button turns on edit mode. Only in edit mode can the user move panels and change their size.
- In edit mode, each panel has a "✕" button (unpin the group or remove the widget).
- In edit mode, each panel also has a move button. It opens the move menu: Move up, Move down, Move left, Move right, Wider, Narrower, Taller, Shorter. The panel takes the keyboard focus: the arrow keys move it, Shift + arrow keys change its size. Up and down swap the panel with its neighbor (ADR-0029).
- The layout is saved in the settings (`DashboardItem.grid`, ADR-0006).
- Library: `gridstack.js` (ADR-0007).
- The grid has 14 columns. The content width is 1400 px × interface size (ADR-0017).
- The panel header is compact (approx. 32 px), so that a group in the Icons view with a height of 2 rows fits together with the page names.

### F4: Page previews
- The user turns on previews in the settings. Only then does the extension request the `<all_urls>` permission. When the user turns previews off, the extension gives the permission back.
- The service worker takes a screenshot when a tab with a page from bookmarks or from Top Sites loads or becomes active (ADR-0004).
- The screenshot happens 1.5 s after the page loads. The tab must still be active and the window must not be minimized.
- A preview is 640×400 px (WebP). It captures the top part of the page. The extension stores it in IndexedDB by the normalized URL.
- A preview older than 24 hours is replaced with a new one on the next visit.
- Without a preview, a fallback tile shows (favicon in an icon).
- Before the first visit, the extension uses the `og:image` of the page if the page has one (HTML without cookies). A screenshot replaces it later (ADR-0012).
- The extension does not capture a login page (redirect to another domain, login/SSO URL or title).
- After 600 ms over a tile, a larger preview shows with the URL and date.
- The link context menu has the "Refresh preview" action (the preview refreshes on the next visit). The settings have "Delete all".
- An open new tab receives the `preview-updated` message and shows the preview immediately.

### F5: Top Sites
- Source: `chrome.topSites`. Icons: `_favicon` API.
- If Chrome does not return a favicon (request error), a colored square with the first letter of the domain shows everywhere (`Favicon.svelte`), not a broken image.
- Display without a frame, directly on the background, centered. Only icons without a name, in the same tile as a bookmark in the Icons view. The name and URL are in the tooltip.
- The default widget height is 1 grid row. This widget can have 1 row, other panels have min. 2 (ADR-0025).

### F6: Search
- The position of the field depends on the header layout (F8, ADR-0025). The field is the entry to the palette (ADR-0018). A click sets the cursor. The first typed character smoothly changes the field into the palette with this text. Esc changes it back into the field.
- Web section in the palette: "Search the web" (`chrome.search.query`, default search engine), "Search YouTube", and for an address "Open the address" (`github.com`, `localhost:5173`). All in a new tab.

### F7: Background and appearance
- Mode: System, Light, Dark (Settings › Appearance › Mode and color, ADR-0010). It applies to panels, cards, settings and dialogs.
- Color: from the background (default), neutral or 8 presets as in "Customize Chrome" (ADR-0011). The color tints the panels and sets the highlight (accent).
- Background: 22 Unsplash photos (Nature, City, Abstract), 7 color gradients, a custom image (IndexedDB, max. 20 MB) or an image URL (`https://` only).
- Background overlay (0 to 80 %): in dark mode it darkens the background, in light mode it lightens it.
- Settings › Appearance › Mode and color › Interface size (80–115 %, default 90 %) makes the whole dashboard and the grid row height smaller or larger (ADR-0017).
- Settings › Appearance › Panels and cards (`Settings.appearance`): panel blur (0 to 48 px), panel opacity (0 to 90 %), panel and card shadow (0 to 100 %), panel corner radius (0 to 32 px), card corner radius (0 to 28 px). A button restores the default appearance.
- Link card: the preview at the top and below it a bar with the icon and name, all as one rounded card with a shadow. A subfolder card has the same shape.
- Scrollbars are hidden. They show only when the mouse is over an area that scrolls.
- The search button in the toolbar shows only when the search field of the header is not on screen (ADR-0029).

### F8: Date, time and name days
- Header layout (Settings › Appearance › Header, ADR-0025):
  - **Top left** (default): time, date and name days in the top left, search at the top center.
  - **Center**: time and date with name days side by side in the center, search below them.
  - **One line**: a small clock on the left and search in one line with the buttons.
  - **Custom**: the clock and search are widgets. The user places them in edit mode.
- In a window narrower than 1100 px, the clock is centered above the search in "Top left" and "One line".
- Time and date in the UI language (F11). Name days from the Slovak calendar, also in English.
- The name day calendar is a static table in the extension (366 days, `src/lib/namedays.ts`). **The data must be verified** against the official calendar.
- Slovak public holidays and memorial days (`src/lib/holidays.ts`). Holiday names are in the UI language. Good Friday and Easter Monday are calculated from the Easter date. The list does not define whether a day is a day off.

### F9: Widgets
The user adds widgets in the settings. Each widget can be on the dashboard at most one time.

| Widget | Source | Note |
|---|---|---|
| Clock and date | No data source (ADR-0025) | Only in the Custom header layout. Time, date, name days, public holiday. Size by panel. At a height of 1 row, time and date side by side. |
| Search | Palette (ADR-0018) | Only in the Custom header layout. The same field as in the header. |
| Top Sites | `chrome.topSites` | Count: `settings.topSites.limit` (default 8). |
| Weather | Open-Meteo (ADR-0008) | The user searches for the city in the widget. A larger panel shows more: a header with a short precipitation forecast, hourly forecast, values (feels-like temperature, wind, humidity, pressure), days (tiles or a list of 7 days), sun path and UV index (ADR-0019). Colors by weather. Cache 30 min. |
| Exchange rates | Frankfurter / ECB (ADR-0008) | A converter between all ECB currencies and a list of rates against EUR (`settings.currency.symbols`). The list shows "1 EUR =" once above the rates. Cache 6 h. |
| Recently closed | `chrome.sessions` | Needs the optional `tabs` permission. The widget requests it with the "Allow" button. A click restores the tab. |
| Tasks | `chrome.storage` (key `todos`) | Add, mark as done, delete, delete done tasks. An empty list shows a hint. |
| Time online | Measurement in the service worker, IndexedDB (ADR-0020) | Active time by site: Today, 7 days, 30 days. Total time and change against the previous period, a chart by hours or days (in a taller panel), the 8 longest sites and "Other". Needs the optional `tabs` permission. A button deletes all data. The data is kept for 90 days. |
| Downloads | `chrome.downloads` (ADR-0023) | The 15 latest downloads without incognito windows. A click opens the file. Actions: show in folder, remove from the list, pause, resume, cancel. Download progress. Needs the optional `downloads` and `downloads.open` permissions. |
| Calendar | No data source (ADR-0023) | Month and year view, switch in the header (`settings.calendar.view`). Arrows, "Today". A larger panel shows week numbers, the public holidays of the month and more months in a row. Slovak public holidays are marked. No events yet. |

Default dashboard after installation: Top Sites and Weather.

### Later ideas
Google Calendar events (OAuth through `chrome.identity`), Bing image of the day, Unsplash.

## Non-functional requirements
- The dashboard renders immediately. Network data loads only after the first render.
- When a tab opens, panels must not move or expand. The grid shows all at once with a short fade-in (180 ms). The background fades in only when the image is decoded. Grid animations are on only in edit mode.
- Permissions are minimal (ADR-0005).
- Accessibility (ADR-0029): text is min. 11 px at every interface size. Each control has a visible keyboard focus. Menus work with the arrow keys. The layout can change without dragging. `prefers-reduced-motion` turns off all animations, also the view transitions.
- Installation: "unpacked" for now. The code is ready for the Chrome Web Store.
- Sync between devices is optional (Settings › Data › Sync, ADR-0009).

## Phases
1. **MVP:** new tab, background, clock, date, name days, search, pinned groups with favicons, folder modal, Top Sites.
2. **Grid and management:** drag and resize of groups, bookmark management (F2), settings.
3. **Previews:** screenshots, IndexedDB, fallback.
4. **Widgets:** weather, recently closed tabs, exchange rates, notes.
5. **Sync and Web Store:** `storage.sync`, icons, `npm run package` package, privacy policy and store materials (`docs/store/`). The user publishes the extension in the store.

### F10: Sync
- A switch in the settings. Groups, layout, widgets, background (except a custom image) and tasks sync.
- When the user turns sync on, the settings that are already in the Chrome account (from another device) have priority.
- A group finds its folder on another device by the folder path (ADR-0009).

### F11: UI language
1. The UI is in Slovak or English (ADR-0021).
2. The browser language sets the UI language: Slovak for `sk`, English for every other language.
3. The user does not set the language.
4. Date, time and numbers have the format of the UI language.
5. The extension description in the manifest and in the store is in both languages (`public/_locales`).

### F12: Settings panel
1. The settings panel has 4 settings tabs (ADR-0024):
   - **Content:** Bookmark groups, Widgets.
   - **Appearance:** Mode and color (mode, color, interface size), Background, Panels and cards. A button at the end restores the default appearance.
   - **Features:** Search, Page previews.
   - **Data:** Backup and restore, Sync.
2. Each section of a settings tab is a card with an icon, a name and a short description.
3. A switch for a permission has the name and description on the left and the switch on the right.

### F13: Backup and restore
1. Settings › Data › Export to file saves the backup to the Downloads folder (ADR-0024).
2. The backup is a JSON file `supertab-dashboard-YYYY-MM-DD.json`.
3. The backup contains all of `Settings` (groups, layout and panel sizes, widgets and their settings, appearance, background) and the tasks.
4. If the background is a custom image, the backup contains it as a data URL.
5. The backup does not contain bookmarks, previews, active time, cache, the sync flag or permissions.
6. Import from a file first validates the format. Then it asks for confirmation and replaces the settings, layout and tasks.
7. A group finds its folder by the folder path. If the folder does not exist, the group stays and shows that the folder is missing. A notification shows the number of such groups.
8. Import does not turn on permissions (history, previews, tabs, downloads). The user turns them on again.

## Open questions
- Verification of the name day calendar against an official source.
- A different Chrome language on different devices changes the names of the top-level folders, and sync does not find them by the folder path (ADR-0009).
- Behavior of nested subfolders during drag & drop into the modal.

## Known Chrome limitations
- After a new tab opens, the address bar has the focus, not the dashboard search field.
- During installation, Chrome asks one time whether to keep the new tab change.
- Only one extension can override the new tab.
