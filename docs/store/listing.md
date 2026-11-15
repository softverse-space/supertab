# Podklady pre Chrome Web Store

Texty a odpovede pre formulár v Chrome Web Store Developer Dashboard.

## Základné údaje

- **Názov:** SuperTab Dashboard
- **Kategória:** Productivity (Produktivita)
- **Jediný účel (single purpose):** Extension nahradí stránku novej karty osobným dashboardom s pripnutými priečinkami bookmarkov, vyhľadávaním a widgetmi.
- **Jazyky záznamu:** angličtina (predvolená, `default_locale: en`) a slovenčina.
- **Krátky popis (max. 132 znakov):** je v `public/_locales/<jazyk>/messages.json` (`extDescription`). Chrome Web Store ho berie z manifestu.
  - EN: Beautiful new tab with bookmark folders, top sites, ⌘K search, weather, calendar and tasks. Arrange every widget your way.
  - SK: Krásna nová karta: priečinky bookmarkov, top stránky, hľadanie ⌘K, počasie, kalendár a úlohy. Widgety rozložíte po svojom.

## Podrobný popis

Obchod nezobrazuje Markdown. Text skopírujte tak, ako je, aj s odrážkami „•“.

### EN

```text
SuperTab turns every new tab into a calm, beautiful dashboard. Your bookmark folders, the sites you visit most and the widgets you need are on one page, ready the moment you open a tab.

YOUR BOOKMARKS, ORGANIZED
• Pin any bookmark folder as a group: cards with page previews, app icons or a compact list.
• Drag and drop links between groups. Add, rename and delete bookmarks right on the page.
• Open a whole folder as a colored Chrome tab group with one click.
• Your Chrome bookmarks stay the only source. Nothing is copied, everything stays in sync.

FIND ANYTHING WITH ⌘K / CTRL+K
• One search for bookmarks, history and the web.
• Works on the new tab and on any other page.
• Keyboard first: arrows, Enter, ⌘Enter for a new tab.

WIDGETS YOU WILL ACTUALLY USE
• Weather with hourly and 7-day forecast, sunrise and sunset.
• Calendar with month and year view and public holidays.
• Tasks, exchange rates, recently closed tabs, downloads and time spent online.
• Top sites as a clean row of icons.

ARRANGE IT YOUR WAY
• Drag and resize every panel on a flexible grid.
• Four header layouts: clock top left, centered, one line or fully custom. In the custom layout, the clock and the search are widgets too.

MAKE IT YOURS
• Photo backgrounds, gradients or your own image.
• Light and dark mode, theme colors, glass panels, corner radius and interface size.
• Back up your setup to a file or sync it with your Chrome account.

PRIVATE BY DESIGN
• No account, no ads, no tracking, no analytics.
• Your bookmarks, history and screenshots never leave your browser.
• Extra permissions (history, tabs, downloads, page previews) are optional. The extension asks only when you turn the feature on.

Available in English and Slovak.
```

### SK

```text
SuperTab zmení každú novú kartu na pokojný a krásny dashboard. Priečinky bookmarkov, najnavštevovanejšie stránky a widgety, ktoré potrebujete, sú na jednej stránke hneď po otvorení karty.

BOOKMARKY V PORIADKU
• Pripnite ľubovoľný priečinok bookmarkov ako skupinu: karty s náhľadmi stránok, ikony alebo kompaktný zoznam.
• Presúvajte odkazy medzi skupinami myšou. Bookmarky pridáte, premenujete a vymažete priamo na stránke.
• Celý priečinok otvoríte jedným klikom ako farebnú skupinu kariet Chrome.
• Jediný zdroj sú bookmarky Chrome. Nič sa nekopíruje, všetko zostáva synchronizované.

NÁJDITE ČOKOĽVEK SKRATKOU ⌘K / CTRL+K
• Jedno hľadanie v bookmarkoch, histórii aj na webe.
• Funguje na novej karte aj na každej inej stránke.
• Ovládanie klávesnicou: šípky, Enter, ⌘Enter pre novú kartu.

WIDGETY, KTORÉ NAOZAJ POUŽIJETE
• Počasie s hodinovou a 7-dňovou predpoveďou, východ a západ slnka.
• Kalendár s mesačným a ročným pohľadom a sviatkami.
• Úlohy, kurzy mien, nedávno zatvorené karty, stiahnuté súbory a čas na webe.
• Top stránky ako čistý rad ikon.
• Dátum a meniny podľa slovenského kalendára.

ROZLOŽTE SI TO PO SVOJOM
• Každý panel posuniete a zmeníte jeho veľkosť na flexibilnej mriežke.
• Štyri rozloženia hlavičky: hodiny vľavo hore, v strede, v jednom riadku alebo úplne vlastné. Vo vlastnom rozložení sú aj hodiny a hľadanie widgety.

PRISPÔSOBTE SI VZHĽAD
• Fotky na pozadí, farebné prechody alebo vlastný obrázok.
• Svetlý a tmavý režim, farby, sklenené panely, zaoblenie a veľkosť rozhrania.
• Nastavenia zálohujete do súboru alebo synchronizujete cez účet Chrome.

SÚKROMIE NA PRVOM MIESTE
• Bez účtu, bez reklám, bez sledovania, bez analytiky.
• Bookmarky, história a screenshoty nikdy neopustia váš prehliadač.
• Ďalšie oprávnenia (história, karty, stiahnuté súbory, náhľady stránok) sú voliteľné. Extension sa na ne spýta, až keď funkciu zapnete.

Dostupné po slovensky a po anglicky.
```

## Obrázky

Skript urobí obrázky zo skutočnej extension s ukážkovými dátami (ADR-0026). Vaše bookmarky v nich nie sú.

| Súbor v `release/store/<jazyk>/` | Rozmer | Pole vo formulári |
|---|---|---|
| `screenshot-1-dashboard.png` až `screenshot-5-settings.png` | 1280×800 | Screenshots (1 až 5, poradie podľa čísla) |
| `promo-small-440x280.png` | 440×280 | Small promo tile (povinné) |
| `promo-marquee-1400x560.png` | 1400×560 | Marquee promo tile (voliteľné, potrebné pre výber do „Featured“) |
| `public/icons/icon-128.png` | 128×128 | Store icon |

Nadpisy obrázkov sú v `scripts/store/compose.mjs`. Ukážkové dáta a scény sú v `scripts/store/screenshots.mjs`.

## Zdôvodnenie oprávnení

| Oprávnenie | Typ | Zdôvodnenie |
|---|---|---|
| `bookmarks` | povinné | Zobrazenie pripnutých priečinkov a správa bookmarkov (pridať, upraviť, presunúť, vymazať) na pokyn používateľa. |
| `topSites` | povinné | Widget Top Sites. |
| `favicon` | povinné | Ikony stránok na dlaždiciach z cache Chrome. |
| `storage` | povinné | Nastavenia, rozloženie a úlohy. |
| `unlimitedStorage` | povinné | Náhľady stránok a vlastný obrázok pozadia v IndexedDB. |
| `sessions` | povinné | Widget Nedávno zatvorené karty (obnovenie karty). |
| `tabGroups` | povinné | „Otvoriť ako skupinu kariet“: pomenuje a zafarbí skupinu kariet podľa priečinka. Bez varovania pri inštalácii. |
| `activeTab` | povinné | Po stlačení ⌘K alebo kliknutí na ikonu extension zobrazí hľadanie v strede aktuálnej karty. Prístup len k tejto karte, len na chvíľu. |
| `scripting` | povinné | Vloží okno hľadania do aktuálnej karty (spolu s `activeTab`). Nečíta obsah stránky. |
| `idle` | povinné | Widget Čas na webe: nečinný čas (bez klávesnice a myši) sa nepočíta do aktívneho času. Bez varovania pri inštalácii. |
| `alarms` | povinné | Widget Čas na webe: každú minútu uloží nameraný čas. Bez varovania pri inštalácii. |
| `search` | povinné | Vyhľadávanie cez predvolený vyhľadávač používateľa. |
| `tabs` | voliteľné | Názvy a URL nedávno zatvorených kariet. Widget Čas na webe: názov hostiteľa aktívnej karty pre meranie aktívneho času. Extension ho vypýta až po kliknutí na „Povoliť“ vo widgete. |
| `history` | voliteľné | Paleta hľadania ukáže aj stránky z histórie (názov a adresa). Extension ho vypýta až po kliknutí na „Povoliť“. Históriu len číta. |
| `downloads` | voliteľné | Widget Stiahnuté súbory: zoznam posledných sťahovaní, pozastaviť, pokračovať, zrušiť, odstrániť zo zoznamu, ukázať v priečinku. Extension ho vypýta až po kliknutí na „Povoliť“ vo widgete. |
| `downloads.open` | voliteľné | Widget Stiahnuté súbory: klik otvorí stiahnutý súbor. Vypýta sa spolu s `downloads`. |
| `<all_urls>` | voliteľné (host) | Náhľady stránok z bookmarkov: screenshot navštívenej stránky (`chrome.tabs.captureVisibleTab`) a `og:image` z HTML stránky (bez cookies). Extension ho vypýta až po zapnutí náhľadov. |

Popup (`action`) a klávesová skratka (`commands`, predvolene ⌘K / Ctrl+K) nepotrebujú oprávnenie.

## Vzdialený kód
Nie. Celý kód je v balíčku.

## Dáta používateľa
Pozri [privacy-policy.md](privacy-policy.md). Extension nezbiera dáta pre autora.

Vo formulári „Data usage“ označte **Web history**: widget Čas na webe ukladá názvy hostiteľov a čas na nich, len lokálne (ADR-0020).

## Postup zverejnenia

1. Zvýšte verziu v `src/newtab-dashboard/package.json`.
2. Spustite `npm run package -w newtab-dashboard`.
3. Spustite `npm run store-assets -w newtab-dashboard`. Potrebuje sieť a Chromium z Playwright (`npx playwright install chromium`) alebo cestu k Chromiu v premennej `PLAYWRIGHT_CHROMIUM`.
4. Skontrolujte obrázky v `src/newtab-dashboard/release/store/`.
5. Nahrajte `src/newtab-dashboard/release/newtab-dashboard-<verzia>.zip` do Developer Dashboard.
6. Vyplňte formulár podľa tohto dokumentu: popis EN, potom pridajte jazyk SK s jeho popisom a obrázkami.
7. Do formulára vložte URL zásad ochrany súkromia: `https://supertab.softverse.space/privacy/` (SK: `/sk/privacy/`). Stránku nasadí workflow `website.yml` (ADR-0027).
8. Doplňte kontaktný e-mail a webovú stránku `https://supertab.softverse.space`.
9. Odošlite na kontrolu. Kontrola trvá zvyčajne niekoľko dní. Voliteľné oprávnenia `<all_urls>` a `history` ju môžu predĺžiť.
