# ADR-0018: Vyhľadávacie pole sa mení na paletu

- **Stav:** Prijaté
- **Dátum:** 2026-11-11
- **Mení:** vyhľadávanie F6 (prepínač Google/YouTube v poli)

## Kontext
Na dashboarde boli dve hľadania: pole pod hodinami (Google/YouTube) a paleta ⌘K. Paleta vie viac (bookmarky, história, web). Pole bolo zbytočné.

## Rozhodnutie
- Pole pod hodinami je vstup do palety. Klik len nastaví kurzor. Prvý napísaný (alebo vložený) znak otvorí paletu s týmto textom. Kurzor je na konci textu, ďalšie písanie pokračuje v palete.
- **Animácia:** View Transitions API (`document.startViewTransition`). Pole a dialóg palety majú rovnaké `view-transition-name: search-box` (vždy len jeden z nich), takže Chrome plynule zmení tvar a polohu poľa na paletu. Esc a klik mimo palety ju zatvoria späť do poľa. Výber položky paletu zavrie bez animácie.
- Bez podpory View Transitions alebo pri `prefers-reduced-motion` sa paleta otvorí bez animácie.
- Prepínač Google/YouTube v poli zanikol. Sekcia **Web** v palete má riadky „Hľadať na webe“ (predvolený vyhľadávač) a „Hľadať na YouTube“, pre adresu „Otvoriť adresu“.
- Paleta má rovnaký vzhľad ako panely (sklo, šum, farba témy, zaoblenie `--radius`). Plachta za ňou je jemnejšia (14 % tmavá, rozmazanie 2 px). Overlay na webových stránkach má rovnaký štýl, jeho karta je takmer nepriehľadná, lebo iframe nevie rozmazať stránku za sebou.

## Dôsledky
- Otvárať a zatvárať paletu treba cez `ui.openPalette(text)` a `ui.closePalette(animate)`, nie priamo cez `ui.paletteOpen`.
- `src/lib/search.ts` (`search()`) dashboard už nepoužíva. Zostáva `asUrl()`.
