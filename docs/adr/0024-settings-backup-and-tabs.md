# ADR-0024: Záloha nastavení do súboru a záložky v nastaveniach

- **Stav:** Prijaté
- **Dátum:** 2026-11-12

## Kontext
Používateľ chce preniesť rovnaký setup do iného prehliadača alebo ho obnoviť po preinštalovaní. Synchronizácia (ADR-0009) to rieši len v rovnakom účte Chrome a bez vlastného obrázka pozadia.

Panel nastavení bol jeden dlhý zoznam 7 sekcií. Vzhľad a pozadie boli oddelené, hoci patria k sebe. Funkcie s povolením boli medzi vzhľadom a obsahom.

## Rozhodnutie
1. **Export:** extension uloží súbor JSON cez `<a download>`. Netreba nové oprávnenie.
2. **Formát:** `{ format: 'supertab-dashboard-backup', version: 1, exportedAt, appVersion, settings, todos, backgroundImage? }`. `settings` je celý model `Settings` (ADR-0006). Vlastný obrázok je data URL.
3. **Import:** `parseBackup` overí `format` a `version`. `settings` prejde cez `migrateSettings`. Import potom nahradí nastavenia cez `settings.update()` a úlohy cez `storage.ts`.
4. **Priečinky skupín:** import nájde priečinok podľa `folderPath` (ADR-0009). ID z iného zariadenia platí, len keď sa zhoduje aj cesta. Inak má skupina prázdne `folderId` a ukáže stav „chýba“. `resolveGroupFolders` ju neskôr nájde podľa cesty.
5. **Mimo zálohy:** bookmarky (ADR-0003), náhľady, aktívny čas, cache, príznak synchronizácie, mapa `groupFolderIds` a povolenia. Sú to dáta zariadenia alebo ich vlastní Chrome.
6. **Panel nastavení:** 4 záložky: Obsah, Vzhľad, Funkcie, Dáta. Každá časť je karta (`Section.svelte`). Prepínače (`Toggle.svelte`) a posuvníky (`Slider.svelte`) sú spoločné komponenty.

## Zvážené možnosti
- Záloha bez vlastného obrázka: malý súbor, ale setup nie je rovnaký. Zamietnuté.
- Záloha aj s náhľadmi a aktívnym časom: veľký súbor, a ide o dáta zariadenia. Zamietnuté.
- Oprávnenie `downloads` pre `chrome.downloads.download`: zbytočné, `<a download>` stačí.
- Nastavenia ako akordeón namiesto záložiek: stále dlhý zoznam. Zamietnuté.

## Dôsledky
- Súbor s vlastným obrázkom môže mať až ~27 MB (obrázok má najviac 20 MB).
- Pri zapnutej synchronizácii import zapíše do `storage.sync`. Platia limity sync (8 KB na položku).
- Nová verzia formátu musí zvýšiť `version`. Staršia extension novší súbor odmietne.
