# ADR-0014: Browsing history in the search palette

- **Status:** Accepted
- **Date:** 2026-11-11

## Context
The user wants to find pages that are not in the bookmarks in the ⌘K palette. The search uses the title and address from the history. The page content (full text) is not necessary.

## Decision
- `history` is an optional permission. The palette shows "Also search browsing history – Allow". The settings have a switch in the Search section. When the user turns it off, the extension gives back the permission.
- The palette loads 90 days of history (max. 5000 items, only `http(s)`) and filters it locally. `chrome.history.search` does not ignore diacritics, so the extension does not use it for filtering.
- The search is the same as for bookmarks (`matchScore` in `bookmarkSearch.ts`): each word must match, without diacritics. The visit count and the recency of the last visit add to the match score.
- The results are in two sections: Bookmarks (max. 30) and History (max. 8). Pages from the bookmarks do not repeat in the history. The arrow keys move through both sections.
- A history row shows the favicon, the highlighted title, the domain and the time of the last visit ("2 hours ago"). The visit count is in the tooltip.

## Considered options
- A required `history` permission: Chrome would show a warning to all users at installation.
- Full text of the page content: the user does not want it. It would need `scripting` and a custom index.

## Consequences
- When the user allows it, Chrome shows the warning "Read and change your browsing history". The extension only reads the history and does not send it anywhere.
- In the popup, a click on "Allow" closes the popup (the Chrome dialog takes its focus). Chrome still grants the permission.
