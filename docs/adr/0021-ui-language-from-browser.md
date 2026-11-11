# ADR-0021: Jazyk rozhrania podľa prehliadača

- **Stav:** Prijaté
- **Dátum:** 2026-11-11

## Kontext
Všetky texty v UI boli len po slovensky. Extension musí fungovať aj po anglicky. Jazyk musí zodpovedať jazyku prehliadača. Používateľ ho nemá nastavovať.

## Rozhodnutie
- Extension podporuje dva jazyky: slovenčinu a angličtinu.
- Jazyk určuje `chrome.i18n.getUILanguage()`. Jazyk `sk*` dá slovenčinu. Každý iný jazyk dá angličtinu.
- Texty UI sú v module `src/lib/i18n/`: `sk.ts` (zdroj kľúčov) a `en.ts`. Komponenty píšu texty len cez objekt `t` (`t.common.close`). Text s premennou je funkcia (`t.actions.folderDeleted(name)`).
- Typ `Messages` vychádza zo `sk.ts`. `en.ts` musí mať rovnaké kľúče, inak `npm run check` zlyhá.
- Formát dátumu, času a čísel (`Intl`) používa `intlLocale`: `sk-SK`, alebo jazyk prehliadača pre angličtinu (`en-GB`, `en-US`).
- Texty manifestu (popis, názov akcie, popis skratky) sú v `public/_locales/{en,sk}/messages.json`. Predvolený jazyk manifestu je angličtina.
- Bez Chrome API (unit testy) je jazyk slovenčina.
- Meniny zostanú podľa slovenského kalendára aj v angličtine. Sviatky SR majú anglické názvy.
- Mestá v počasí hľadá Open-Meteo v jazyku rozhrania.

## Zvážené možnosti
- `chrome.i18n.getMessage` a `_locales` pre všetky texty: natívne, ale bez kontroly typov, plurály len cez reťazce a v testoch treba mock. Zamietnuté pre UI, použité len pre manifest.
- Knižnica (napr. `svelte-i18n`): ďalšia závislosť, pre dva jazyky zbytočná.
- Vlastné TypeScript slovníky: kontrola typov, funkcie pre plurály, žiadna závislosť. Vybraté.
- Prepínač jazyka v nastaveniach: zatiaľ nie. Jazyk sa riadi prehliadačom.

## Dôsledky
- Nový text v UI treba pridať do `sk.ts` aj `en.ts`.
- Jazyk sa zistí raz pri načítaní stránky. Chrome sa po zmene jazyka reštartuje, preto to stačí.
- Názov stránky v HTML je slovenský, kým sa nespustí skript. Potom ho `applyDocumentLanguage` nastaví v jazyku rozhrania.
- Ďalší jazyk znamená nový súbor slovníka a úpravu `detectLocale`.
