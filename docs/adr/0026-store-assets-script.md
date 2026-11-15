# ADR-0026: Obrázky pre Chrome Web Store zo skriptu

- **Stav:** Prijaté
- **Dátum:** 2026-11-13

## Kontext
Záznam v obchode potrebuje screenshoty 1280×800, malú dlaždicu 440×280 a voliteľne veľkú dlaždicu 1400×560, v angličtine aj slovenčine. Ručné screenshoty by ukázali súkromné bookmarky autora. Pri každej zmene UI by ich bolo treba robiť znova.

## Rozhodnutie
- `scripts/store/screenshots.mjs` spustí zostavenú extension v čistom profile Chromia cez Playwright. Vytvorí ukážkové bookmarky a nastavenia, navštívi verejné stránky kvôli faviconom a urobí 5 scén v rozlíšení 2560×1600.
- Top Sites skript nahradí pevným zoznamom (`addInitScript`), aby rad nezávisel od histórie profilu.
- `scripts/store/compose.mjs` z nich urobí finálne obrázky s nadpisom a podnadpisom (HTML vykreslené cez Playwright).
- `npm run store-assets -w newtab-dashboard` spustí oba skripty pre `en` aj `sk`. Výstup je v `release/store/` (nie je v gite).
- `playwright` je vývojová závislosť. Do balíčka extension sa nedostane.

## Zvážené možnosti
- Ručné screenshoty: rýchle raz, ale súkromné dáta a veľa práce pri každej verzii.
- Falošné `chrome` API vo Vite: bez siete, ale veľa kódu a riziko, že obrázok ukáže niečo iné ako skutočná extension.
- Skutočná extension v Playwright (vybraté): obrázky zodpovedajú realite, stačí ukážkové dáta.

## Dôsledky
- Skript potrebuje sieť (favicony, počasie, fotky Unsplash). Výsledok sa môže mierne líšiť podľa dňa a počasia.
- Potrebuje Chromium z Playwright (`npx playwright install chromium`) alebo cestu v `PLAYWRIGHT_CHROMIUM`.
- Pred nahratím obrázky skontrolujte očami.
