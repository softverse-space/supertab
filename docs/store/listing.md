# Podklady pre Chrome Web Store

Texty a odpovede pre formulár v Chrome Web Store Developer Dashboard.

## Základné údaje

- **Názov:** Newtab Dashboard
- **Kategória:** Productivity (Produktivita)
- **Jediný účel (single purpose):** Extension nahradí stránku novej karty osobným dashboardom s pripnutými priečinkami bookmarkov, vyhľadávaním a widgetmi.
- **Krátky popis (max. 132 znakov):** Osobná nová karta: pripnuté priečinky bookmarkov s náhľadmi, Top Sites, vyhľadávanie, počasie, kurzy a meniny.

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
3. Nahrajte `src/newtab-dashboard/release/newtab-dashboard-<verzia>.zip` do Developer Dashboard.
4. Vyplňte formulár podľa tohto dokumentu.
5. Pridajte screenshoty 1280×800 px a ikonu 128 px (`public/icons/icon-128.png`).
6. Zverejnite privacy policy na verejnej URL a vložte odkaz do formulára.
