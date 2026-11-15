# newtab-dashboard

Chrome extension (Manifest V3), ktorá nahradí stránku novej karty osobným dashboardom.

Špecifikácia: [docs/spec/newtab-dashboard.md](../../docs/spec/newtab-dashboard.md).

## Príkazy

Spustite príkazy v tomto priečinku, alebo v koreni repozitára s prepínačom `-w newtab-dashboard`.

| Príkaz | Výsledok |
|---|---|
| `npm run dev` | Vývojový build do `dist/` s automatickým obnovením. |
| `npm run build` | Produkčný build do `dist/`. |
| `npm run check` | Kontrola typov (TypeScript a Svelte). |
| `npm test` | Unit testy (Vitest). |
| `npm run package` | Build a zip pre Chrome Web Store do `release/`. |
| `npm run store-assets` | Screenshoty a promo obrázky pre Chrome Web Store do `release/store/` (ADR-0026). |
| `npm run icons` | Vygeneruje ikony do `public/icons/`. |

## Štruktúra

| Cesta | Obsah |
|---|---|
| `manifest.config.ts` | Manifest extension (oprávnenia, nová karta, service worker). |
| `src/newtab/` | UI novej karty (Svelte). |
| `src/background/` | Service worker. |
| `src/lib/` | Zdieľaná logika: bookmarky, nastavenia, vyhľadávanie, dátum, meniny. |
| `public/` | Statické súbory (ikony). |
| `scripts/` | Generovanie ikon a balenie pre Web Store. |
