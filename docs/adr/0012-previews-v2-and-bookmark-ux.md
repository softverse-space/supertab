# ADR-0012: Previews v2 and working with bookmarks

- **Status:** Accepted
- **Date:** 2026-11-11

## Context
A preview appeared only after a visit to the page, and on an intranet it often captured the login screen. Large groups (35 items) with cards were too large, and the user could not find a bookmark fast.

## Decision
**Previews**
- **og:image before the first visit.** A card without a preview sends the `og-request` message to the service worker. The service worker downloads the page HTML **without cookies** (`credentials: 'omit'`), finds `og:image` / `twitter:image` / `image_src`, crops the image to a centered 16:10 and stores it with `source: 'og'`. The queue has max. 3 parallel requests and a timeout of 8 s.
- A URL without an image goes to `previewMisses`. The extension tries it again only after 7 days.
- A screenshot always has priority over og:image. og:image never overwrites a screenshot.
- **No login pages.** The extension does not store a screenshot when the page redirected to a different domain, the URL contains a login/SSO path, or the title sounds like a login (`looksLikeLogin`).
- **Sharper:** 640×400 px WebP, source PNG at full screen resolution.
- **Preview on mouse hover:** after 600 ms, a 440 px popover with the title, the URL and the preview source.
- The previews signal is per URL (`previews.byUrl`): after a new preview, only one card refreshes.

**Bookmarks**
- **Group view:** cards, icons or list (`GroupItem.view`). The folder modal has its own switch.
- **Palette ⌘K / `/`:** searches all bookmarks and folders and ignores diacritics. Each word must match. Order: whole word in the name, start of the name, start of a word, part of the name, URL, path.
- **Tab group:** "Open as tab group" creates a Chrome tab group with the folder name and a fixed color based on the name. Permission `tabGroups` (no warning at installation).
- **Shorter names:** `displayTitle()` leaves out generic parts ("Domov", "Home") and the site name at the end ("· GitHub"). The bookmark does not change. The full name is in the tooltip.
- **Drag & drop:** an indicator (line) shows the drop position. The half of the tile sets "before" or "after". The center of a folder tile means "into the folder". The other tiles move smoothly (FLIP). A drop on a group header moves the item to the end.

## Considered options
- Bulk screenshots in a helper window: not now, it depends on macOS behavior.
- og:image with cookies: it would show content behind a login, but it would send requests on behalf of the user. Rejected.

## Consequences
- With previews on, the extension downloads the HTML of bookmarked pages (without cookies). The privacy policy states this.
- Intranet pages behind SSO usually have no og:image. Their preview appears only after a visit.
