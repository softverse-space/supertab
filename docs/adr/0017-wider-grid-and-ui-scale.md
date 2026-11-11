# ADR-0017: Širší grid (14 stĺpcov) a veľkosť rozhrania

- **Stav:** Prijaté
- **Dátum:** 2026-11-11
- **Mení:** počet stĺpcov a výšku riadka z ADR-0006 a ADR-0007

## Kontext
Pri viacerých skupinách so záložkami boli spodné skupiny vidieť až pri posúvaní. Grid bol úzky (12 stĺpcov, 1200 px) a prvky veľké.

## Rozhodnutie
- **Grid má 14 stĺpcov** (jedna kocka navyše z každej strany). Šírka obsahu je `1400 px × veľkosť rozhrania`.
- **Migrácia nastavení na `version: 2`** (`migrateGrid12to14`): panel cez celú šírku (x = 0, w ≥ 12) dostane 14 stĺpcov. Ostatné panely sa posunú o jeden stĺpec doprava, aby rozloženie zostalo v strede. Migrácia beží pri načítaní. Uloží sa pri prvej zmene rozloženia.
- gridstack potrebuje `columnOpts.columnMax = 14`. Bez toho grid obmedzí počet stĺpcov na 12 a preusporiada panely.
- **Veľkosť rozhrania** (`Settings.appearance.scale`, 80–115 %, predvolene 90 %): CSS premenná `--s` mení veľkosť písma (`rem`), hodiny, vyhľadávanie, Top Sites, panely, karty a ikony. Výška riadka gridu je `70 px × veľkosť`.
- Všeobecne menšie medzery: hlavička, Top Sites, panely, karty.

## Dôsledky
- Nové rozmery v komponentoch píšte cez `rem` alebo `calc(N px * var(--s))`.
- Staršie rozloženie má po migrácii voľný stĺpec vľavo a vpravo. Používateľ do neho môže panely roztiahnuť v režime úprav.
