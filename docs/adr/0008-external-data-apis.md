# ADR-0008: External data for widgets without an API key

- **Status:** Accepted
- **Date:** 2026-11-11

## Context
The weather and exchange rate widgets need data from the network. The extension must not contain secret keys (the extension code is public). It must not slow down the display of the new tab.

## Decision
- **Weather:** Open-Meteo (`api.open-meteo.com`, geocoding `geocoding-api.open-meteo.com`). No key, CORS allowed. Cache 30 min.
- **Exchange rates:** Frankfurter (`api.frankfurter.dev`), European Central Bank data, base EUR. Cache 6 h.
- The cache is in `chrome.storage.local` under the key `cache:<name>` (`src/lib/cache.ts`). Without a network the widget shows the old data.
- Requests go directly from the new tab page. The extension does not need host permissions for them.

## Considered options
- MET.no: requires client identification in the User-Agent header, and the browser does not allow you to set it.
- OpenWeatherMap: requires an API key.
- National Bank of Slovakia: the rates are the same as the ECB rates, but there is no simple JSON API with CORS.

## Consequences
- The extension sends the city coordinates to the services. It sends no other user data. The privacy policy must state this.
- If a service stops working, replace it in one module (`weather.ts`, `currency.ts`).
