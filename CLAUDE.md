# CLAUDE.md

Inštrukcie pre AI agentov (Claude Code, Codex a iné). `AGENTS.md` je symlink na tento súbor. Upravujte len `CLAUDE.md`.

## Projekt

Monorepo pre osobný dashboard v Chrome. Prvá služba je Chrome extension `src/newtab-dashboard`, ktorá nahradí stránku novej karty.

## Štruktúra

| Cesta | Obsah |
|---|---|
| `docs/` | LLM wiki: znalostná báza projektu. Začnite v `docs/index.md`. |
| `src/<služba>/` | Jedna samostatná služba alebo extension. Každá má vlastný `package.json` a `README.md`. |
| `src/newtab-dashboard/` | Chrome extension (MV3): Vite + Svelte 5 + TypeScript + CRXJS. |
| `src/website/` | Statická stránka `supertab.softverse.space`: úvod a zásady ochrany súkromia (ADR-0027). |
| `.github/workflows/` | CI (`ci.yml`) a nasadenie stránky (`website.yml`). |

Novú extension alebo službu pridajte ako nový priečinok `src/<názov>/`. Root `package.json` ju nájde cez npm workspaces (`src/*`).

## Príkazy

Spustite ich v koreni repozitára.

- `npm install`: nainštaluje závislosti všetkých služieb.
- `npm run dev`: spustí vývojový build extension do `src/newtab-dashboard/dist/`.
- `npm run build`: build všetkých služieb.
- `npm run check`: kontrola typov.
- `npm test`: unit testy.
- `npm run package -w newtab-dashboard`: zip pre Chrome Web Store.
- `npm run store-assets -w newtab-dashboard`: obrázky pre Chrome Web Store (ADR-0026).

Pred dokončením úlohy spustite `npm run check`, `npm test` a `npm run build`. Všetky tri musia prejsť.

## LLM wiki (`docs/`): povinné pravidlá

Wiki je jediný zdroj pravdy pre požiadavky a rozhodnutia. Agent ju udržiava konzistentnú.

1. **Pred prácou** si prečítajte `docs/index.md` a stránky, ktoré sa týkajú úlohy.
2. **Nové rozhodnutie o architektúre alebo technológii** zapíšte ako ADR do `docs/adr/` podľa `docs/adr/0000-template.md`. Pridajte ho do zoznamu v `docs/adr/README.md`.
3. **ADR nemeňte, keď je prijaté.** Ak rozhodnutie zmeníte, napíšte nové ADR a staré označte ako `Nahradené ADR-XXXX`.
4. **Zmena požiadavky** sa zapíše do špecifikácie v `docs/spec/`. Kód a špecifikácia musia byť v súlade.
5. **Nová stránka wiki** patrí do `docs/index.md`. Stránka bez odkazu v indexe neexistuje.
6. **Každú zmenu wiki** zapíšte jedným riadkom do `docs/log.md` (dátum, čo, prečo).
7. **Nový pojem** pridajte do `docs/glossary.md`. Pre jednu vec používajte vždy ten istý pojem.
8. **Rozpor** medzi kódom a wiki nahláste používateľovi. Neopravujte ho potichu.

## Jazyk

- Dokumentácia (`docs/`, `README.md`, `CLAUDE.md`): slovenčina so správnou diakritikou, štýl ASD STE100 (krátke vety, jeden pojem pre jednu vec).
- Kód, identifikátory, komentáre v kóde, commit správy: angličtina.
- Texty v UI extension: slovenčina a angličtina (ADR-0021). Píšte ich len cez `t` z `$lib/i18n`. Nový text pridajte do `src/lib/i18n/sk.ts` aj `en.ts`. Formát dátumu a čísel berte z `intlLocale`, nie `'sk-SK'`.

## Pravidlá pre Chrome extension

- Len Manifest V3. Žiadny vzdialene načítaný kód (požiadavka Chrome Web Store).
- Oprávnenia držte na minime. Nové oprávnenie zdôvodnite v ADR. Široký prístup (`<all_urls>`) patrí do `optional_host_permissions`.
- Bookmarky Chrome sú jediný zdroj dát pre skupiny (ADR-0003). Extension neukladá kópiu bookmarkov.
- Nastavenia čítajte a zapisujte len cez `src/newtab-dashboard/src/lib/storage.ts` a `settings.update()`.
- ID priečinka skupiny získajte cez `folderIdOf(item)`, nikdy nie priamo `item.folderId` (ADR-0009).
- Favicon stránky zobrazujte len komponentom `Favicon.svelte` (má záložné písmeno), nie priamo `<img src={faviconUrl(…)}>`.
- Ikony len z `@lucide/svelte` (`import X from '@lucide/svelte/icons/x'`). Unicode a emoji ikony nepoužívajte (ADR-0011).
- Rozmery v UI píšte cez `rem` alebo `calc(N px * var(--s))`, aby fungovala veľkosť rozhrania (ADR-0017).
- Farby píšte len cez tokeny z `src/newtab/app.css` (svetlý a tmavý režim, ADR-0010). Nepíšte farby natvrdo.
- Novú HTML stránku, na ktorú manifest priamo neodkazuje (napr. `web_accessible_resources`), pridajte do `build.rollupOptions.input` vo `vite.config.ts`. Inak ju CRXJS skopíruje nezostavenú.
- Nepíšte `-webkit-backdrop-filter`. Minifikátor CSS potom zahodí štandardný `backdrop-filter` a rozmazanie v Chrome nefunguje.
- Paletu otvárajte a zatvárajte len cez `ui.openPalette()` a `ui.closePalette()` (animácia, ADR-0018).
- Popover a `<dialog>` sú v top layer. Prvok, ktorý musí byť nad modalom (menu, oznamy), musí byť popover.
- Obrázky (pozadie, náhľady) patria do IndexedDB, nie do `chrome.storage`.
- Nová karta sa musí zobraziť okamžite. Sieťové dáta načítajte až po prvom vykreslení.
- Svelte 5: používajte runes (`$state`, `$derived`, `$effect`, `$props`), nie starú syntax `export let`.

## Git

- Vetvy: `feature/<krátky-popis>`, `fix/<krátky-popis>`.
- Commit správy v angličtine, v imperatíve: `Add pinned group modal`.
- Remote: súkromný `softverse-space/supertab` na GitHube. Zmeny do `main` dávajte cez PR. CI musí prejsť (ADR-0027).
- Zmenu zásad ochrany súkromia urobte v `docs/store/privacy-policy.md` aj v `src/website/public/` (EN a SK).
