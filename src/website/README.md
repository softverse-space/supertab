# website

Static website of SuperTab Dashboard at `https://supertab.softverse.space` (ADR-0027).

## Content

| Path | Page or file |
|---|---|
| `public/index.html` | Product page (EN). Generated. |
| `public/sk/index.html` | Product page (SK). Generated. |
| `public/privacy/`, `public/sk/privacy/` | Privacy policy (EN, SK). Written by hand. Put the EN URL into the Chrome Web Store form. |
| `public/404.html` | Page not found. |
| `public/styles.css` | All styles: light and dark mode, glass panels, scroll reveal without scripts. |
| `public/icons.svg` | Sprite with Lucide icons. Generated. |
| `public/img/<lang>/` | Product screenshots in WebP, 1280 and 2560 px wide. Generated. |
| `public/staticwebapp.config.json` | Azure Static Web Apps configuration: security headers, MIME types, cache, 404 page. |
| `scripts/build-pages.mjs` | Template and texts (EN and SK) of the product page. |
| `scripts/build-assets.mjs` | Builds `icons.svg` and the screenshots. |
| `scripts/serve.mjs` | Local preview server. No dependencies. |

The website has no build step on deployment. The scripts run locally, and the generated files are committed.

## Change the product page

1. Change the texts or the template in `scripts/build-pages.mjs`. Keep EN and SK in sync.
2. Run `npm run pages -w website`.
3. Check the result with `npm run website`.

Do not edit `public/index.html` or `public/sk/index.html` by hand. The script overwrites them.

## Update the screenshots and icons

1. Run `npm run build` and `npm run store-assets -w newtab-dashboard`. The second command takes the screenshots of the real extension (ADR-0026).
2. Run `npm run assets -w website`. It needs `cwebp` (`brew install webp`).
3. To add an icon, add its Lucide name to `ICONS` in `scripts/build-assets.mjs` and run step 2.

## Preview

1. Run `npm run website` in the repository root.
2. Open `http://localhost:4321`.

Do not open `public/index.html` directly from the disk. The pages use absolute paths (`/styles.css`), which work only on a server.

When the deployment token is set, each pull request that changes `src/website/` also gets a preview URL on Azure. The bot posts the URL as a comment in the pull request.

## Rules

- Keep the privacy policy in sync with `docs/store/privacy-policy.md`. Change all of them together.
- Do not use external scripts, fonts or analytics. The website promises "no tracking".
- Do not use inline `style` attributes or `<script>`. The Content Security Policy blocks them.
- Describe only features that the extension has. Check them against `docs/spec/newtab-dashboard.md`.

## Deployment

The workflow `.github/workflows/website.yml` deploys `public/` on a push to `main` when `src/website/` changes.
It needs the repository secret `AZURE_STATIC_WEB_APPS_API_TOKEN`. Without the secret, it skips the deployment.
On `main`, the workflow fails while a page contains the placeholder `CONTACT_EMAIL`.
