# website

Statická stránka SuperTab Dashboard na `https://supertab.softverse.space` (ADR-0027).

## Obsah

| Cesta | Stránka |
|---|---|
| `public/index.html` | Úvodná stránka (EN). |
| `public/privacy/` | Zásady ochrany súkromia (EN). Túto URL vložte do Chrome Web Store. |
| `public/sk/` | Úvodná stránka a zásady ochrany súkromia (SK). |
| `public/staticwebapp.config.json` | Konfigurácia Azure Static Web Apps: hlavičky, stránka 404. |

Stránka nemá build. Súbory v `public/` sa nasadia tak, ako sú.

## Pravidlá

- Text zásad ochrany súkromia musí byť v súlade s `docs/store/privacy-policy.md`. Zmeňte oba naraz.
- Nepoužívajte externé skripty, fonty ani analytiku. Stránka sľubuje „no tracking“.

## Nasadenie

Workflow `.github/workflows/website.yml` nasadí `public/` pri pushi do `main`, keď sa zmení `src/website/`.
Potrebuje secret `AZURE_STATIC_WEB_APPS_API_TOKEN`. Workflow zlyhá, keď stránka obsahuje zástupný text `CONTACT_EMAIL`.

Lokálny náhľad: otvorte `public/index.html` v prehliadači, alebo spustite `npx serve src/website/public`.
