# Privacy policy: SuperTab Dashboard

Effective from: 2026-11-11

> The public version is in `src/website/public/privacy/` (EN) and `src/website/public/sk/privacy/` (SK), URL `https://supertab.softverse.space/privacy/` (ADR-0027). Make each text change in all 3 places.

## Data the extension uses

| Data | Where it is stored | Who receives it |
|---|---|---|
| Bookmarks | Chrome bookmarks. The extension reads and changes them only when you tell it to. | Nobody. Chrome syncs them by your account settings. |
| Most visited sites (Top Sites) | Only shown. Not stored. | Nobody. |
| Browsing history (title, address, time, visit count) | Read only for search in the palette, if you allow it. Not stored. | Nobody. |
| Active time on sites (host name, seconds per day and hour) | IndexedDB in the browser, 90 days. Only when the Time online widget is on the dashboard and you allow `tabs`. Full URLs and page titles are not stored. | Nobody. |
| Recently closed tabs | Only shown. Not stored. | Nobody. |
| Downloads (file name, size, source, time) | Only shown, if you allow it. Not stored. | Nobody. |
| Page previews (screenshots, og:image) | IndexedDB in the browser. | Nobody. With previews on, the extension downloads the HTML of bookmarked pages and their `og:image`, without cookies. |
| Settings, layout, tasks | `chrome.storage` in the browser. With sync on, also in your Chrome account. | Google (Chrome sync), only if you turn sync on. |
| Your own background image | IndexedDB in the browser. | Nobody. |
| Settings backup (JSON file) | A file in your Downloads folder. It is created only when you click Export. | Nobody. You manage the file. |
| City for the weather | `chrome.storage`. | Open-Meteo (city coordinates and the searched city name). |
| Your own background image URL | URL in `chrome.storage`. | The server at this URL: the browser downloads the image on every new tab. |
| Background photos | The selected photo in IndexedDB. | Unsplash (`images.unsplash.com`): gallery thumbnails and the selected photo, without user data. |
| Exchange rates | Cache in `chrome.storage`. | Frankfurter API (only the request for rates, without user data). |
| Search text | Not stored. | Your default search engine or YouTube, only when you send the search. |

## Incognito window
In an incognito window the extension does not take screenshots and does not measure active time, even when you allow it there.

## Search on pages
When you press ⌘K, the extension puts a search window into the current page. It does not read or store the content of the page.

## What the extension does not do

- It does not sell or share data with third parties, except the services in the table.
- It does not use analytics, ads or tracking.
- It does not load remote code.
- It does not send history, bookmarks or screenshots to any server.

## Permissions

The justification for each permission is in [listing.md](listing.md).

## Deleting data

- Previews: Settings › Features › Page previews › Delete all.
- Active time: Time online widget › trash icon.
- All data of the extension: uninstall the extension.

## Contact

Questions about privacy: info@softverse.sk
