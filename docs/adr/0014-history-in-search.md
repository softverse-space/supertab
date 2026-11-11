# ADR-0014: História prehliadania v palete hľadania

- **Stav:** Prijaté
- **Dátum:** 2026-11-11

## Kontext
Používateľ chce v palete ⌘K nájsť aj stránky, ktoré nemá v bookmarkoch, podľa názvu a adresy z histórie. Obsah stránok (fulltext) nie je potrebný.

## Rozhodnutie
- Voliteľné oprávnenie `history`. Paleta ukáže „Hľadať aj v histórii prehliadania – Povoliť“. Nastavenia majú prepínač v sekcii Hľadanie. Pri vypnutí extension oprávnenie vráti.
- Paleta načíta históriu za 90 dní (max. 5000 položiek, len `http(s)`) a filtruje ju lokálne. `chrome.history.search` neignoruje diakritiku, preto sa nepoužije na filtrovanie.
- Rovnaké hľadanie ako pri bookmarkoch (`matchScore` v `bookmarkSearch.ts`): každé slovo musí sedieť, bez diakritiky. K skóre zhody sa pridá počet návštev a čerstvosť poslednej návštevy.
- Výsledky sú v dvoch sekciách: Bookmarky (max. 30) a História (max. 8). Stránky z bookmarkov sa v histórii neopakujú. Šípky prechádzajú cez obe sekcie.
- Riadok histórie ukazuje favicon, názov so zvýraznením, doménu a čas poslednej návštevy („pred 2 hodinami“). Počet návštev je v tooltipe.

## Zvážené možnosti
- Povinné oprávnenie `history`: Chrome by pri inštalácii ukázal varovanie všetkým používateľom.
- Fulltext obsahu stránok: používateľ ho nechce. Vyžadoval by `scripting` a vlastný index.

## Dôsledky
- Chrome pri povolení ukáže upozornenie „Čítať a meniť históriu prehliadania“. Extension históriu len číta a nikam ju neposiela.
- V popupe sa po kliknutí na „Povoliť“ popup zavrie (dialóg Chrome mu vezme fokus). Oprávnenie sa aj tak udelí.
