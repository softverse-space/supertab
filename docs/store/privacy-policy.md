# Zásady ochrany súkromia: Newtab Dashboard

Platné od: 2026-11-11

> Pred zverejnením v Chrome Web Store doplňte kontakt na autora a zverejnite tento text na verejnej URL. Ak bude záznam v obchode v angličtine, pridajte anglický preklad.

## Aké dáta extension používa

| Dáta | Kde sú uložené | Komu sa posielajú |
|---|---|---|
| Bookmarky | Bookmarky Chrome. Extension ich číta a mení len na pokyn používateľa. | Nikomu. Synchronizuje ich Chrome podľa nastavení účtu. |
| Najnavštevovanejšie stránky (Top Sites) | Len sa zobrazia. Extension ich neukladá. | Nikomu. |
| História prehliadania (názov, adresa, čas, počet návštev) | Len sa prečíta pri hľadaní v palete, ak to používateľ povolí. Extension ju neukladá. | Nikomu. |
| Aktívny čas na stránkach (názov hostiteľa, sekundy po dňoch a hodinách) | IndexedDB v prehliadači, 90 dní. Len ak je widget Čas na webe na dashboarde a používateľ povolí `tabs`. Extension neukladá celé URL ani názvy stránok. | Nikomu. |
| Nedávno zatvorené karty | Len sa zobrazia. Extension ich neukladá. | Nikomu. |
| Náhľady stránok (screenshoty, og:image) | IndexedDB v prehliadači. | Nikomu. Pri zapnutých náhľadoch extension stiahne HTML stránok z bookmarkov a ich obrázok `og:image`, bez cookies. |
| Nastavenia, rozloženie, úlohy | `chrome.storage` v prehliadači. Pri zapnutej synchronizácii aj v účte Chrome. | Google (synchronizácia Chrome), len ak ju používateľ zapne. |
| Vlastný obrázok pozadia | IndexedDB v prehliadači. | Nikomu. |
| Mesto pre počasie | `chrome.storage`. | Open-Meteo (súradnice mesta a vyhľadávaný názov mesta). |
| Fotky na pozadie | Vybraná fotka v IndexedDB. | Unsplash (`images.unsplash.com`): stiahnutie náhľadov galérie a vybranej fotky, bez dát používateľa. |
| Kurzy mien | Cache v `chrome.storage`. | Frankfurter API (len požiadavka na kurzy, bez dát používateľa). |
| Vyhľadávaný výraz | Neukladá sa. | Predvolený vyhľadávač používateľa alebo YouTube, až keď používateľ odošle vyhľadávanie. |

## Hľadanie na stránkach
Po stlačení ⌘K extension vloží do aktuálnej stránky okno hľadania. Obsah stránky nečíta a neukladá.

## Čo extension nerobí

- Nepredáva ani nezdieľa dáta s tretími stranami okrem služieb v tabuľke.
- Nepoužíva analytiku, reklamu ani sledovanie.
- Nenačítava vzdialený kód.
- Neposiela históriu, bookmarky ani screenshoty na žiadny server.

## Oprávnenia

Zdôvodnenie každého oprávnenia je v [listing.md](listing.md).

## Vymazanie dát

- Náhľady: Nastavenia › Náhľady stránok › Vymazať všetky.
- Aktívny čas: widget Čas na webe › ikona koša.
- Všetky dáta extension: odinštalovanie extension.
