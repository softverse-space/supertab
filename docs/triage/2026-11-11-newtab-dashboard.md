# Úvodná triáž: Newtab Dashboard (2026-11-11)

Podklad z úvodnej diskusie. Platné požiadavky sú v [špecifikácii](../spec/newtab-dashboard.md).

## Záver
Všetky požiadavky sa dajú realizovať ako Chrome extension (MV3). Najväčšie riziko sú náhľady stránok (ADR-0004).

## Uskutočniteľnosť

| Požiadavka | Stav | Riešenie |
|---|---|---|
| Vlastná nová karta | áno | `chrome_url_overrides.newtab` |
| Skupiny z bookmarkov | áno | `chrome.bookmarks` |
| Rozmazané pozadie skupiny | áno | CSS `backdrop-filter` |
| Náhľady stránok | čiastočne | screenshot pri návšteve, fallback favicon |
| Veľkosť skupiny na gride | áno | `gridstack.js` |
| Top Sites | áno | `chrome.topSites` + `_favicon` |
| Vyhľadávanie Google a YouTube | áno | `chrome.search` + URL YouTube |
| Zmena pozadia | áno | IndexedDB |
| Dátum a meniny | áno | statická tabuľka |

## Rozhodnutia používateľa
1. Žiadne automatické pripnutie. Používateľ pripne vybraný priečinok, aj podpriečinok.
2. Podpriečinok v skupine sa zobrazí ako dlaždica. Klik otvorí modal.
3. Bookmarky sa dajú spravovať z dashboardu (aj vymazať).
4. Inštalácia zatiaľ „unpacked“, kód pripravený na Web Store.
5. Synchronizácia medzi zariadeniami až v neskoršej fáze.

## Riziká
- Náhľady potrebujú `<all_urls>` a vzniknú až po návšteve stránky.
- Fokus novej karty má adresný riadok.
- Chrome sa pri inštalácii raz opýta na zmenu novej karty.
- Limity `chrome.storage` (sync 100 KB, local 10 MB): obrázky patria do IndexedDB.
