# Špecifikácia: Newtab Dashboard

- **Stav:** fázy 1 až 5 hotové lokálne (verzia 0.9.0), čaká na test používateľom a nahratie na remote
- **Služba:** `src/newtab-dashboard`
- **Posledná zmena:** 2026-11-11

## Cieľ

Extension nahradí stránku novej karty Chrome osobným dashboardom. Dashboard ukazuje hlavne pripnuté skupiny bookmarkov s náhľadmi stránok. Vizuálny štýl: tmavé pozadie s fotografiou a panely s efektom „glass“ (rozmazané pozadie).

## Rozsah

### F1: Pripnuté skupiny bookmarkov
1. Používateľ si v nastaveniach vyberie priečinok zo stromu bookmarkov a pripne ho.
2. Pripnúť sa dá ľubovoľný priečinok v ľubovoľnej hĺbke, aj samostatný podpriečinok.
3. Extension nepripne nič automaticky.
4. Každý pripnutý priečinok je jedna skupina na gride.
5. Skupina ukazuje priame odkazy priečinka ako dlaždice s náhľadom.
6. Podpriečinok sa v skupine zobrazí ako dlaždica podpriečinka (ikona priečinka a počet položiek).
7. Klik na dlaždicu podpriečinka otvorí modal priečinka.
8. Modal priečinka ukazuje obsah podpriečinka. Ďalší podpriečinok sa otvorí v tom istom modale.
9. Modal má navigáciu (breadcrumb), napr. `Práca › Klienti › Softec`.
10. Modal má tlačidlo „Pripnúť ako skupinu“.
11. Odopnutie skupiny ju odstráni z dashboardu. Bookmarky zostanú.
12. Skupina má zobrazenie: karty s náhľadom, ikony alebo zoznam (menu skupiny). Modal priečinka má vlastný prepínač.
13. Názvy sa zobrazujú skrátené: bez „Domov“/„Home“ a bez názvu webu na konci. Plný názov je v tooltipe (ADR-0012).
14. „Otvoriť ako skupinu kariet“ otvorí odkazy priečinka ako skupinu kariet Chrome s názvom priečinka.
15. Paleta hľadá vo všetkých bookmarkoch a voliteľne aj v histórii prehliadania za 90 dní (názov a adresa, ADR-0014). Výsledky sú v sekciách Bookmarky a História. Enter otvorí stránku, ⌘Enter na novej karte, priečinok sa otvorí v modale.
16. Paleta sa otvára globálnou skratkou ⌘K (Windows: Ctrl+K) na ktorejkoľvek stránke v strede okna s rozmazaným pozadím (ADR-0015). Na stránkach `chrome://` a vo Web Store ako popup pri ikone extension. Na dashboarde sa otvorí v stránke. Pri prázdnom poli ukáže naposledy pridané bookmarky a nedávno navštívené stránky.
18. Posledný riadok palety je **Web**, ako adresný riadok Chrome: text, ktorý vyzerá ako adresa (`slovensko.sk`), sa otvorí na novej karte, iný text sa vyhľadá v predvolenom vyhľadávači na novej karte. Ak bookmarky ani história nič nenájdu, je to jediný riadok a Enter ho hneď spustí. Na dashboarde funguje aj `/`. Skratka sa mení v `chrome://extensions/shortcuts` (ADR-0013).
17. Skupina môže mať vlastnú farbu (menu skupiny › „Farba skupiny…“): 11 farieb alebo bez farby (`GroupItem.color`). Farba tónuje pozadie panela, karty, okraj a zvýraznenie v skupine. Pri názve skupiny je farebná bodka. Farebný panel je o niečo menej priehľadný, aby farba bola vidieť aj na pestrej fotke. Funguje vo svetlom aj tmavom režime.

### F2: Správa bookmarkov
Všetky zmeny idú priamo do bookmarkov Chrome cez `chrome.bookmarks` (ADR-0003).

| Akcia | Ovládanie | API |
|---|---|---|
| Pridať odkaz | tlačidlo „+“ v skupine; pridať aktuálnu kartu | `bookmarks.create` |
| Upraviť názov alebo URL | kontextové menu dlaždice | `bookmarks.update` |
| Zmeniť poradie | drag & drop v skupine | `bookmarks.move` (index) |
| Presunúť do inej skupiny | drag & drop medzi skupinami alebo do modalu | `bookmarks.move` (parentId) |
| Vymazať odkaz | kontextové menu; potom „Vrátiť späť“ 5 s | `bookmarks.remove` |
| Vymazať podpriečinok | len po potvrdení | `bookmarks.removeTree` |

Pravidlá pre drag & drop:
- Čiara vo farbe zvýraznenia ukazuje miesto vloženia.
- Ľavá (v zozname horná) polovica dlaždice: položka sa vloží **pred** ňu, pravá (dolná) polovica: **za** ňu.
- Stredná polovica dlaždice podpriečinka: položka sa presunie **do** podpriečinka (na koniec).
- Pustenie na voľné miesto alebo na hlavičku skupiny: položka sa presunie na koniec priečinka.
- Ostatné dlaždice sa na nové miesto plynulo posunú.
- Pustenie odkazu z inej stránky alebo z adresného riadka: vznikne nový bookmark.
- Priečinok nemožno presunúť do seba ani do svojho podpriečinka. Dashboard ukáže oznam.

Kontextové menu (pravý klik alebo tlačidlo „⋯“):
- Odkaz: otvoriť na novej karte, upraviť, kopírovať URL, vymazať.
- Podpriečinok: otvoriť, pripnúť ako skupinu, otvoriť všetky odkazy, premenovať, vymazať.
- Skupina: pridať odkaz, nový podpriečinok, otvoriť všetky odkazy, upraviť rozloženie, odopnúť.

Vymazanie priečinka nemá „Vrátiť späť“. Dashboard sa preto najprv opýta na potvrdenie.

Zmeny mimo dashboardu (správca bookmarkov Chrome) sa prejavia hneď cez udalosti `onCreated`, `onChanged`, `onMoved` a `onRemoved`. Ak používateľ vymaže pripnutý priečinok (aj nadradený priečinok), skupina zmizne a dashboard ukáže oznam. Po premenovaní alebo presune priečinka sa aktualizuje `folderPath`.

### F3: Grid
- Tlačidlo „✎“ zapne režim úprav. Len v ňom sa dajú panely presúvať a meniť ich veľkosť.
- V režime úprav má každý panel tlačidlo „✕“ (odopnúť skupinu alebo odstrániť widget).
- Rozloženie sa uloží do nastavení (`DashboardItem.grid`, ADR-0006).
- Knižnica: `gridstack.js` (ADR-0007).
- Grid má 14 stĺpcov, šírka obsahu je 1400 px × veľkosť rozhrania (ADR-0017).
- Hlavička panela je úsporná (cca 32 px), aby sa skupina v zobrazení Ikony s výškou 2 riadky zmestila aj s názvami stránok.

### F4: Náhľady stránok
- Používateľ zapne náhľady v nastaveniach. Až vtedy si extension vypýta oprávnenie `<all_urls>`. Pri vypnutí extension oprávnenie vráti.
- Service worker urobí screenshot, keď sa načíta alebo aktivuje karta so stránkou z bookmarkov alebo z Top Sites (ADR-0004).
- Screenshot sa urobí 1,5 s po načítaní. Karta musí byť stále aktívna a okno nesmie byť minimalizované.
- Náhľad má 640×400 px (WebP), zachytí hornú časť stránky a uloží sa do IndexedDB podľa normalizovanej URL.
- Náhľad starší ako 24 hodín sa pri ďalšej návšteve nahradí novým.
- Bez náhľadu sa ukáže fallback dlaždica (favicon v ikone).
- Pred prvou návštevou sa použije `og:image` stránky, ak ho stránka má (HTML bez cookies). Screenshot ho neskôr nahradí (ADR-0012).
- Prihlasovacia stránka (presmerovanie na inú doménu, login/SSO URL alebo titulok) sa nezachytí.
- Po 600 ms nad dlaždicou sa ukáže väčší náhľad s URL a dátumom.
- Kontextové menu odkazu má akciu „Obnoviť náhľad pri ďalšej návšteve“. Nastavenia majú „Vymazať všetky“.
- Otvorená nová karta dostane správu `preview-updated` a náhľad ukáže hneď.

### F5: Top Sites
- Zdroj: `chrome.topSites`. Ikony: `_favicon` API.
- Ak Chrome favicon nevráti (chyba požiadavky), všade sa ukáže farebný štvorček s prvým písmenom domény (`Favicon.svelte`), nie nefunkčný obrázok.
- Zobrazenie bez rámu, priamo na pozadí, vycentrované, ako skratky v Chrome.

### F6: Vyhľadávanie
- Pole pod hodinami je vstup do palety (ADR-0018). Klik nastaví kurzor, prvý napísaný znak plynulo zmení pole na paletu s týmto textom. Esc ju vráti späť do poľa.
- Sekcia Web v palete: „Hľadať na webe“ (`chrome.search.query`, predvolený vyhľadávač), „Hľadať na YouTube“, pre adresu „Otvoriť adresu“ (`github.com`, `localhost:5173`). Všetko na novej karte.

### F7: Pozadie a vzhľad
- Režim: podľa systému, svetlý, tmavý (Nastavenia › Vzhľad, ADR-0010). Platí pre panely, karty, nastavenia aj dialógy.
- Farba: podľa pozadia (predvolene), neutrálna alebo 8 predvolieb ako v „Customize Chrome“ (ADR-0011). Farba tónuje panely a určuje zvýraznenie (accent).
- Pozadie: 22 fotiek z Unsplash (Príroda, Mesto, Abstraktné), 7 farebných prechodov, vlastný obrázok (IndexedDB, max. 20 MB) alebo URL obrázka (len `https://`).
- Prekrytie pozadia (0 až 80 %): v tmavom režime stmaví, vo svetlom zosvetlí pozadie.
- Nastavenia › Vzhľad › Veľkosť rozhrania (80–115 %, predvolene 90 %) zmenší alebo zväčší celý dashboard aj výšku riadkov gridu (ADR-0017).
- Nastavenia › Vzhľad (`Settings.appearance`): rozmazanie panelov (0 až 48 px), sýtosť panelov (0 až 90 %), tieň panelov a kariet (0 až 100 %), zaoblenie panelov (0 až 32 px), zaoblenie kariet (0 až 28 px). Tlačidlo obnoví predvolený vzhľad.
- Karta odkazu: náhľad hore a pod ním lišta s ikonou a názvom, celé ako jedna zaoblená karta s tieňom. Karta podpriečinka má rovnaký tvar.
- Scrollbary sú skryté. Ukážu sa, až keď je myš nad oblasťou, ktorá sa posúva.

### F8: Dátum, čas a meniny
- Čas a dátum v jazyku rozhrania (F11). Meniny podľa slovenského kalendára, aj v angličtine.
- Kalendár menín je statická tabuľka v extension (366 dní, `src/lib/namedays.ts`). **Údaje treba overiť** podľa oficiálneho kalendára.
- Štátne sviatky a pamätné dni SR (`src/lib/holidays.ts`). Názvy sviatkov sú v jazyku rozhrania. Veľký piatok a Veľkonočný pondelok sa počítajú z dátumu Veľkej noci. Zoznam neurčuje, či je deň voľný.

### F9: Widgety
Widgety pridáva používateľ v nastaveniach. Každý widget môže byť na dashboarde najviac raz.

| Widget | Zdroj | Poznámka |
|---|---|---|
| Top Sites | `chrome.topSites` | Počet: `settings.topSites.limit` (predvolene 8). |
| Počasie | Open-Meteo (ADR-0008) | Mesto používateľ vyhľadá vo widgete. Väčší panel ukáže viac: hlavička s krátkou predpoveďou zrážok, hodinová predpoveď, hodnoty (pocitová teplota, vietor, vlhkosť, tlak), dni (dlaždice alebo zoznam 7 dní), dráha slnka a UV index (ADR-0019). Farby podľa počasia. Cache 30 min. |
| Kurzy mien | Frankfurter / ECB (ADR-0008) | Prevodník medzi všetkými menami ECB a zoznam kurzov voči EUR (`settings.currency.symbols`). Cache 6 h. |
| Nedávno zatvorené | `chrome.sessions` | Potrebuje voliteľné oprávnenie `tabs`. Widget ho vypýta tlačidlom „Povoliť“. Klik kartu obnoví. |
| Úlohy | `chrome.storage` (kľúč `todos`) | Pridať, označiť ako hotové, vymazať, vymazať hotové. |
| Čas na webe | Meranie v service workeri, IndexedDB (ADR-0020) | Aktívny čas po stránkach: Dnes, 7 dní, 30 dní. Celkový čas a zmena oproti predošlému obdobiu, graf po hodinách alebo dňoch (vo vyššom paneli), 8 najdlhších stránok a „Ostatné“. Potrebuje voliteľné oprávnenie `tabs`. Tlačidlo vymaže všetky údaje. Údaje sa uchovávajú 90 dní. |

Predvolený dashboard po inštalácii: Top Sites a Počasie.

### Neskoršie nápady
Udalosti z Google Calendar (OAuth cez `chrome.identity`), Bing obrázok dňa, Unsplash.

## Nefunkčné požiadavky
- Dashboard sa vykreslí okamžite. Sieťové dáta sa načítajú až po prvom vykreslení.
- Pri otvorení karty sa panely nesmú posúvať ani rozbaľovať. Grid sa ukáže naraz krátkym prelínaním (180 ms). Pozadie sa prelinie, až keď je obrázok dekódovaný. Animácie gridu sú zapnuté len v režime úprav.
- Oprávnenia sú minimálne (ADR-0005).
- Inštalácia: zatiaľ „unpacked“. Kód je pripravený na Chrome Web Store.
- Synchronizácia medzi zariadeniami je voliteľná (Nastavenia › Synchronizácia, ADR-0009).

## Fázy
1. **MVP:** nová karta, pozadie, hodiny, dátum, meniny, vyhľadávanie, pripnuté skupiny s faviconmi, modal priečinka, Top Sites.
2. **Grid a správa:** drag a resize skupín, správa bookmarkov (F2), nastavenia.
3. **Náhľady:** screenshoty, IndexedDB, fallback.
4. **Widgety:** počasie, nedávno zatvorené karty, kurzy, poznámky.
5. **Sync a Web Store:** `storage.sync`, ikony, balíček `npm run package`, privacy policy a podklady pre obchod (`docs/store/`). Zverejnenie v obchode urobí používateľ.

### F10: Synchronizácia
- Prepínač v nastaveniach. Synchronizujú sa skupiny, rozloženie, widgety, pozadie (okrem vlastného obrázka) a úlohy.
- Pri zapnutí majú prednosť nastavenia, ktoré už sú v účte Chrome (z iného zariadenia).
- Skupina nájde svoj priečinok na inom zariadení podľa cesty (ADR-0009).

### F11: Jazyk rozhrania
1. UI je po slovensky alebo po anglicky (ADR-0021).
2. Jazyk určuje jazyk prehliadača: slovenčina pre `sk`, angličtina pre každý iný jazyk.
3. Používateľ jazyk nenastavuje.
4. Dátum, čas a čísla majú formát podľa jazyka rozhrania.
5. Popis extension v manifeste a v obchode je v oboch jazykoch (`public/_locales`).

## Otvorené otázky
- Overenie kalendára menín podľa oficiálneho zdroja.
- Rôzny jazyk Chrome na zariadeniach mení názvy najvyšších priečinkov a sync ich podľa cesty nenájde (ADR-0009).
- Správanie vnorených podpriečinkov pri drag & drop do modalu.

## Známe obmedzenia Chrome
- Po otvorení novej karty má fokus adresný riadok, nie vyhľadávacie pole dashboardu.
- Pri inštalácii sa Chrome raz opýta, či ponechať zmenu novej karty.
- Novú kartu môže prepísať len jedna extension.
