# Log zmien wiki

Jeden riadok na zmenu. Najnovšie hore. Formát: `RRRR-MM-DD | stránka | čo a prečo`.

- 2026-11-15 | ADR-0027, CLAUDE.md, store/, README | Repozitár na GitHube, CI cez GitHub Actions a stránka `supertab.softverse.space` so zásadami ochrany súkromia, ktoré Chrome Web Store chce na verejnej URL.
- 2026-11-13 | ADR-0026, store/listing, store/monetization, index | Podklady do obchodu: popis EN a SK, obrázky zo skriptu s ukážkovými dátami, podmienky pre platenú verziu.
- 2026-11-13 | ADR-0025, spec F5 F6 F8 F9, glossary | Rozloženie hlavičky: Vľavo hore, V strede, Jeden riadok alebo Vlastné (hodiny a vyhľadávanie ako widgety). Top Sites len ako ikony v 1 riadku, v dlaždici ako bookmark v zobrazení Ikony. Panely začínajú vyššie.
- 2026-11-12 | ADR-0024, spec F7 F10 F12 F13, architecture, glossary, store/privacy-policy | Export a import zálohy do JSON, aby používateľ preniesol rovnaký setup. Nastavenia v 4 záložkách, lebo dlhý zoznam bol neprehľadný.
- 2026-11-12 | ADR-0023, spec F9, store/, glossary, architecture | Widgety Stiahnuté súbory (voliteľné `downloads`, `downloads.open`) a Kalendár (mesačný a ročný pohľad).
- 2026-11-12 | ADR-0022, spec, store/, glossary | Review pred verziou 1.0: dynamická URL pre web accessible resources, bez merania v anonymnom okne, limity og:image, kontrola nastavení. Chrome 130+.
- 2026-11-11 | spec, index, store/ | Nový názov extension: SuperTab Dashboard (by Softverse). Pôvodný názov bol príliš všeobecný.
- 2026-11-11 | ADR-0021, spec F8 F11, architecture, glossary, CLAUDE.md | Lokalizácia: UI po slovensky alebo po anglicky podľa jazyka prehliadača.
- 2026-11-11 | ADR-0020, spec F9, glossary, architecture, store/ | Widget Čas na webe: meranie aktívneho času po stránkach, oprávnenia `idle` a `alarms`.
- 2026-11-11 | ADR-0019, spec F9, glossary | Widget počasia v2: obsah podľa veľkosti panela, hodinová predpoveď, 7 dní, dráha slnka a farby počasia.
- 2026-11-11 | ADR-0018, spec F6, CLAUDE.md | Vyhľadávacie pole sa animovane mení na paletu; YouTube v sekcii Web; zladený vzhľad palety a jemnejšia plachta.
- 2026-11-11 | spec F3 | Úspornejšia hlavička panela: v nízkej skupine s ikonami sú vidieť názvy stránok.
- 2026-11-11 | ADR-0017, spec F3 F7, CLAUDE.md | Kompaktnejší dashboard: grid 14 stĺpcov s migráciou, veľkosť rozhrania, menšie medzery.
- 2026-11-11 | ADR-0016 | Oprava: ⌘K na dashboarde občas otvorilo popup. Dashboard sa určuje podľa ID karty, nie podľa URL a fokusu.
- 2026-11-11 | spec F1 | Riadok Web v palete: otvoriť adresu alebo hľadať na webe na novej karte.
- 2026-11-11 | spec F5, CLAUDE.md | Favicon so záložným písmenom domény; `_favicon/*` vo web_accessible_resources.
- 2026-11-11 | ADR-0015, spec F1, store/, architecture, README, CLAUDE.md | Hľadanie ⌘K v strede stránky (overlay), prázdna paleta ukáže nedávne položky.
- 2026-11-11 | ADR-0014, spec F1, store/, README | História prehliadania v palete hľadania (voliteľné oprávnenie `history`).
- 2026-11-11 | spec F1, glossary | Farba skupiny: vlastný odtieň panela so záložkami.
- 2026-11-11 | ADR-0013, spec F1, architecture, store/, README | Globálna skratka ⌘K: hľadanie v bookmarkoch na každej stránke cez popup.
- 2026-11-11 | ADR-0012, spec F1 F2 F4, store/, README | Náhľady v2 (og:image, bez login stránok, 640×400, hover) a bookmarky (zobrazenia, ⌘K, skupiny kariet, kratšie názvy, lepší drag & drop).
- 2026-11-11 | ADR-0011, spec F5 F6 F7, CLAUDE.md | Dizajn v2: farba z pozadia, ikony Lucide, vyhľadávanie a Top Sites v štýle Chrome.
- 2026-11-11 | spec, ADR-0007 | Pokojné otvorenie karty: bez animácie gridu, prelínanie gridu, pozadia a náhľadov.
- 2026-11-11 | ADR-0010, spec F7, privacy policy, CLAUDE.md | Svetlý, tmavý a systémový režim; 22 fotiek z Unsplash na pozadie.
- 2026-11-11 | spec F7, CLAUDE.md | Nastavenia vzhľadu, nový tvar kariet, skryté scrollbary. Oprava rozmazania (minifikátor zahodil `backdrop-filter`).
- 2026-11-11 | ADR-0009, spec F10, store/, architecture, glossary, index | Fáza 5 hotová: sync, ID priečinkov na zariadení, ikony, balíček, podklady pre Web Store.
- 2026-11-11 | spec F7 a F9, ADR-0005, ADR-0008, architecture | Fáza 4 hotová: widgety počasie, kurzy, nedávno zatvorené, úlohy; voliteľné oprávnenie `tabs`.
- 2026-11-11 | spec F4, architecture | Fáza 3 hotová: náhľady stránok, voliteľné oprávnenie, pravidlá zachytenia.
- 2026-11-11 | spec, ADR-0007, glossary | Fáza 2 hotová: gridstack, režim úprav, správa bookmarkov a pravidlá drag & drop.
- 2026-11-11 | spec, architecture, ADR-0006 | Fáza 1 hotová: model nastavení, moduly a komponenty, meniny a sviatky.
- 2026-11-11 | celá wiki | Vytvorenie wiki, špecifikácie, ADR 0001–0005 a triáže z úvodnej diskusie.
