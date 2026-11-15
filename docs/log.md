# Wiki change log

One line for each change. The newest is at the top. Format: `YYYY-MM-DD | page | what and why`.

- 2026-11-15 | store/privacy-policy, store/listing | Contact address info@softverse.sk, required by the Chrome Web Store and the privacy policy.
- 2026-11-15 | src/website/README | Full product page in EN and SK from one template, with the store screenshots, so that users see all features and settings before they install.
- 2026-11-15 | whole wiki, README files, CLAUDE.md, ADR-0028 | Translate all documentation into English, so that the repository has one documentation language with the code.
- 2026-11-15 | src/website/README, CLAUDE.md | Local website preview (`npm run website`) and an Azure preview for each pull request that changes the website.
- 2026-11-15 | ADR-0027, CLAUDE.md, store/, README | Repository on GitHub, CI through GitHub Actions and the `supertab.softverse.space` site with the privacy policy, which the Chrome Web Store requires at a public URL.
- 2026-11-13 | ADR-0026, store/listing, store/monetization, index | Store materials: EN and SK description, images from a script with sample data, terms for a paid version.
- 2026-11-13 | ADR-0025, spec F5 F6 F8 F9, glossary | Header layout: Top left, Center, One line or Custom (clock and search as widgets). Top Sites only as icons in 1 row, in the same tile as a bookmark in the Icons view. Panels start higher.
- 2026-11-12 | ADR-0024, spec F7 F10 F12 F13, architecture, glossary, store/privacy-policy | Backup export and import to JSON, so that the user can move the same setup. Settings in 4 tabs, because the long list was hard to read.
- 2026-11-12 | ADR-0023, spec F9, store/, glossary, architecture | Downloads widget (optional `downloads`, `downloads.open`) and Calendar widget (month and year view).
- 2026-11-12 | ADR-0022, spec, store/, glossary | Review before version 1.0: dynamic URL for web accessible resources, no measurement in incognito windows, og:image limits, settings validation. Chrome 130+.
- 2026-11-11 | spec, index, store/ | New extension name: SuperTab Dashboard (by Softverse). The old name was too general.
- 2026-11-11 | ADR-0021, spec F8 F11, architecture, glossary, CLAUDE.md | Localization: UI in Slovak or English by the browser language.
- 2026-11-11 | ADR-0020, spec F9, glossary, architecture, store/ | Time online widget: active time measurement by site, `idle` and `alarms` permissions.
- 2026-11-11 | ADR-0019, spec F9, glossary | Weather widget v2: content by panel size, hourly forecast, 7 days, sun path and weather colors.
- 2026-11-11 | ADR-0018, spec F6, CLAUDE.md | The search field changes into the palette with an animation; YouTube in the Web section; matching palette look and a softer backdrop.
- 2026-11-11 | spec F3 | More compact panel header: a low group with icons shows the page names.
- 2026-11-11 | ADR-0017, spec F3 F7, CLAUDE.md | More compact dashboard: 14-column grid with migration, interface size, smaller gaps.
- 2026-11-11 | ADR-0016 | Fix: ⌘K on the dashboard sometimes opened the popup. The tab ID identifies the dashboard, not the URL and focus.
- 2026-11-11 | spec F1 | Web row in the palette: open an address or search the web in a new tab.
- 2026-11-11 | spec F5, CLAUDE.md | Favicon with a fallback domain letter; `_favicon/*` in web_accessible_resources.
- 2026-11-11 | ADR-0015, spec F1, store/, architecture, README, CLAUDE.md | ⌘K search in the center of the page (overlay), an empty palette shows recent items.
- 2026-11-11 | ADR-0014, spec F1, store/, README | Browsing history in the search palette (optional `history` permission).
- 2026-11-11 | spec F1, glossary | Group color: a custom tint of the bookmark panel.
- 2026-11-11 | ADR-0013, spec F1, architecture, store/, README | Global ⌘K shortcut: bookmark search on every page through a popup.
- 2026-11-11 | ADR-0012, spec F1 F2 F4, store/, README | Previews v2 (og:image, no login pages, 640×400, hover) and bookmarks (views, ⌘K, tab groups, shorter names, better drag & drop).
- 2026-11-11 | ADR-0011, spec F5 F6 F7, CLAUDE.md | Design v2: color from the background, Lucide icons, Chrome-style search and Top Sites.
- 2026-11-11 | spec, ADR-0007 | Calm tab opening: no grid animation, fade-in of the grid, background and previews.
- 2026-11-11 | ADR-0010, spec F7, privacy policy, CLAUDE.md | Light, dark and system mode; 22 Unsplash photos for the background.
- 2026-11-11 | spec F7, CLAUDE.md | Appearance settings, new card shape, hidden scrollbars. Blur fix (the minifier dropped `backdrop-filter`).
- 2026-11-11 | ADR-0009, spec F10, store/, architecture, glossary, index | Phase 5 done: sync, folder IDs on the device, icons, package, Web Store materials.
- 2026-11-11 | spec F7 and F9, ADR-0005, ADR-0008, architecture | Phase 4 done: weather, exchange rates, recently closed and tasks widgets; optional `tabs` permission.
- 2026-11-11 | spec F4, architecture | Phase 3 done: page previews, optional permission, capture rules.
- 2026-11-11 | spec, ADR-0007, glossary | Phase 2 done: gridstack, edit mode, bookmark management and drag & drop rules.
- 2026-11-11 | spec, architecture, ADR-0006 | Phase 1 done: settings model, modules and components, name days and public holidays.
- 2026-11-11 | whole wiki | Creation of the wiki, the specification, ADR 0001–0005 and the triage from the initial discussion.
