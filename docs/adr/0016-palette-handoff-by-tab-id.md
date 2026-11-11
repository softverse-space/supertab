# ADR-0016: Odovzdanie ⌘K dashboardu podľa ID karty

- **Stav:** Prijaté
- **Dátum:** 2026-11-11
- **Mení:** pravidlo „viditeľná karta“ z ADR-0013 a poradie krokov z ADR-0015

## Kontext
Na dashboarde sa po ⌘K niekedy otvoril popup v rohu namiesto palety v stránke. Príčiny:
- Popup rozpoznával dashboard podľa URL aktívnej karty. Pri `chrome://newtab` Chrome URL niekedy nedá.
- Dashboard odpovedal len vtedy, keď bolo jeho okno „focused“. Keď sa popup otvára, fokus sa mení.

## Rozhodnutie
1. Popup vloží overlay len do stránok `http(s)` a `file`.
2. Pre každú inú stránku (aj keď URL nie je známa) pošle správu `open-palette` s `tabId` a `windowId` aktívnej karty.
3. Dashboard odpovie len vtedy, keď je to presne táto karta (porovnanie podľa ID, nie podľa fokusu okna). Ostatné dashboardy neodpovedajú vôbec, aby neposlali „nie“ skôr ako správny dashboard.
4. Popup čaká na odpoveď max. 500 ms. Bez odpovede ukáže paletu v popupe.

## Dôsledky
- Na dashboarde sa vždy otvorí paleta v stránke, aj pri viacerých otvorených dashboardoch.
- Na stránkach `chrome://` (okrem dashboardu) a vo Web Store sa popup ukáže až po 500 ms čakania.
