# ADR-0020: Time online widget: measuring active time

- **Status:** Accepted
- **Date:** 2026-11-11

## Context
The user wants to see how much active time they spent on each site: today, in 7 days and in 30 days.

Chrome does not give this data. `chrome.history` has only the visit time, not the duration. Digital Wellbeing statistics are only in Android and ChromeOS. So the extension must measure the time itself.

The MV3 service worker can stop at any time. The measurement state must not be only in memory.

## Decision
1. The service worker (`src/background/screenTime.ts`) measures **active time**. Active time counts when all of these are true:
   - a Chrome window has focus and is not minimized,
   - the tab is active and has an `http` or `https` address,
   - the user is not idle (`chrome.idle`, threshold 120 s). A tab that plays audio counts also while the user is idle.
2. The open segment (site, start, audio) is in `chrome.storage.session`. Each event closes the segment, writes it and starts a new one. Events: a change of the tab, URL, audio, window focus, idle state, permissions.
3. A `chrome.alarms` alarm closes the segment every minute. So the data in the widget is max. one minute old.
4. A segment longer than 3 minutes means that the computer or the worker was asleep. Only 1 minute counts.
5. When the user becomes idle, the last 120 s do not count (except for a tab with audio).
6. The data is aggregates in IndexedDB, store `screenTime`: one record per local day, seconds per site and per hour. Site = host name without `www.`. The extension does not save URLs or page titles.
7. The extension keeps the data for 90 days. The worker deletes older days once a day.
8. The measurement runs only when the widget is on the dashboard and the user allowed the optional `tabs` permission (address of the active tab).
9. New required permissions: `idle` and `alarms`. Chrome does not show a warning for them at installation.

## Considered options
- An estimate of the time from `chrome.history` (differences between visits): no new logic, but not accurate. Chrome does not know when the user left the tab. Rejected.
- A content script on each page (`visibilitychange` events, mouse activity): more accurate activity, but it needs `<all_urls>` and runs in each page. Rejected.
- Storage in `chrome.storage.local`: simple, but CLAUDE.md puts larger data into IndexedDB, and writes every minute are cheaper there. Rejected.
- Sync between devices: the `chrome.storage.sync` quotas are small. Not for now.

## Consequences
- The data starts only when the user turns on the widget. Past data cannot be recovered.
- The extension measures only this Chrome profile on this device. It measures incognito only if the user allows the extension there.
- The accuracy is approximately ±1 minute per day (idle boundaries, alarm every minute).
- Reading without mouse movement for longer than 120 s does not count.
- Chrome Web Store: the listing must declare "web history". The data stays local (`docs/store/privacy-policy.md`).
- IndexedDB has version 3. An open old version closes at upgrade (`onversionchange`).
