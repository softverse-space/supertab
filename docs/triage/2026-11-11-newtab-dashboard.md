# Initial triage: Newtab Dashboard (2026-11-11)

Background material from the initial discussion. The valid requirements are in the [specification](../spec/newtab-dashboard.md).

## Conclusion
All requirements are possible as a Chrome extension (MV3). Page previews are the largest risk (ADR-0004).

## Feasibility

| Requirement | Status | Solution |
|---|---|---|
| Custom new tab | yes | `chrome_url_overrides.newtab` |
| Groups from bookmarks | yes | `chrome.bookmarks` |
| Blurred group background | yes | CSS `backdrop-filter` |
| Page previews | partly | screenshot during a visit, fallback favicon |
| Group size on the grid | yes | `gridstack.js` |
| Top Sites | yes | `chrome.topSites` + `_favicon` |
| Google and YouTube search | yes | `chrome.search` + YouTube URL |
| Background change | yes | IndexedDB |
| Date and name days | yes | static table |

## User decisions
1. No automatic pinning. The user pins a selected folder, also a subfolder.
2. A subfolder in a group shows as a tile. A click opens a modal.
3. The user can manage bookmarks from the dashboard (also delete them).
4. Installation is "unpacked" for now. The code is ready for the Web Store.
5. Sync between devices comes in a later phase.

## Risks
- Previews need `<all_urls>`. A preview exists only after a visit to the page.
- The address bar has the focus in a new tab.
- During installation, Chrome asks one time about the new tab change.
- `chrome.storage` limits (sync 100 KB, local 10 MB): images go to IndexedDB.
