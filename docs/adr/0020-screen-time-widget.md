# ADR-0020: Widget Čas na webe: meranie aktívneho času

- **Stav:** Prijaté
- **Dátum:** 2026-11-11

## Kontext
Používateľ chce vidieť, koľko aktívneho času strávil na jednotlivých stránkach: dnes, za 7 dní a za 30 dní.

Chrome tento údaj nedáva. `chrome.history` má len čas návštevy, nie dĺžku. Štatistika Digital Wellbeing je len v Androide a ChromeOS. Extension preto musí čas merať sama.

MV3 service worker sa môže kedykoľvek ukončiť. Stav merania nesmie byť len v pamäti.

## Rozhodnutie
1. Service worker (`src/background/screenTime.ts`) meria **aktívny čas**. Platí, keď súčasne:
   - okno Chrome má fokus a nie je minimalizované,
   - karta je aktívna a má adresu `http` alebo `https`,
   - používateľ nie je nečinný (`chrome.idle`, prah 120 s). Karta, ktorá hrá zvuk, sa počíta aj počas nečinnosti.
2. Otvorený úsek (stránka, začiatok, zvuk) je v `chrome.storage.session`. Každá udalosť úsek uzavrie, zapíše a začne nový. Udalosti: zmena karty, URL, zvuku, fokusu okna, stavu nečinnosti, oprávnení.
3. Alarm `chrome.alarms` každú minútu uzavrie úsek. Údaje sú tak v widgete najviac minútu staré.
4. Úsek dlhší ako 3 minúty znamená, že počítač alebo worker spal. Započíta sa len 1 minúta.
5. Pri prechode do nečinnosti sa posledných 120 s nezapočíta (okrem karty so zvukom).
6. Dáta sú agregáty v IndexedDB, store `screenTime`: jeden záznam na lokálny deň, sekundy na stránku a na hodinu. Stránka = názov hostiteľa bez `www.`. Extension neukladá URL ani názvy stránok.
7. Dáta sa uchovávajú 90 dní. Staršie dni worker maže raz za deň.
8. Meranie beží, len keď je widget na dashboarde a používateľ povolil voliteľné oprávnenie `tabs` (adresa aktívnej karty).
9. Nové povinné oprávnenia: `idle` a `alarms`. Chrome pri nich nezobrazí varovanie pri inštalácii.

## Zvážené možnosti
- Odhad času z `chrome.history` (rozdiely medzi návštevami): bez novej logiky, ale nepresné. Chrome nevie, kedy používateľ kartu opustil. Zamietnuté.
- Content script na každej stránke (udalosti `visibilitychange`, aktivita myši): presnejšia aktivita, ale potrebuje `<all_urls>` a beží v každej stránke. Zamietnuté.
- Ukladanie do `chrome.storage.local`: jednoduché, ale CLAUDE.md dáva väčšie dáta do IndexedDB a zápisy každú minútu sú tam lacnejšie. Zamietnuté.
- Synchronizácia medzi zariadeniami: kvóty `chrome.storage.sync` sú malé. Zatiaľ nie.

## Dôsledky
- Údaje vznikajú až od zapnutia widgetu. Spätne sa nedajú získať.
- Meria sa len tento profil Chrome na tomto zariadení. Inkognito sa meria, len ak ho používateľ povolí pre extension.
- Presnosť je približne ±1 minúta za deň (hranice nečinnosti, alarm každú minútu).
- Čítanie bez pohybu myši dlhšie ako 120 s sa nezapočíta.
- Chrome Web Store: v zázname treba deklarovať „web history“. Dáta zostávajú lokálne (`docs/store/privacy-policy.md`).
- IndexedDB má verziu 3. Otvorená stará verzia sa pri upgrade zatvorí (`onversionchange`).
