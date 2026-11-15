# ADR-0025: Rozloženie hlavičky a widgety Hodiny a Vyhľadávanie

- **Stav:** Prijaté
- **Dátum:** 2026-11-13

## Kontext
Hodiny, dátum, meniny, vyhľadávanie a Top Sites boli pod sebou v strede. Hlavička zaberala asi 38 % výšky okna. Panely začínali nízko. Rôzni používatelia chcú rôzne rozloženie. Niektorí chcú hodiny a vyhľadávanie umiestniť sami.

## Rozhodnutie
Nastavenie `settings.header.layout` (Nastavenia › Vzhľad › Hlavička) má 4 hodnoty:

| Hodnota | Názov v UI | Rozloženie |
|---|---|---|
| `corner` | Vľavo hore | Hodiny, dátum a meniny vľavo hore. Vyhľadávanie hore v strede. Predvolené. |
| `inline` | V strede | Čas a dátum vedľa seba v strede, oddelené čiarou. Vyhľadávanie pod nimi. |
| `bar` | Jeden riadok | Malé hodiny vľavo a vyhľadávanie v jednom riadku s tlačidlami. |
| `widgets` | Vlastné | Pevná hlavička nie je. Hodiny a vyhľadávanie sú widgety v gride. |

- Widgety `clock` a `search` existujú len v rozložení `widgets`. Prepnutie na `widgets` ich pridá hore a ostatné položky posunie nižšie. Prepnutie na iné rozloženie ich odstráni (`itemsForHeader`).
- `migrateSettings` odstráni widgety hlavičky, keď rozloženie nie je `widgets` (napr. nastavenia zo synchronizácie).
- Widget Hodiny prispôsobí veľkosť písma veľkosti panela (container queries). V paneli s výškou 1 riadok je čas a dátum vedľa seba.
- Widgety Hodiny, Vyhľadávanie a Top Sites môžu mať výšku 1 riadok (`WIDGET_DEFAULTS.minH`). Ostatné panely majú min. 2 riadky.
- Top Sites sú len ikony bez názvu. Názov je v tooltipe. Predvolená výška je 1 riadok.
- Hlavička sa vykreslí až po načítaní nastavení, aby nebliklo nesprávne rozloženie.

## Zvážené možnosti
- Jedno pevné rozloženie: jednoduché, ale nevyhovuje všetkým.
- Len widgety, bez pevnej hlavičky: najväčšia voľnosť, ale nový používateľ musí najprv rozložiť dashboard.
- Pevné rozloženia aj režim Vlastné (vybraté): dobrý začiatok a voľnosť pre pokročilých.

## Dôsledky
- V okne užšom ako 1100 px sú hodiny pri `corner` a `bar` vycentrované nad vyhľadávaním, lebo vedľa poľa nie je miesto.
- Pri `corner` hodiny nezaberajú miesto v toku stránky. Ak prvý riadok gridu nie je Top Sites, hodiny môžu prekryť ľavý okraj panela.
- Pri `widgets` má stránka hore voľných 64 px, aby tlačidlá vpravo hore neprekryli panel.
- Vyhľadávanie môže byť na stránke najviac raz, lebo animácia do palety (ADR-0018) používa jeden `view-transition-name`.
