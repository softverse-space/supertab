# ADR-0027: GitHub, GitHub Actions a stránka na Azure Static Web Apps

- **Stav:** Prijaté
- **Dátum:** 2026-11-15

## Kontext
Repozitár bol len lokálny. Chrome Web Store chce verejnú URL zásad ochrany súkromia. Projekt potrebuje automatickú kontrolu, testy a build pri každej zmene. Repozitár má byť súkromný.

## Rozhodnutie
1. **Repozitár:** súkromný `softverse-space/supertab` na GitHube.
2. **CI:** workflow `.github/workflows/ci.yml` spustí pri každom PR a pushi do `main` príkazy `npm ci`, `check`, `test` a `build`. Na `main` vytvorí zip pre Chrome Web Store ako artefakt na 30 dní. Nahranie do obchodu zostáva ručné.
3. **Stránka:** nová služba `src/website/`. Je to statické HTML bez buildu, skriptov a externých zdrojov. Obsahuje úvodnú stránku a zásady ochrany súkromia v angličtine a slovenčine.
4. **Hosting:** Azure Static Web Apps (plán Free) na doméne `supertab.softverse.space`. Workflow `.github/workflows/website.yml` nasadí `src/website/public` pri zmene v `src/website/` na `main`.
5. **Tajné hodnoty:** deployment token Static Web App je len v GitHub secret `AZURE_STATIC_WEB_APPS_API_TOKEN`. Nastaví ho používateľ.

## Zvážené možnosti
- Azure DevOps (Repos a Pipelines): súkromné zadarmo, ale bezplatný agent pre novú organizáciu treba žiadať formulárom. GitHub Actions má minúty pre súkromné repozitáre hneď.
- Static Web App s pripojeným GitHubom (Azure vytvorí workflow sám): Azure pridá do repozitára vlastný súbor workflow. Zamietnuté, vlastný workflow je jednoduchší a kontrolovaný.
- GitHub Pages: pre súkromný repozitár v bezplatnej organizácii nie je dostupné.
- Generátor stránok (Astro, Vite): na 4 stránky zbytočný.

## Dôsledky
- Bezplatná organizácia nemá ochranu vetiev pre súkromné repozitáre. Zmeny do `main` idú cez PR podľa dohody, nie podľa pravidla.
- Text zásad ochrany súkromia je na 3 miestach: `docs/store/privacy-policy.md` a 2 stránky v `src/website/public/`. Zmena musí ísť do všetkých.
- Workflow stránky zlyhá, kým stránka obsahuje zástupný text `CONTACT_EMAIL`.
