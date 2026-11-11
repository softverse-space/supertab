# ADR-0003: Bookmarky Chrome ako jediný zdroj dát

- **Stav:** Prijaté
- **Dátum:** 2026-11-11

## Kontext
Skupiny dashboardu ukazujú bookmarky. Používateľ chce bookmarky spravovať aj z dashboardu.

## Rozhodnutie
Extension neukladá kópiu bookmarkov. Číta a zapisuje ich cez `chrome.bookmarks`. Extension si ukladá len pripnuté priečinky (`folderId`, `folderPath`) a ich polohu na gride. Zmeny mimo dashboardu sleduje cez udalosti `chrome.bookmarks.on*`.

## Zvážené možnosti
- Vlastná databáza odkazov: nezávislosť od Chrome, ale duplicitné dáta a strata synchronizácie bookmarkov Chrome.

## Dôsledky
- Bookmarky sa synchronizujú cez účet Chrome bez ďalšej práce.
- ID bookmarkov sú na každom zariadení iné. Pre sync nastavení slúži `folderPath` ako náhradný kľúč.
- Obnovený bookmark („Vrátiť späť“) dostane nové ID. Náhľady sú preto uložené podľa URL.
