# ADR-0002: Vite + Svelte 5 + TypeScript + CRXJS

- **Status:** Accepted
- **Date:** 2026-11-11

## Context
The new tab opens very often. The UI must start fast and the bundle must be small. The Chrome APIs need exact types.

## Decision
- **Vite 8:** development and build.
- **CRXJS (`@crxjs/vite-plugin` 3):** creates the extension from `manifest.config.ts` and reloads the extension automatically in dev mode.
- **Svelte 5 (runes):** a compiled UI framework without a runtime library.
- **TypeScript 6:** type checking, `@types/chrome`.
- **Vitest:** unit tests.

## Considered options
- React: a larger ecosystem, but a larger bundle and more boilerplate.
- Vanilla TS + Lit: small, but slower UI development.
- TypeScript 7: `svelte-check` does not support it yet.

## Consequences
UI code uses runes (`$state`, `$derived`). We can move to TypeScript 7 when `svelte-check` supports it.
