# ADR-0005: Chrome Web Store readiness

- **Status:** Accepted
- **Date:** 2026-11-11

## Context
Now an "unpacked" installation is enough. Later the extension can go to the Chrome Web Store.

## Decision
We follow the Web Store rules from the start:
- Manifest V3, no remotely loaded code.
- Minimal permissions. `<all_urls>` (previews) and `tabs` (recently closed tabs) are optional. The extension requests them at runtime after a user action.
- Google search through `chrome.search` (respects the default search engine).
- One clear purpose: a new tab dashboard.

## Consequences
Before publication, add icons (16, 48, 128 px), a privacy policy, a description and screenshots for the store. The developer account costs a one-time fee of 5 USD.
