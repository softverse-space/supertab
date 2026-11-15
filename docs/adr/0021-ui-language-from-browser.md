# ADR-0021: UI language from the browser

- **Status:** Accepted
- **Date:** 2026-11-11

## Context
All UI texts were only in Slovak. The extension must also work in English. The language must match the browser language. The user must not need to set it.

## Decision
- The extension supports two languages: Slovak and English.
- `chrome.i18n.getUILanguage()` sets the language. A `sk*` language gives Slovak. Every other language gives English.
- The UI texts are in the module `src/lib/i18n/`: `sk.ts` (the source of the keys) and `en.ts`. Components write texts only through the `t` object (`t.common.close`). A text with a variable is a function (`t.actions.folderDeleted(name)`).
- The `Messages` type comes from `sk.ts`. `en.ts` must have the same keys, otherwise `npm run check` fails.
- The date, time and number format (`Intl`) uses `intlLocale`: `sk-SK`, or the browser language for English (`en-GB`, `en-US`).
- The manifest texts (description, action title, shortcut description) are in `public/_locales/{en,sk}/messages.json`. The default manifest language is English.
- Without the Chrome API (unit tests), the language is Slovak.
- Name days stay by the Slovak calendar also in English. Slovak public holidays have English names.
- Open-Meteo searches weather cities in the UI language.

## Considered options
- `chrome.i18n.getMessage` and `_locales` for all texts: native, but no type checks, plurals only through strings, and tests need a mock. Rejected for the UI, used only for the manifest.
- A library (e.g. `svelte-i18n`): one more dependency, not necessary for two languages.
- Custom TypeScript dictionaries: type checks, functions for plurals, no dependency. Selected.
- A language switch in the settings: not for now. The browser controls the language.

## Consequences
- Add each new UI text to `sk.ts` and `en.ts`.
- The extension detects the language once at page load. Chrome restarts after a language change, so this is sufficient.
- The page title in the HTML is Slovak until the script runs. Then `applyDocumentLanguage` sets it in the UI language.
- One more language means a new dictionary file and a change to `detectLocale`.
