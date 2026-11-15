# ADR-0028: Documentation in English

- **Status:** Accepted
- **Date:** 2026-11-15

## Context
The wiki, the README files and `CLAUDE.md` were in Slovak. The repository is now on GitHub, and the product targets an international audience through the Chrome Web Store. Code, comments and commit messages were already in English. Two languages in one repository made the terms inconsistent.

## Decision
1. All documentation is in native English: `docs/`, all `README.md` files and `CLAUDE.md`.
2. The style stays ASD STE100: short sentences, active voice, one term for one thing.
3. The existing pages, including accepted ADRs, are translated. The translation does not change any decision.
4. Slovak stays only where it is content: the Slovak UI texts (`sk.ts`), the Slovak store texts in `docs/store/listing.md` and the Slovak pages of the website.

## Considered options
- Keep Slovak documentation: familiar to the author, but it mixes languages with the code and limits other contributors.
- English for new pages only: less work, but the wiki would have two languages for a long time.

## Consequences
- Agents write all new documentation in English (`CLAUDE.md`, section Language).
- The glossary maps the English terms to the UI. The Slovak UI labels are in `sk.ts`.
