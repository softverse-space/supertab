# ADR-0015: Hľadanie ⌘K v strede stránky (overlay)

- **Stav:** Prijaté
- **Dátum:** 2026-11-11
- **Dopĺňa:** ADR-0013

## Kontext
Popup extension Chrome vždy ukotví k ikone extension v pravom hornom rohu a je malý. Používateľ chce hľadanie v strede okna, ako Spotlight.

## Rozhodnutie
- Skratka ⌘K ďalej otvorí popup (`_execute_action`). Popup je na začiatku neviditeľný a rozhodne:
  1. **Dashboard je viditeľná karta:** otvorí paletu v dashboarde a zavrie sa.
  2. **Bežná stránka:** cez `chrome.scripting.executeScript` vloží do stránky overlay a zavrie sa.
  3. **Stránka, kam Chrome skripty nepustí** (`chrome://`, Chrome Web Store, prehliadač PDF): zostane ako popup s paletou.
- Overlay (`mountOverlay` v `src/lib/overlay.ts`) pridá do stránky element so zatvoreným shadow DOM. V ňom je rozmazané pozadie a priehľadný iframe so stránkou extension `src/overlay/index.html`. Tá ukáže kartu s paletou (`PaletteView`) v strede, 16 % od vrchu.
- Iframe má rovnakú `color-scheme` ako téma extension. Inak by ho Chrome vykreslil s nepriehľadným pozadím.
- Zatvorenie: Esc, klik mimo karty alebo znova ⌘K. Iframe pošle stránke správu `ntd-overlay-close` a stránka overí, že prišla z tohto iframe.
- Oprávnenia `activeTab` a `scripting`: prístup len ku karte, na ktorej používateľ stlačil skratku alebo klikol na ikonu. Bez varovania pri inštalácii.
- `src/overlay/index.html` je vo `web_accessible_resources`. Je to aj v `build.rollupOptions.input` vo `vite.config.ts`, inak ho CRXJS skopíruje nezostavený.

## Zvážené možnosti
- Samostatné okno (`chrome.windows.create`, typ popup) v strede: má titulok okna a pôsobí ako cudzia aplikácia.
- Stály content script na všetkých stránkach: potrebuje prístup ku všetkým stránkam a varovanie pri inštalácii.

## Dôsledky
- Pri vložení overlay popup na zlomok sekundy existuje, ale je neviditeľný.
- Stránka vidí element `#newtab-dashboard-search`. Obsah palety je v iframe extension, stránka ho nečíta.
- Pri prázdnom poli paleta ukáže naposledy pridané bookmarky a nedávno navštívené stránky.
