# ADR-0001: Monorepo s npm workspaces v `src/`

- **Stav:** Prijaté
- **Dátum:** 2026-11-11

## Kontext
Teraz vzniká jedna extension. Neskôr môže pribudnúť ďalšia extension alebo služba (napr. backend pre sync).

## Rozhodnutie
Repozitár je monorepo. Každá služba je priečinok `src/<názov>/` s vlastným `package.json`. Root `package.json` ich spája cez npm workspaces (`src/*`). Spoločná dokumentácia je v `docs/`.

## Zvážené možnosti
- Jeden projekt v koreni: jednoduchšie teraz, ťažké rozšírenie neskôr.
- pnpm/Turborepo: silnejšie nástroje, ale zbytočné pre jednu službu.

## Dôsledky
Príkazy v koreni bežia pre všetky služby (`npm run build`). Pri raste počtu služieb môžeme prejsť na pnpm alebo Turborepo novým ADR.
