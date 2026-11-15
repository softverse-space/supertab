# Slovník pojmov

Pre jednu vec používajte vždy ten istý pojem.

| Pojem | Význam |
|---|---|
| **Dashboard** | Stránka, ktorú extension ukáže namiesto novej karty Chrome. |
| **Skupina** | Panel na gride, ktorý ukazuje obsah jedného pripnutého priečinka bookmarkov. |
| **Pripnutý priečinok** | Priečinok bookmarkov, ktorý si používateľ vybral do dashboardu. Môže byť v ľubovoľnej hĺbke. |
| **Dlaždica** | Jedna položka v skupine: odkaz s náhľadom, alebo podpriečinok. |
| **Dlaždica podpriečinka** | Dlaždica, ktorá zastupuje podpriečinok. Po kliknutí otvorí modal. |
| **Modal priečinka** | Okno s obsahom podpriečinka a s navigáciou (breadcrumb). |
| **Náhľad** | Zmenšený screenshot stránky. Extension ho uloží do IndexedDB podľa URL. |
| **Fallback dlaždica** | Dlaždica s faviconom na farebnom pozadí. Extension ju ukáže, keď náhľad neexistuje. |
| **Grid** | Mriežka, na ktorej používateľ mení polohu a veľkosť skupín. |
| **Widget** | Samostatný blok dashboardu, napr. hodiny, počasie, Top Sites. |
| **Hlavička** | Horná časť novej karty s hodinami a vyhľadávaním. Rozloženie hlavičky určuje ich polohu (ADR-0025). |
| **Služba** | Samostatný projekt v `src/<názov>/`, napr. extension alebo backend. |
| **Režim úprav** | Stav dashboardu, v ktorom používateľ presúva panely a mení ich veľkosť. Zapína ho tlačidlo „✎“. |
| **Jazyk rozhrania** | Jazyk textov v UI: slovenčina alebo angličtina. Určuje ho jazyk prehliadača (ADR-0021). |
| **Panel** | Jedna položka na gride: skupina alebo widget. |
| **Cesta priečinka** (`folderPath`) | Názvy priečinkov od najvyššej úrovne po priečinok skupiny. Slúži na nájdenie priečinka na inom zariadení. |
| **Záloha** | Súbor JSON s nastaveniami, rozložením, úlohami a vlastným obrázkom pozadia. Vznikne exportom, obnoví sa importom (ADR-0024). |
| **Záložka nastavení** | Jedna zo 4 častí panela nastavení: Obsah, Vzhľad, Funkcie, Dáta. |
| **Synchronizácia** | Ukladanie nastavení do `chrome.storage.sync` cez účet Chrome. Je voliteľná. |
| **Farba skupiny** | Vlastná farba panela skupiny. Tónuje jej pozadie, karty a zvýraznenie. |
| **Aktívny čas** | Čas, keď má okno Chrome fokus, karta s webovou stránkou je aktívna a používateľ nie je nečinný (ADR-0020). Karta so zvukom sa počíta aj počas nečinnosti. |
| **Krátka predpoveď zrážok** | Jedna veta vo widgete počasia o zrážkach v najbližších 12 hodinách, napr. „Dážď okolo 15:00“ (`nowcast()`). |
| **Mesačný a ročný pohľad** | Dva pohľady widgetu Kalendár: jeden mesiac po týždňoch, alebo 12 malých mesiacov roka (ADR-0023). |
| **Dynamická URL** | Adresa súboru extension s náhodným ID, ktoré sa mení pri každej relácii prehliadača (`use_dynamic_url`, ADR-0022). Webové stránky ju nevedia uhádnuť. |
