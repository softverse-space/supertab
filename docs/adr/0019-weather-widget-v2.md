# ADR-0019: Widget počasia v2: obsah podľa veľkosti a farby počasia

- **Stav:** Prijaté
- **Dátum:** 2026-11-11

## Kontext
Widget počasia ukazoval vždy rovnaký obsah: teplotu, tri hodnoty a 3 dni. Vo veľkom paneli zostalo prázdne miesto. V malom paneli sa obsah nezmestil. Všetky ikony mali jednu farbu, preto sa počasie zle čítalo na prvý pohľad.

## Rozhodnutie
- **Obsah podľa veľkosti.** Funkcia `weatherLayout(width, height)` v `src/lib/weather.ts` vyberie časti widgetu podľa veľkosti obsahu panela. Veľkosť počíta v px pri veľkosti rozhrania 1 (ADR-0017). Časti pridáva v tomto poradí:
  1. Hlavička: ikona, teplota, mesto, stav, dnešné maximum a minimum, krátka predpoveď zrážok. Malý panel ukáže len jeden riadok.
  2. Hodinová predpoveď: krivka teploty, ikony, pravdepodobnosť zrážok.
  3. Dni: dlaždice nasledujúcich dní.
  4. Hodnoty (pocitová teplota, vietor, vlhkosť, tlak). V širokom paneli sú v hlavičke, v užšom ako riadok čipov.
  5. Vysoký panel ukáže namiesto dlaždíc zoznam 7 dní s pruhmi teplôt. Pruhy majú spoločnú stupnicu.
  6. Dráha slnka: východ, západ, dĺžka dňa a UV index.
  Zvyšné miesto zväčší krivku teploty a riadky dní.
- **Farby počasia.** Tokeny `--wx-*` v `src/newtab/app.css` majú hodnoty pre tmavý aj svetlý režim (ADR-0010): slnko žlté, mesiac svetlofialový, mraky sivomodré, dážď modrý, sneh ľadový, blesk biely so žltou žiarou (vo svetlom režime žltý). Stupnica teplôt `--wx-t-*` farbí krivku a pruhy teplôt.
- **Ikony.** Ikony sú stále z Lucide (ADR-0011). `WeatherIcon.svelte` farbí jednotlivé časti ikony (mrak, slnko, kvapky, blesk) podľa poradia prvkov v SVG. Hlavná ikona má jemnú animáciu. Pri `prefers-reduced-motion` je animácia vypnutá.
- **Žiara panela.** `Panel.svelte` má vlastnosť `glow`: jemné svetlo v pravom hornom rohu vo farbe aktuálneho počasia.
- **Dáta.** Open-Meteo vráti navyše hodinovú predpoveď, nárazy a smer vetra, vlhkosť, tlak, východ a západ slnka, UV index a 7 dní. Do služby sa stále posielajú len súradnice mesta (ADR-0008). Kľúč cache má verziu (`v2:`), aby widget nepoužil starý tvar dát.

## Zvážené možnosti
- CSS container queries: rozloženie by riešilo len CSS. Nevýhoda: nevie rozhodnúť, ktorá časť sa zmestí, a nevie zmeniť počet hodín a dní.
- Vlastné farebné ikony (SVG): viac možností. Nevýhoda: iný štýl ako zvyšok rozhrania a porušenie ADR-0011.

## Dôsledky
- Výšky častí v `weatherLayout` musia sedieť so štýlmi komponentov. Pri zmene štýlu treba upraviť konštanty `L`.
- Farbenie ikon závisí od poradia prvkov v ikonách Lucide. Nová verzia Lucide môže poradie zmeniť. Potom treba upraviť selektory vo `WeatherIcon.svelte`.
