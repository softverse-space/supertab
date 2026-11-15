# ADR-0022: Ochrana súkromia a odolnosť pred verejnou verziou 1.0

- **Stav:** Prijaté
- **Dátum:** 2026-11-12

## Kontext
Pred prvou verejnou verziou v Chrome Web Store prebehol review bezpečnosti a výkonu. Review našiel tieto problémy:

1. `src/overlay/index.html` a `_favicon/*` boli prístupné pre `<all_urls>` cez pevné ID extension. Každá webová stránka mohla zistiť, že je extension nainštalovaná. Cez `_favicon/?pageUrl=…` mohla tiež zistiť, ktoré weby má používateľ v cache faviconov (únik histórie).
2. Ak používateľ povolí extension v anonymnom okne, service worker robil screenshoty a meral aktívny čas aj tam.
3. Sťahovanie `og:image` nemalo limit veľkosti. Veľký súbor mohol minúť pamäť service workera.
4. Nastavenia z iného zariadenia (synchronizácia) sa nekontrolovali. Chybný typ mohol zhodiť widget.

## Rozhodnutie
1. `web_accessible_resources` má `use_dynamic_url: true`. Chrome vytvorí náhodné ID pre každú reláciu. `chrome.runtime.getURL()` vráti dynamickú URL. Minimálna verzia Chrome je 130.
2. Service worker preskočí karty a okná s `incognito === true`. Platí to pre screenshoty aj pre aktívny čas.
3. Z HTML stránky sa pre `og:image` číta najviac 300 KB. Obrázok `og:image` môže mať najviac 10 MB.
4. `migrateSettings` overí typ a rozsah každého poľa. Neplatná hodnota sa nahradí predvolenou.
5. Service worker drží zoznam URL bookmarkov a Top Sites v pamäti. Zoznam sa obnoví pri zmene bookmarkov alebo po 5 minútach.

## Zvážené možnosti
- `use_dynamic_url: true`: zachová ikony v overlayi a skryje extension pred stránkami. Vyžaduje Chrome 130.
- Odstrániť `_favicon/*` z `web_accessible_resources`: úplne zastaví únik, ale overlay ukáže namiesto ikon len písmeno. Ostáva ako náhrada, ak dynamická URL v niektorej verzii Chrome nefunguje.
- `"incognito": "not_allowed"` v manifeste: extension by v anonymnom okne nebola vôbec. Zvolená kontrola v kóde je menej obmedzujúca.

## Dôsledky
- Používatelia Chrome starší ako 130 extension nenainštalujú.
- Dynamické ID sa mení pri reštarte prehliadača. Stránka, na ktorej je overlay práve otvorený, môže ID zistiť (napr. cez Resource Timing). Toto zvyškové riziko prijímame.
- Overlay ⌘K treba po každej zmene manifestu otestovať na bežnej webovej stránke.
