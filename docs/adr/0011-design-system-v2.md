# ADR-0011: Dizajn v2: farba z pozadia, ikony Lucide, štýl Chrome

- **Stav:** Prijaté
- **Dátum:** 2026-11-11

## Kontext
Prvá verzia pôsobila amatérsky: unicode a emoji ikony, panely bez vzťahu k pozadiu, slabý kontrast pri svetlých fotkách, pásikovanie v rozmazaní, ostro orezaný obsah panelov, Top Sites ako veľký prázdny panel. Cieľ: vzhľad, ktorý ladí s Chrome (Material 3, „Customize Chrome“) a s pozadím.

## Rozhodnutie
- **Farba z pozadia (ako Material You).** `src/lib/colors.ts` zistí dominantný odtieň pozadia (canvas 32×20, priemer vážený sýtosťou). Panely majú jemný tint tohto odtieňa. Accent sa prichytí k najbližšiemu „čistému“ odtieňu, aby nevznikla olivová alebo hnedá. Používateľ môže zvoliť aj neutrálnu farbu alebo 8 predvolieb ako v Chrome (`Settings.appearance.accent`).
- **Bez prebliknutia farieb.** Vypočítané tokeny sú v `localStorage` (`themeVars`) a `theme-init.js` ich nastaví pred štartom aplikácie.
- **Ikony:** `@lucide/svelte` (ISC), import po jednej ikone (`@lucide/svelte/icons/<názov>`). Unicode a emoji ikony sú zakázané. Ikony počasia sú tiež z Lucide (`WeatherIcon.svelte`).
- **Vyhľadávanie:** plný „pill“ ako v Chrome (52 px), lupa vľavo, prepínač vyhľadávača cez favicon Google a YouTube. Text, ktorý vyzerá ako adresa, sa otvorí ako URL.
- **Hodiny:** tenké písmo (250), tabulárne číslice, vždy biele. Jemná tmavá vinetácia za hodinami drží kontrast aj na svetlej fotke.
- **Top Sites:** bez rámu, priamo na pozadí, vycentrované, ako skratky v Chrome.
- **Panely:** jemný šum proti pásikovaniu, svetlá horná hrana, `saturate(130%)`. Obsah sa na okraji, kde pokračuje, jemne stratí (`scrollFade`).
- **Karty bez náhľadu:** favicon v „app icon“ (56 px), nie zväčšený favicon na farebnej ploche.
- **Nedávno zatvorené:** skryje interné stránky a karty bez názvu.

## Dôsledky
- Fotky z Unsplash sa načítavajú s `crossOrigin="anonymous"`, aby sa dala prečítať ich farba. Pri vlastnej URL bez CORS sa použije neutrálna farba.
- Nový komponent používa tokeny a ikony Lucide. Výnimky treba zdôvodniť v ADR.
