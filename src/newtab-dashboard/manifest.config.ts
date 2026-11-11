import { defineManifest } from '@crxjs/vite-plugin';
import pkg from './package.json' with { type: 'json' };

// Keep permissions minimal. See docs/adr/0005-chrome-web-store-readiness.md.
export default defineManifest({
  manifest_version: 3,
  name: 'Newtab Dashboard',
  description: 'Personal new tab dashboard: pinned bookmark groups, top sites, search and name days.',
  version: pkg.version,
  icons: {
    16: 'icons/icon-16.png',
    32: 'icons/icon-32.png',
    48: 'icons/icon-48.png',
    128: 'icons/icon-128.png',
  },
  minimum_chrome_version: '120',
  chrome_url_overrides: {
    newtab: 'src/newtab/index.html',
  },
  // The popup is the bookmark search. The global shortcut opens it on any page (B2).
  action: {
    default_title: 'Hľadať v bookmarkoch',
    default_popup: 'src/popup/index.html',
    default_icon: { 16: 'icons/icon-16.png', 32: 'icons/icon-32.png' },
  },
  commands: {
    _execute_action: {
      suggested_key: { default: 'Ctrl+K', mac: 'Command+K' },
      description: 'Hľadať v bookmarkoch',
    },
  },
  background: {
    service_worker: 'src/background/index.ts',
    type: 'module',
  },
  permissions: ['bookmarks', 'topSites', 'favicon', 'storage', 'unlimitedStorage', 'sessions', 'search', 'tabGroups'],
  // Requested at runtime: "tabs" by the recently closed widget, "history" by the search palette,
  // <all_urls> by page previews (ADR-0004, ADR-0005, ADR-0014).
  optional_permissions: ['tabs', 'history'],
  optional_host_permissions: ['<all_urls>'],
});
