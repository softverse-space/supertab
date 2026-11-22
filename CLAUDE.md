# CLAUDE.md

Instructions for AI agents (Claude Code, Codex and others). `AGENTS.md` is a symlink to this file. Edit only `CLAUDE.md`.

## Project

Monorepo for a personal Chrome dashboard. The first service is the Chrome extension `src/newtab-dashboard`, which replaces the new tab page.

## Structure

| Path | Content |
|---|---|
| `docs/` | LLM wiki: the knowledge base of the project. Start at `docs/index.md`. |
| `src/<service>/` | One independent service or extension. Each has its own `package.json` and `README.md`. |
| `src/newtab-dashboard/` | Chrome extension (MV3): Vite + Svelte 5 + TypeScript + CRXJS. |
| `src/website/` | Static website `supertab.softverse.space`: landing page and privacy policy (ADR-0027). |
| `.github/workflows/` | CI (`ci.yml`) and website deployment (`website.yml`). |

Add a new extension or service as a new folder `src/<name>/`. The root `package.json` finds it through npm workspaces (`src/*`).

## Commands

Run them in the repository root.

- `npm install`: installs the dependencies of all services.
- `npm run dev`: runs the development build of the extension into `src/newtab-dashboard/dist/`.
- `npm run website`: local preview of the website at `http://localhost:4321`.
- `npm run build`: builds all services.
- `npm run check`: type check.
- `npm test`: unit tests.
- `npm run package -w newtab-dashboard`: zip for the Chrome Web Store.
- `npm run store-assets -w newtab-dashboard`: images for the Chrome Web Store (ADR-0026).

Before you finish a task, run `npm run check`, `npm test` and `npm run build`. All three must pass.

## LLM wiki (`docs/`): mandatory rules

The wiki is the single source of truth for requirements and decisions. The agent keeps it consistent.

1. **Before you start**, read `docs/index.md` and the pages that relate to the task.
2. **Record a new architecture or technology decision** as an ADR in `docs/adr/` from `docs/adr/0000-template.md`. Add it to the list in `docs/adr/README.md`.
3. **Do not change an accepted ADR.** If a decision changes, write a new ADR and mark the old one `Superseded by ADR-XXXX`.
4. **Record a requirement change** in the specification in `docs/spec/`. The code and the specification must agree.
5. **Add each new wiki page** to `docs/index.md`. A page without a link in the index does not exist.
6. **Record each wiki change** as one line in `docs/log.md` (date, what, why).
7. **Add each new term** to `docs/glossary.md`. Always use the same term for the same thing.
8. **Report a conflict** between the code and the wiki to the user. Do not fix it silently.

## Language

- Documentation (`docs/`, all `README.md` files, `CLAUDE.md`): native English in the style of ASD STE100 (short sentences, one term for one thing). Do not write documentation in Slovak (ADR-0028).
- Code, identifiers, code comments, commit messages: English.
- UI texts of the extension: Slovak and English (ADR-0021). Write them only through `t` from `$lib/i18n`. Add each new text to both `src/lib/i18n/sk.ts` and `en.ts`. Take the date and number format from `intlLocale`, not `'sk-SK'`.
- Store texts in `docs/store/listing.md` and the website have English and Slovak versions. The Slovak versions are content, not documentation.

## Chrome extension rules

- Manifest V3 only. No remotely loaded code (Chrome Web Store requirement).
- Keep permissions to a minimum. Justify each new permission in an ADR. Broad access (`<all_urls>`) belongs in `optional_host_permissions`.
- Chrome bookmarks are the only data source for groups (ADR-0003). The extension does not store a copy of the bookmarks.
- Read and write settings only through `src/newtab-dashboard/src/lib/storage.ts` and `settings.update()`.
- Get the folder ID of a group with `folderIdOf(item)`, never directly from `item.folderId` (ADR-0009).
- Show a page favicon only with the `Favicon.svelte` component (it has a fallback letter), not directly with `<img src={faviconUrl(…)}>`.
- Use icons only from `@lucide/svelte` (`import X from '@lucide/svelte/icons/x'`). Do not use Unicode or emoji icons (ADR-0011).
- Write UI sizes in `rem` or `calc(N px * var(--s))`, so that the interface size works (ADR-0017).
- Write colors only with the tokens from `src/newtab/app.css` (light and dark mode, ADR-0010). Do not hard-code colors.
- Write font sizes below 0.8rem only with the tokens `--fs-xs` and `--fs-2xs` (min. 11 px, ADR-0029). Do not remove the focus outline without a visible replacement.
- Add each new HTML page that the manifest does not reference directly (for example `web_accessible_resources`) to `build.rollupOptions.input` in `vite.config.ts`. Otherwise CRXJS copies it unbuilt.
- Do not write `-webkit-backdrop-filter`. The CSS minifier then drops the standard `backdrop-filter`, and the blur does not work in Chrome.
- Open and close the palette only with `ui.openPalette()` and `ui.closePalette()` (animation, ADR-0018).
- Popovers and `<dialog>` are in the top layer. An element that must be above a modal (menu, notices) must be a popover.
- Images (background, previews) belong in IndexedDB, not in `chrome.storage`.
- The new tab must show immediately. Load network data only after the first render.
- Svelte 5: use runes (`$state`, `$derived`, `$effect`, `$props`), not the old `export let` syntax.

## Git

- Branches: `feature/<short-description>`, `fix/<short-description>`.
- Commit messages in English, in the imperative: `Add pinned group modal`.
- Remote: the private `softverse-space/supertab` on GitHub. Merge changes into `main` through a PR. CI must pass (ADR-0027).
- Change the privacy policy in `docs/store/privacy-policy.md` and in `src/website/public/` (EN and SK) together.
