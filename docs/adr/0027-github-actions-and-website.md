# ADR-0027: GitHub, GitHub Actions and a website on Azure Static Web Apps

- **Status:** Accepted
- **Date:** 2026-11-15

## Context
The repository was only local. The Chrome Web Store wants a public URL for the privacy policy. The project needs an automatic check, tests and a build for each change. The repository must be private.

## Decision
1. **Repository:** private `softverse-space/supertab` on GitHub.
2. **CI:** the workflow `.github/workflows/ci.yml` runs `npm ci`, `check`, `test` and `build` for each PR and each push to `main`. On `main`, it creates the Chrome Web Store zip as an artifact for 30 days. The upload to the store stays manual.
3. **Website:** a new service `src/website/`. It is static HTML without a build, scripts or external resources. It contains a home page and the privacy policy in English and Slovak.
4. **Hosting:** Azure Static Web Apps (Free plan) on the domain `supertab.softverse.space`. The workflow `.github/workflows/website.yml` deploys `src/website/public` when `src/website/` changes on `main`.
5. **Secrets:** the Static Web App deployment token is only in the GitHub secret `AZURE_STATIC_WEB_APPS_API_TOKEN`. The user sets it.

## Considered options
- Azure DevOps (Repos and Pipelines): private for free, but a new organization must request the free agent with a form. GitHub Actions has minutes for private repositories immediately.
- A Static Web App with a connected GitHub (Azure creates the workflow itself): Azure adds its own workflow file to the repository. Rejected. A custom workflow is simpler and under our control.
- GitHub Pages: not available for a private repository in a free organization.
- A site generator (Astro, Vite): not necessary for 4 pages.

## Consequences
- A free organization has no branch protection for private repositories. Changes go to `main` through a PR by agreement, not by a rule.
- The privacy policy text is in 3 places: `docs/store/privacy-policy.md` and 2 pages in `src/website/public/`. A change must go into all of them.
- The website workflow fails while the website contains the placeholder text `CONTACT_EMAIL`.
