import { defineManifest } from '@crxjs/vite-plugin';
import pkg from './package.json' with { type: 'json' };

// Keep permissions minimal. See docs/adr/0005-chrome-web-store-readiness.md.
export default defineManifest({
  manifest_version: 3,
  name: 'Newtab Dashboard',
  description: 'Personal new tab dashboard: pinned bookmark groups, top sites, search and name days.',
  version: pkg.version,
  chrome_url_overrides: {
    newtab: 'src/newtab/index.html',
  },
  background: {
    service_worker: 'src/background/index.ts',
    type: 'module',
  },
  permissions: ['bookmarks', 'topSites', 'favicon', 'storage', 'unlimitedStorage', 'sessions', 'search'],
  // Requested at runtime only when the user turns on page previews (ADR 0004).
  optional_host_permissions: ['<all_urls>'],
});
