# ADR-0007: Grid s knižnicou gridstack.js

- **Stav:** Prijaté
- **Dátum:** 2026-11-11

## Kontext
Používateľ chce meniť polohu a veľkosť skupín a widgetov. Vlastná implementácia drag a resize je pracná a zložitá na prístupnosť a dotykové ovládanie.

## Rozhodnutie
- Použijeme `gridstack` (v14), 12 stĺpcov, riadok 80 px, režim `mode: 'top'` (panely sa posúvajú hore).
- Svelte vykreslí položky. Akcia `use:gridItem` ich zaregistruje cez `grid.makeWidget()`. Počiatočná poloha je v atribútoch `gs-*`.
- Grid je mimo režimu úprav statický (`setStatic(true)`). Kliknutie na dlaždicu tak nikdy nespustí presun panelu.
- Udalosť `change` uloží polohy do `Settings.items[].grid`.
- Pod šírkou 760 px má grid 1 stĺpec. V tomto režime sa polohy neukladajú, aby sa neprepísalo rozloženie pre desktop.

## Zvážené možnosti
- Vlastný CSS grid s drag a resize: menej závislostí, ale veľa práce.
- `svelte-grid` a podobné knižnice: slabšia údržba, nejasná podpora Svelte 5.

## Dôsledky
- gridstack vytvára ovládače drag a resize až pri prvom prejdení myšou nad panel (lazy init).
- Pri `mode: 'top'` panel nemôže zostať pod voľným miestom. Grid ho posunie hore.
- Zmena polohy z inej karty sa prejaví až po novom otvorení karty.
- `animate` je pri štarte vypnuté. Inak gridstack pri otvorení karty posúva panely na miesto a pôsobí to trhane. Animácia sa zapne len v režime úprav (`setAnimation`).
