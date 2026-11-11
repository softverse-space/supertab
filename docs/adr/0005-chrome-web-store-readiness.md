# ADR-0005: Pripravenosť na Chrome Web Store

- **Stav:** Prijaté
- **Dátum:** 2026-11-11

## Kontext
Teraz stačí inštalácia „unpacked“. Neskôr môže extension ísť do Chrome Web Store.

## Rozhodnutie
Od začiatku dodržiavame pravidlá Web Store:
- Manifest V3, žiadny vzdialene načítaný kód.
- Minimálne oprávnenia. `<all_urls>` (náhľady) a `tabs` (nedávno zatvorené karty) sú voliteľné. Extension ich vypýta za behu po akcii používateľa.
- Vyhľadávanie Google cez `chrome.search` (rešpektuje predvolený vyhľadávač).
- Jeden jasný účel: dashboard novej karty.

## Dôsledky
Pred zverejnením treba doplniť ikony (16, 48, 128 px), privacy policy, popis a screenshoty do obchodu. Vývojársky účet stojí jednorazovo 5 USD.
