# chrome-dashboard

A personal dashboard for Chrome. The repository is a monorepo. The first service is a Chrome extension that replaces the new tab page.

![version](https://img.shields.io/badge/version-0.9.0-blue) ![status](https://img.shields.io/badge/status-local%20test-orange)

## Features

- Pinned bookmark folders as groups. A subfolder opens in a modal with navigation.
- Grid: you can move and resize panels (edit mode "✎").
- Bookmark management from the dashboard: add, edit, move (drag & drop), delete with "Undo".
- Page previews (optional): `og:image` before the first visit, a screenshot after a visit (not of login pages), a larger preview on mouse hover.
- Group view: cards, icons or list. Open a folder as a tab group.
- Quick search in bookmarks, and optionally in history, on any page: ⌘K (Windows: Ctrl+K). Change the shortcut in `chrome://extensions/shortcuts`.
- Search: default search engine (Google) and YouTube.
- Time, date, Slovak name days and public holidays.
- Widgets: Top Sites, weather, exchange rates (ECB), recently closed tabs, tasks.
- Background: gradients, your own image or URL; dimming and blur of panels.
- Optional settings sync through your Chrome account.

The details are in the [specification](docs/spec/newtab-dashboard.md).

## Requirements

- Node.js 22 or newer (see `.nvmrc`).
- Google Chrome or another Chromium-based browser.

## Getting started

1. Install the dependencies: `npm install`.
2. Start the development build: `npm run dev`.
3. In Chrome, open `chrome://extensions`.
4. Turn on **Developer mode**.
5. Click **Load unpacked**.
6. Select the `src/newtab-dashboard/dist` folder.
7. Open a new tab.

On the first open, Chrome asks if you want to keep the new tab change. Click **Keep it**.

## Commands

| Command | Result |
|---|---|
| `npm run dev` | Development build of the extension with automatic reload. |
| `npm run website` | Local preview of the website at `http://localhost:4321`. |
| `npm run build` | Production build of all services. |
| `npm run check` | Type check. |
| `npm test` | Unit tests. |
| `npm run package -w newtab-dashboard` | Build and zip for the Chrome Web Store into `src/newtab-dashboard/release/`. |
| `npm run icons -w newtab-dashboard` | Generates the icons again. |

## Permissions

| Permission | Why |
|---|---|
| `bookmarks` | Groups and bookmark management. |
| `topSites`, `sessions` | Top Sites and Recently closed widgets. |
| `favicon` | Site icons. |
| `storage`, `unlimitedStorage` | Settings, previews, background image. |
| `search` | Search with the default search engine. |
| `activeTab`, `scripting` | ⌘K search in the center of the current page. |
| `tabGroups` | Open a folder as a tab group. |
| `history` (optional) | History search in the ⌘K palette. |
| `tabs` (optional) | Titles of closed tabs. The extension requests it in the widget. |
| `<all_urls>` (optional) | Screenshots for previews. The extension requests it after you turn on previews. |

The details are in [docs/store/listing.md](docs/store/listing.md).
## Repository structure

```
chrome-dashboard/
├── CLAUDE.md            # instructions for AI agents
├── AGENTS.md -> CLAUDE.md
├── docs/                # LLM wiki: specification, ADRs, architecture
│   ├── index.md         # wiki entry point
│   ├── spec/
│   ├── adr/
│   ├── architecture/
│   ├── store/           # Chrome Web Store materials, privacy policy
│   └── triage/
└── src/
    ├── newtab-dashboard/  # Chrome extension (Vite + Svelte + TypeScript)
    └── website/           # static website supertab.softverse.space
```

CI runs in GitHub Actions (`.github/workflows/`). Azure Static Web Apps hosts the website (ADR-0027).

The next extension or service goes into a new folder in `src/`.

## Documentation

The project uses an LLM wiki in the [docs/](docs/index.md) folder. People and AI agents maintain it by the rules in [CLAUDE.md](CLAUDE.md).

## Technologies

Vite, Svelte 5, TypeScript, CRXJS, Vitest. The reasons are in [ADR-0002](docs/adr/0002-vite-svelte-typescript-crxjs.md).
