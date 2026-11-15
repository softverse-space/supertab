# Prehľad architektúry

## Časti extension `newtab-dashboard`

| Časť | Cesta | Úloha |
|---|---|---|
| Nová karta | `src/newtab/` | UI dashboardu (Svelte 5). |
| Popup | `src/popup/` | Cieľ skratky ⌘K. Rozhodne, kde sa hľadanie otvorí (ADR-0013, ADR-0015). |
| Overlay | `src/overlay/` | Hľadanie v strede bežnej stránky (iframe, ADR-0015). |
| Service worker | `src/background/` | Screenshoty pre náhľady (`previews.ts`), meranie aktívneho času (`screenTime.ts`, ADR-0020). Listenery sa registrujú synchrónne pri štarte. |
| Knižnica | `src/lib/` | Prístup k Chrome API a k úložiskám. UI nevolá Chrome API priamo. |

## Moduly v `src/lib/`

| Modul | Úloha |
|---|---|
| `settings.ts` | Model nastavení, predvolené hodnoty, migrácia (ADR-0006). Bez Chrome API. |
| `storage.ts` | Čítanie a zápis do `chrome.storage` (local alebo sync). |
| `state.svelte.ts` | Reaktívny stav: nastavenia, mapa priečinkov skupín (`folderIdOf`), signály zmien bookmarkov a náhľadov, stav UI, oznamy. |
| `actions.ts` | Akcie používateľa: pripnúť priečinok, pridať widget, odstrániť položku, export a import zálohy. |
| `backup.ts` | Formát súboru zálohy: vytvorenie, kontrola, data URL obrázka (ADR-0024). Bez Chrome API. |
| `bookmarks.ts` | Wrapper nad `chrome.bookmarks`. |
| `background.ts`, `idb.ts` | Pozadie a binárne dáta v IndexedDB. |
| `cache.ts`, `weather.ts`, `currency.ts` | Sieťové dáta widgetov a ich cache (ADR-0008). |
| `calendar.ts`, `downloads.ts` | Mriežka mesiaca a obsah kalendára podľa veľkosti; stav a formát stiahnutých súborov (ADR-0023). |
| `screenTime.ts` | Aktívny čas: denné záznamy v IndexedDB, súhrn pre widget (ADR-0020). Používa ho aj service worker. |
| `previews.ts` | Náhľady stránok: čítanie, zápis, oprávnenie (ADR-0004). Používa ho aj service worker. |
| `namedays.ts`, `holidays.ts`, `date.ts` | Meniny, sviatky, formát dátumu. |
| `favicon.ts`, `url.ts`, `search.ts` | Favicony, práca s URL, vyhľadávanie. |
| `i18n/` | Texty UI v slovenčine a angličtine, jazyk podľa prehliadača, `intlLocale` pre formát dátumu a čísel (ADR-0021). |

## Komponenty v `src/newtab/components/`

| Priečinok | Obsah |
|---|---|
| `groups/` | Skupina, dlaždice, modal priečinka. |
| `widgets/` | Widgety a `registry.ts` (zoznam dostupných widgetov). |
| `settings/` | Panel nastavení so záložkami, časti nastavení (`Section`), prepínač (`Toggle`), posuvník (`Slider`), výber priečinka, pozadie, záloha. |
| `ui/` | Spoločné prvky: Dialog, Panel, ContextMenu, Toasts, ConfirmDialog. |

## Úložiská

| Dáta | Úložisko | Dôvod |
|---|---|---|
| Bookmarky a priečinky | Chrome bookmarks | Jediný zdroj pravdy (ADR-0003). |
| Nastavenia, pripnuté skupiny, grid, úlohy | `chrome.storage.local` alebo `sync` | Malé dáta. Prístup len cez `lib/storage.ts`. |
| Cache počasia a kurzov | `chrome.storage.local` (`cache:*`) | Dáta zariadenia, nesynchronizujú sa. |
| Príznak sync, mapa `groupFolderIds` | `chrome.storage.local` | Dáta zariadenia (ADR-0009). |
| Pozadie, náhľady | IndexedDB | Veľké binárne dáta, `unlimitedStorage`. |
| Aktívny čas po dňoch | IndexedDB (`screenTime`) | Zápis každú minútu, 90 dní (ADR-0020). |
| Otvorený úsek merania | `chrome.storage.session` | Prežije ukončenie service workera (ADR-0020). |

## Tok dát pri otvorení novej karty

```
Chrome otvorí novú kartu
  → newtab/index.html → main.ts → App.svelte
  → lib/storage.ts: načíta pripnuté skupiny
  → lib/bookmarks.ts: načíta obsah priečinkov
  → vykreslenie (bez čakania na sieť)
  → potom: náhľady z IndexedDB, sieťové widgety
```

## Monorepo
Každá služba je samostatný npm workspace v `src/<názov>/` (ADR-0001).

## Skripty v `src/newtab-dashboard/scripts/`

| Skript | Úloha |
|---|---|
| `generate-icons.mjs` | Vygeneruje ikony do `public/icons/` (`npm run icons`). Bez závislostí. |
| `package.mjs` | Zabalí `dist/` do `release/newtab-dashboard-<verzia>.zip` (`npm run package`). Potrebuje príkaz `zip`. |
