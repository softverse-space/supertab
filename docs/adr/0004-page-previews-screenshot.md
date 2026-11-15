# ADR-0004: Page previews from a screenshot on visit

- **Status:** Accepted
- **Date:** 2026-11-11

## Context
Chrome has no API that returns a page preview. `chrome.topSites` returns only the URL and the title. Most pages block iframes (`X-Frame-Options`, CSP).

## Decision
The service worker takes a screenshot with `chrome.tabs.captureVisibleTab` when a bookmarked page loads. It scales the image down to approx. 320×200 px and stores it in IndexedDB by URL. Without a preview, the UI shows a fallback tile (favicon). The feature is optional. The `<all_urls>` permission is in `optional_host_permissions`.

## Considered options
- External screenshot service: sends URLs to a third party (privacy) and does not work for pages behind a login.
- Favicons only: simple, but no visual preview.

## Consequences
- A preview appears only after the first visit to the page.
- Previews do not sync between devices.
- Pages behind a login show what the user saw (this can be a login screen).
