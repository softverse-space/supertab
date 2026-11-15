# ADR-0023: Widgety Stiahnuté súbory a Kalendár

- **Stav:** Prijaté
- **Dátum:** 2026-11-12

## Kontext
Používateľ chce dva nové widgety:

- **Stiahnuté súbory:** posledné stiahnuté súbory s možnosťou ich otvoriť.
- **Kalendár:** prehľadný mesačný a ročný pohľad. Udalosti (napr. Google Calendar) prídu neskôr.

Chrome dáva zoznam stiahnutých súborov len cez `chrome.downloads`. Oprávnenie `downloads` má varovanie pri inštalácii („Spravovať stiahnuté súbory“). Otvorenie súboru (`chrome.downloads.open`) potrebuje navyše `downloads.open`.

## Rozhodnutie
### Stiahnuté súbory
1. `downloads` a `downloads.open` sú **voliteľné** oprávnenia. Widget ich vypýta tlačidlom „Povoliť“. Inštalácia tak nemá nové varovanie.
2. Widget ukáže najviac 15 posledných sťahovaní (`chrome.downloads.search`, zoradené od najnovšieho). Sťahovania z anonymného okna nezobrazí (ADR-0022).
3. Klik na hotový súbor ho otvorí. Akcie v riadku: ukázať v priečinku, odstrániť zo zoznamu (súbor zostane na disku), pri sťahovaní pozastaviť, pokračovať a zrušiť.
4. Hlavička: otvoriť priečinok Stiahnuté a stránku `chrome://downloads`.
5. Widget nič neukladá. Ikony súborov dáva systém cez `chrome.downloads.getFileIcon`.
6. Chrome neposiela udalosť pri prijatých bajtoch. Počas sťahovania widget obnoví zoznam každú sekundu.

### Kalendár
1. Pohľady **Mesiac** a **Rok**. Prepínač je v hlavičke widgetu. Zvolený pohľad je v nastaveniach (`settings.calendar.view`).
2. Šípky posúvajú mesiac alebo rok. Tlačidlo „Dnes“ sa vráti na aktuálny mesiac. Klik na mesiac v ročnom pohľade otvorí mesačný pohľad.
3. Obsah podľa veľkosti panela (`calendarLayout()`):
   - mesačný pohľad: čísla týždňov (ISO 8601) od šírky 300 px, zoznam sviatkov mesiaca od výšky 360 px,
   - ročný pohľad: 1, 2, 3, 4 alebo 6 mesiacov v riadku podľa šírky.
4. Prvý deň týždňa určuje jazyk prehliadača (`Intl.Locale`). Ak ho prehliadač nepozná, je to pondelok.
5. Sviatky SR (`src/lib/holidays.ts`) sú vyznačené farbou témy a bodkou.
6. Mesačný pohľad má vždy 6 riadkov. Výška mriežky sa medzi mesiacmi nemení.

## Zvážené možnosti
- `downloads` ako povinné oprávnenie: jednoduchšie, ale varovanie pri inštalácii pre všetkých používateľov. Zamietnuté.
- Bez `downloads.open`, klik len ukáže súbor v priečinku: o jedno oprávnenie menej, ale horšie použitie. Zamietnuté. Oprávnenie je voliteľné.
- Pohľad kalendára len podľa veľkosti panela, bez prepínača: menej ovládania, ale používateľ nemôže mať ročný pohľad v malom paneli. Zamietnuté.
- Pohľad kalendára len v pamäti stránky: nová karta by vždy začala mesiacom. Zamietnuté.

## Dôsledky
- Chrome Web Store: zdôvodniť `downloads` a `downloads.open` v podkladoch (`docs/store/listing.md`).
- Kalendár nepotrebuje oprávnenie ani sieť.
- Udalosti v kalendári treba doplniť neskôr. `monthWeeks()` vracia dni ako objekty, udalosti sa dajú pridať ako ďalšie pole.
- Sviatky sú len slovenské, aj pri anglickom rozhraní.
