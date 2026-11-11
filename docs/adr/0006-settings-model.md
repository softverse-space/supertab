# ADR-0006: Model nastavení a jednotný grid

- **Stav:** Prijaté
- **Dátum:** 2026-11-11

## Kontext
Na dashboarde sú skupiny bookmarkov aj widgety (Top Sites, počasie…). Používateľ chce meniť ich polohu a veľkosť na jednom gride.

## Rozhodnutie
- Nastavenia sú jeden objekt `Settings` (`src/lib/settings.ts`).
- Skupiny aj widgety sú položky v jednom zozname `items`. Položka má `kind: 'group' | 'widget'` a polohu `grid: { x, y, w, h }`.
- Grid má 12 stĺpcov, riadok má 80 px.
- Skupina ukladá `folderId` a `folderPath` (pole názvov priečinkov od najvyššej úrovne).
- `migrateSettings()` doplní predvolené hodnoty a vyhodí neplatné položky. Pri zmene modelu treba zvýšiť `version` a doplniť migráciu.
- UI zapisuje nastavenia cez `settings.update()` s oneskorením 400 ms. `storage.sync` má limit zápisov.
- Zmeny z iných kariet prichádzajú cez `chrome.storage.onChanged`.

## Zvážené možnosti
- Oddelené zoznamy pre skupiny a widgety: zložitejší grid, dve miesta pre polohu.

## Dôsledky
Nový widget = nový `WidgetType`, záznam vo `WIDGET_DEFAULTS` a komponent v `widgets/registry.ts`.
