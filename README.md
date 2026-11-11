# chrome-dashboard

Osobný dashboard pre Chrome. Repozitár je monorepo. Prvá služba je Chrome extension, ktorá nahradí stránku novej karty.

![status](https://img.shields.io/badge/stav-v%C3%BDvoj-orange)

## Funkcie (plán)

- Pripnuté skupiny bookmarkov s náhľadmi stránok na nastaviteľnom gride.
- Správa bookmarkov priamo z dashboardu (pridať, upraviť, presunúť, vymazať).
- Top Sites.
- Vyhľadávanie: Google (predvolený vyhľadávač) a YouTube.
- Vlastné pozadie s efektom „glass“.
- Dátum, čas a slovenské meniny.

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
│   └── triage/
└── src/
    └── newtab-dashboard/  # Chrome extension (Vite + Svelte + TypeScript)
```

Ďalšia extension alebo služba bude nový priečinok v `src/`.

## Dokumentácia

Projekt používa LLM wiki v priečinku [docs/](docs/index.md). Ľudia aj AI agenti ju udržiavajú podľa pravidiel v [CLAUDE.md](CLAUDE.md).

## Technológie

Vite, Svelte 5, TypeScript, CRXJS, Vitest. Dôvody sú v [ADR-0002](docs/adr/0002-vite-svelte-typescript-crxjs.md).
