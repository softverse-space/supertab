# ADR-0022: Privacy and robustness before the public 1.0 release

- **Status:** Accepted
- **Date:** 2026-11-12

## Context
Before the first public release in the Chrome Web Store, we did a security and performance review. The review found these problems:

1. `src/overlay/index.html` and `_favicon/*` were accessible to `<all_urls>` through the fixed extension ID. Each web page could find out that the extension is installed. Through `_favicon/?pageUrl=…`, it could also find out which sites the user has in the favicon cache (a history leak).
2. If the user allows the extension in an incognito window, the service worker took screenshots and measured active time there too.
3. The `og:image` download had no size limit. A large file could use up the memory of the service worker.
4. The extension did not validate settings from another device (sync). A wrong type could crash a widget.

## Decision
1. `web_accessible_resources` has `use_dynamic_url: true`. Chrome creates a random ID for each session. `chrome.runtime.getURL()` returns the dynamic URL. The minimum Chrome version is 130.
2. The service worker skips tabs and windows with `incognito === true`. This applies to screenshots and to active time.
3. The extension reads max. 300 KB of the HTML page for `og:image`. The `og:image` image can be max. 10 MB.
4. `migrateSettings` validates the type and range of each field. A default value replaces an invalid value.
5. The service worker keeps the list of bookmark URLs and Top Sites in memory. The list refreshes when the bookmarks change or after 5 minutes.

## Considered options
- `use_dynamic_url: true`: keeps the icons in the overlay and hides the extension from pages. Needs Chrome 130.
- Remove `_favicon/*` from `web_accessible_resources`: fully stops the leak, but the overlay shows only a letter instead of icons. It stays as a fallback if the dynamic URL does not work in some Chrome version.
- `"incognito": "not_allowed"` in the manifest: the extension would not be in an incognito window at all. The selected check in the code is less restrictive.

## Consequences
- Users of Chrome older than 130 cannot install the extension.
- The dynamic ID changes when the browser restarts. A page where the overlay is open at the moment can find out the ID (e.g. through Resource Timing). We accept this remaining risk.
- Test the ⌘K overlay on a normal web page after each manifest change.
