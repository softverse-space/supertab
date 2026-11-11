# ADR-0004: Náhľady stránok cez screenshot pri návšteve

- **Stav:** Prijaté
- **Dátum:** 2026-11-11

## Kontext
Chrome nemá API, ktoré vráti náhľad stránky. `chrome.topSites` vracia len URL a názov. Iframe väčšina stránok blokuje (`X-Frame-Options`, CSP).

## Rozhodnutie
Service worker urobí screenshot cez `chrome.tabs.captureVisibleTab`, keď sa načíta stránka, ktorá je v bookmarkoch. Obrázok zmenší na cca 320×200 px a uloží do IndexedDB podľa URL. Bez náhľadu UI ukáže fallback dlaždicu (favicon). Funkcia je voliteľná. Oprávnenie `<all_urls>` je v `optional_host_permissions`.

## Zvážené možnosti
- Externá služba na screenshoty: posiela URL tretej strane (súkromie), nefunguje pre stránky za prihlásením.
- Len favicony: jednoduché, ale bez vizuálneho náhľadu.

## Dôsledky
- Náhľad vznikne až po prvej návšteve stránky.
- Náhľady sa nesynchronizujú medzi zariadeniami.
- Stránky za prihlásením ukážu to, čo videl používateľ (môže to byť prihlasovacia obrazovka).
