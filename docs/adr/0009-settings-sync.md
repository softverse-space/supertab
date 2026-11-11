# ADR-0009: Synchronizácia nastavení a ID priečinkov na zariadení

- **Stav:** Prijaté
- **Dátum:** 2026-11-11

## Kontext
Používateľ chce mať rovnaký dashboard na viacerých počítačoch. Bookmarky synchronizuje Chrome. ID bookmarkov sú však na každom zariadení iné. Keby sa ID ukladalo do `storage.sync`, každé zariadenie by ho prepísalo svojím ID a zariadenia by sa prepisovali dookola.

## Rozhodnutie
- Synchronizácia je voliteľná. Príznak `syncEnabled` je v `storage.local`. Podľa neho `storage.ts` číta a zapisuje kľúče `settings` a `todos` do `local` alebo `sync`.
- Pri zapnutí: ak `sync` už má nastavenia (z iného zariadenia), použijú sa tie. Inak sa nahrajú lokálne nastavenia. Pri vypnutí sa nastavenia skopírujú zo `sync` do `local`.
- Skupina v nastaveniach má `folderId` (ID zo zariadenia, ktoré ju pripnulo) a `folderPath` (názvy priečinkov).
- Každé zariadenie má vlastnú mapu `groupFolderIds` (`{ id skupiny: id priečinka }`) len v `storage.local`.
- `resolveGroupFolders()` nájde priečinok skupiny v tomto poradí:
  1. ID z lokálnej mapy, ak priečinok existuje.
  2. Uložené `folderId`, ak cesta k priečinku sedí s `folderPath`.
  3. Priečinok s cestou `folderPath`.
  4. Bez sync: uložené `folderId`, ak je to priečinok (cesta je len stará).
- UI používa vždy `folderIdOf(item)`, nie `item.folderId`.
- `folderPath` sa aktualizuje len pre skupiny s nájdeným priečinkom. Rovnaký priečinok má na všetkých zariadeniach rovnakú cestu, takže zápisy sa neopakujú.

## Zvážené možnosti
- Synchronizovať ID: nefunguje, ID sú na zariadeniach rôzne.
- Hľadať len podľa cesty: nefunguje pri dvoch priečinkoch s rovnakým názvom a pri premenovaní priečinka, keď je dashboard zatvorený.

## Dôsledky
- Názvy najvyšších priečinkov („Bookmarks bar“, „Panel so záložkami“) závisia od jazyka Chrome. Pri rôznych jazykoch na zariadeniach sa priečinok podľa cesty nenájde. Skupina potom ukáže oznam „priečinok sa nenašiel“.
- Vlastný obrázok pozadia a náhľady sú v IndexedDB a nesynchronizujú sa.
- `storage.sync` má limit 8 KB na kľúč. To stačí približne na 30 skupín. Pri chybe zápisu dashboard ukáže oznam.
