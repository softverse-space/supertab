# Prehľad architektúry

## Časti extension `newtab-dashboard`

| Časť | Cesta | Úloha |
|---|---|---|
| Nová karta | `src/newtab/` | UI dashboardu (Svelte 5). |
| Service worker | `src/background/` | Udalosti na pozadí: screenshoty (náhľady), udalosti bookmarkov. |
| Knižnica | `src/lib/` | Prístup k Chrome API a k úložiskám. UI nevolá Chrome API priamo. |

## Úložiská

| Dáta | Úložisko | Dôvod |
|---|---|---|
| Bookmarky a priečinky | Chrome bookmarks | Jediný zdroj pravdy (ADR-0003). |
| Nastavenia, pripnuté skupiny, grid | `chrome.storage.local` (neskôr `sync`) | Malé dáta. Prístup len cez `lib/storage.ts`. |
| Pozadie, náhľady | IndexedDB | Veľké binárne dáta, `unlimitedStorage`. |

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
