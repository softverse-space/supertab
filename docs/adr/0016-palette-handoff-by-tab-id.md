# ADR-0016: Hand off ⌘K to the dashboard by tab ID

- **Status:** Accepted
- **Date:** 2026-11-11
- **Changes:** the "visible tab" rule from ADR-0013 and the step order from ADR-0015

## Context
On the dashboard, ⌘K sometimes opened the popup in the corner instead of the palette in the page. The causes:
- The popup identified the dashboard by the URL of the active tab. For `chrome://newtab`, Chrome sometimes does not give the URL.
- The dashboard replied only when its window was "focused". The focus changes while the popup opens.

## Decision
1. The popup injects the overlay only into `http(s)` and `file` pages.
2. For every other page (also when the URL is not known), the popup sends the message `open-palette` with the `tabId` and `windowId` of the active tab.
3. The dashboard replies only when it is exactly this tab (comparison by ID, not by window focus). Other dashboards do not reply at all, so that they do not send "no" before the correct dashboard replies.
4. The popup waits max. 500 ms for a reply. Without a reply, it shows the palette in the popup.

## Consequences
- On the dashboard, the palette always opens in the page, also when more dashboards are open.
- On `chrome://` pages (except the dashboard) and in the Web Store, the popup shows only after a 500 ms wait.
