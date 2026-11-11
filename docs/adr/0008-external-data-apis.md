# ADR-0008: Externé dáta pre widgety bez API kľúča

- **Stav:** Prijaté
- **Dátum:** 2026-11-11

## Kontext
Widgety počasie a kurzy mien potrebujú dáta zo siete. Extension nesmie obsahovať tajné kľúče (kód extension je verejný) a nesmie spomaliť zobrazenie novej karty.

## Rozhodnutie
- **Počasie:** Open-Meteo (`api.open-meteo.com`, geokódovanie `geocoding-api.open-meteo.com`). Bez kľúča, CORS povolený. Cache 30 min.
- **Kurzy mien:** Frankfurter (`api.frankfurter.dev`), dáta Európskej centrálnej banky, základ EUR. Cache 6 h.
- Cache je v `chrome.storage.local` pod kľúčom `cache:<názov>` (`src/lib/cache.ts`). Bez siete widget ukáže staré dáta.
- Požiadavky idú priamo zo stránky novej karty. Extension na ne nepotrebuje host oprávnenia.

## Zvážené možnosti
- MET.no: vyžaduje identifikáciu klienta v hlavičke User-Agent, ktorú prehliadač nedovolí nastaviť.
- OpenWeatherMap: vyžaduje API kľúč.
- Národná banka Slovenska: kurzy sú rovnaké ako ECB, ale bez jednoduchého JSON API s CORS.

## Dôsledky
- Do služieb sa posielajú súradnice mesta. Iné dáta používateľa sa neposielajú. Toto treba uviesť v privacy policy.
- Ak služba prestane fungovať, treba ju vymeniť v jednom module (`weather.ts`, `currency.ts`).
