# chrome-dashboard

Osobný dashboard pre Chrome. Repozitár je monorepo. Prvá služba je Chrome extension, ktorá nahradí stránku novej karty.

![verzia](https://img.shields.io/badge/verzia-0.9.0-blue) ![stav](https://img.shields.io/badge/stav-lok%C3%A1lny%20test-orange)

## Funkcie

- Pripnuté priečinky bookmarkov ako skupiny. Podpriečinok sa otvorí v modale s navigáciou.
- Grid: panely sa dajú presúvať a meniť ich veľkosť (režim úprav „✎“).
- Správa bookmarkov z dashboardu: pridať, upraviť, presunúť (drag & drop), vymazať s „Vrátiť späť“.
- Náhľady stránok (voliteľné): `og:image` pred prvou návštevou, screenshot po návšteve (bez prihlasovacích stránok), väčší náhľad pri podržaní myši.
- Zobrazenie skupiny: karty, ikony alebo zoznam. Otvorenie priečinka ako skupiny kariet.
- Rýchle hľadanie v bookmarkoch a voliteľne v histórii na ktorejkoľvek stránke: ⌘K (Windows: Ctrl+K). Skratku zmeníte v `chrome://extensions/shortcuts`.
- Vyhľadávanie: predvolený vyhľadávač (Google) a YouTube.
- Čas, dátum, slovenské meniny a štátne sviatky.
- Widgety: Top Sites, počasie, kurzy mien (ECB), nedávno zatvorené karty, úlohy.
- Pozadie: gradienty, vlastný obrázok alebo URL; stmavenie a rozmazanie panelov.
- Voliteľná synchronizácia nastavení cez účet Chrome.

Podrobnosti sú v [špecifikácii](docs/spec/newtab-dashboard.md).

## Požiadavky

- Node.js 22 alebo novší (pozri `.nvmrc`).
- Google Chrome alebo iný prehliadač na báze Chromium.

## Spustenie

1. Nainštalujte závislosti: `npm install`.
2. Spustite vývojový build: `npm run dev`.
3. V Chrome otvorte `chrome://extensions`.
4. Zapnite **Režim pre vývojárov** (Developer mode).
5. Kliknite na **Načítať rozbalené** (Load unpacked).
6. Vyberte priečinok `src/newtab-dashboard/dist`.
7. Otvorte novú kartu.

Pri prvom otvorení sa Chrome opýta, či chcete ponechať zmenu novej karty. Kliknite na **Ponechať**.

## Príkazy

| Príkaz | Výsledok |
|---|---|
| `npm run dev` | Vývojový build extension s automatickým obnovením. |
| `npm run build` | Produkčný build všetkých služieb. |
| `npm run check` | Kontrola typov. |
| `npm test` | Unit testy. |
| `npm run package -w newtab-dashboard` | Build a zip pre Chrome Web Store do `src/newtab-dashboard/release/`. |
| `npm run icons -w newtab-dashboard` | Znovu vygeneruje ikony. |

## Oprávnenia

| Oprávnenie | Prečo |
|---|---|
| `bookmarks` | Skupiny a správa bookmarkov. |
| `topSites`, `sessions` | Widgety Top Sites a Nedávno zatvorené. |
| `favicon` | Ikony stránok. |
| `storage`, `unlimitedStorage` | Nastavenia, náhľady, obrázok pozadia. |
| `search` | Vyhľadávanie cez predvolený vyhľadávač. |
| `activeTab`, `scripting` | Hľadanie ⌘K v strede aktuálnej stránky. |
| `tabGroups` | Otvorenie priečinka ako skupiny kariet. |
| `history` (voliteľné) | Hľadanie v histórii v palete ⌘K. |
| `tabs` (voliteľné) | Názvy zatvorených kariet. Extension ho vypýta vo widgete. |
| `<all_urls>` (voliteľné) | Screenshoty pre náhľady. Extension ho vypýta po zapnutí náhľadov. |

Podrobnosti sú v [docs/store/listing.md](docs/store/listing.md).
## Štruktúra repozitára

```
chrome-dashboard/
├── CLAUDE.md            # inštrukcie pre AI agentov
├── AGENTS.md -> CLAUDE.md
├── docs/                # LLM wiki: špecifikácia, ADR, architektúra
│   ├── index.md         # vstupný bod wiki
│   ├── spec/
│   ├── adr/
│   ├── architecture/
│   ├── store/           # podklady pre Chrome Web Store, privacy policy
│   └── triage/
└── src/
    ├── newtab-dashboard/  # Chrome extension (Vite + Svelte + TypeScript)
    └── website/           # statická stránka supertab.softverse.space
```

CI beží v GitHub Actions (`.github/workflows/`). Stránku hostí Azure Static Web Apps (ADR-0027).

Ďalšia extension alebo služba bude nový priečinok v `src/`.

## Dokumentácia

Projekt používa LLM wiki v priečinku [docs/](docs/index.md). Ľudia aj AI agenti ju udržiavajú podľa pravidiel v [CLAUDE.md](CLAUDE.md).

## Technológie

Vite, Svelte 5, TypeScript, CRXJS, Vitest. Dôvody sú v [ADR-0002](docs/adr/0002-vite-svelte-typescript-crxjs.md).
