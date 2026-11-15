# website

Static website of SuperTab Dashboard at `https://supertab.softverse.space` (ADR-0027).

## Content

| Path | Page |
|---|---|
| `public/index.html` | Landing page (EN). |
| `public/privacy/` | Privacy policy (EN). Put this URL into the Chrome Web Store form. |
| `public/sk/` | Landing page and privacy policy (SK). |
| `public/staticwebapp.config.json` | Azure Static Web Apps configuration: headers, 404 page. |
| `scripts/serve.mjs` | Local preview server. No dependencies. |

The website has no build step. The workflow deploys the files in `public/` as they are.

## Preview

1. Run `npm run website` in the repository root.
2. Open `http://localhost:4321`.

Do not open `public/index.html` directly from the disk. The pages use absolute paths (`/styles.css`), which work only on a server.

When the deployment token is set, each pull request that changes `src/website/` also gets a preview URL on Azure. The bot posts the URL as a comment in the pull request.

## Rules

- Keep the privacy policy in sync with `docs/store/privacy-policy.md`. Change all of them together.
- Do not use external scripts, fonts or analytics. The website promises "no tracking".

## Deployment

The workflow `.github/workflows/website.yml` deploys `public/` on a push to `main` when `src/website/` changes.
It needs the repository secret `AZURE_STATIC_WEB_APPS_API_TOKEN`. Without the secret, it skips the deployment.
On `main`, the workflow fails while a page contains the placeholder `CONTACT_EMAIL`.
