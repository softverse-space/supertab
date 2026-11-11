# ADR-0013: Globálna skratka ⌘K pre hľadanie v bookmarkoch

- **Stav:** Prijaté
- **Dátum:** 2026-11-11

## Kontext
Paleta ⌘K fungovala len na stránke dashboardu. Používateľ ju chce otvoriť na ktorejkoľvek stránke. Predvolená skratka má zostať ⌘K a dať sa zmeniť.

## Rozhodnutie
- Manifest má `action` s popupom `src/popup/index.html` a príkaz `_execute_action` so skratkou `Command+K` (Mac) a `Ctrl+K` (ostatné systémy).
- Chrome otvorí popup pri ikone extension na každej stránke, aj na `chrome://` stránkach a keď je kurzor v adresnom riadku.
- Používateľ mení skratku v `chrome://extensions/shortcuts`. Paleta ukazuje aktuálnu skratku a odkaz na zmenu.
- **Na dashboarde:** popup najprv pošle správu `open-palette`. Ak je dashboard viditeľná karta (aktívna karta v aktívnom okne), otvorí paletu v stránke a popup sa hneď zavrie. Popup čaká na odpoveď max. 250 ms. Kým čaká, je neviditeľný, aby nepreblikol.
- Jadro palety je jeden komponent `PaletteView.svelte`. Používa ho dialóg na dashboarde aj popup.
- V popupe Enter otvorí stránku v aktuálnej karte, ⌘Enter na novej karte. Priečinok otvorí novú kartu s dashboardom a modalom priečinka (`#folder=<id>`).

## Zvážené možnosti
- Prekrytie v stránke cez content script: potrebuje prístup ku všetkým stránkam a nefunguje na `chrome://` stránkach.
- ⌘T: Chrome nedovolí extension priradiť túto skratku.

## Dôsledky
- Ak Chrome alebo iná extension už ⌘K používa, Chrome skratku nepriradí. Paleta potom ukáže „Nastaviť skratku“.
- Na Windows a Linuxe Ctrl+K v Chrome inak presunie kurzor do adresného riadka na hľadanie. Skratka extension má prednosť, kým ju používateľ nezmení.
