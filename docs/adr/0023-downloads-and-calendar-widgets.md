# ADR-0023: Downloads and Calendar widgets

- **Status:** Accepted
- **Date:** 2026-11-12

## Context
The user wants two new widgets:

- **Downloads:** the recent downloaded files, with the option to open them.
- **Calendar:** a clear month and year view. Events (e.g. Google Calendar) come later.

Chrome gives the list of downloaded files only through `chrome.downloads`. The `downloads` permission has a warning at installation ("Manage your downloads"). To open a file (`chrome.downloads.open`), the extension also needs `downloads.open`.

## Decision
### Downloads
1. `downloads` and `downloads.open` are **optional** permissions. The widget asks for them with an "Allow" button. So the installation has no new warning.
2. The widget shows max. 15 recent downloads (`chrome.downloads.search`, sorted from the newest). It does not show downloads from an incognito window (ADR-0022).
3. A click on a finished file opens it. Row actions: show in folder, remove from the list (the file stays on the disk), and during a download pause, resume and cancel.
4. Header: open the Downloads folder and the `chrome://downloads` page.
5. The widget saves nothing. The system gives the file icons through `chrome.downloads.getFileIcon`.
6. Chrome does not send an event for received bytes. During a download, the widget refreshes the list every second.

### Calendar
1. **Month** and **Year** views. The switch is in the widget header. The selected view is in the settings (`settings.calendar.view`).
2. The arrows move the month or the year. The "Today" button goes back to the current month. A click on a month in the year view opens the month view.
3. Content by panel size (`calendarLayout()`):
   - month view: week numbers (ISO 8601) from a width of 300 px, the list of public holidays of the month from a height of 360 px,
   - year view: 1, 2, 3, 4 or 6 months in a row by width.
4. The browser language sets the first day of the week (`Intl.Locale`). If the browser does not know it, it is Monday.
5. Slovak public holidays (`src/lib/holidays.ts`) have the theme color and a dot.
6. The month view always has 6 rows. The grid height does not change between months.

## Considered options
- `downloads` as a required permission: simpler, but a warning at installation for all users. Rejected.
- Without `downloads.open`, a click only shows the file in the folder: one permission less, but worse to use. Rejected. The permission is optional.
- Calendar view only by panel size, without a switch: less control, but the user cannot have the year view in a small panel. Rejected.
- Calendar view only in page memory: a new tab would always start with the month. Rejected.

## Consequences
- Chrome Web Store: justify `downloads` and `downloads.open` in the listing materials (`docs/store/listing.md`).
- The calendar needs no permission and no network.
- Add calendar events later. `monthWeeks()` returns days as objects. Events can be added as one more field.
- The public holidays are only Slovak, also with the English UI.
