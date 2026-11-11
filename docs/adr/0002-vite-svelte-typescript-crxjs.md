# ADR-0002: Vite + Svelte 5 + TypeScript + CRXJS

- **Stav:** Prijaté
- **Dátum:** 2026-11-11

## Kontext
Nová karta sa otvára veľmi často. UI musí štartovať rýchlo a bundle musí byť malý. Chrome API potrebujú presné typy.

## Rozhodnutie
- **Vite 8:** vývoj a build.
- **CRXJS (`@crxjs/vite-plugin` 3):** z `manifest.config.ts` vytvorí extension, v dev režime obnovuje extension automaticky.
- **Svelte 5 (runes):** kompilovaný UI framework bez runtime knižnice.
- **TypeScript 6:** typová kontrola, `@types/chrome`.
- **Vitest:** unit testy.

## Zvážené možnosti
- React: väčší ekosystém, ale väčší bundle a viac boilerplate.
- Vanilla TS + Lit: malé, ale pomalší vývoj UI.
- TypeScript 7: `svelte-check` ho zatiaľ nepodporuje.

## Dôsledky
UI kód používa runes (`$state`, `$derived`). Prechod na TypeScript 7 je možný, keď ho podporí `svelte-check`.
