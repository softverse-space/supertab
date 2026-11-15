# ADR-0001: Monorepo with npm workspaces in `src/`

- **Status:** Accepted
- **Date:** 2026-11-11

## Context
Now we build one extension. Later we can add another extension or service (for example, a backend for sync).

## Decision
The repository is a monorepo. Each service is a folder `src/<name>/` with its own `package.json`. The root `package.json` connects them through npm workspaces (`src/*`). Shared documentation is in `docs/`.

## Considered options
- One project in the root: simpler now, hard to extend later.
- pnpm/Turborepo: stronger tools, but not necessary for one service.

## Consequences
Commands in the root run for all services (`npm run build`). When the number of services grows, we can move to pnpm or Turborepo with a new ADR.
