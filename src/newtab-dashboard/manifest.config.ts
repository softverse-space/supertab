import { defineManifest } from '@crxjs/vite-plugin';
import pkg from './package.json' with { type: 'json' };

// Keep permissions minimal. See docs/adr/0005-chrome-web-store-readiness.md.
export default defineManifest({
  manifest_version: 3,
  // Texts in public/_locales. Chrome picks them by the browser language (ADR-0021).
  default_locale: 'en',
  name: '__MSG_extName__',
  description: '__MSG_extDescription__',
  version: pkg.version,
  icons: {
    16: 'icons/icon-16.png',
    32: 'icons/icon-32.png',
    48: 'icons/icon-48.png',
    128: 'icons/icon-128.png',
  },
  // 130: use_dynamic_url in web_accessible_resources (ADR-0022).
  minimum_chrome_version: '130',
  chrome_url_overrides: {
    newtab: 'src/newtab/index.html',
  },
  // The popup is the bookmark search. The global shortcut opens it on any page (B2).
  action: {
    default_title: '__MSG_searchBookmarks__',
    default_popup: 'src/popup/index.html',
    default_icon: { 16: 'icons/icon-16.png', 32: 'icons/icon-32.png' },
  },
  commands: {
    _execute_action: {
      suggested_key: { default: 'Ctrl+K', mac: 'Command+K' },
      description: '__MSG_searchBookmarks__',
    },
  },
  background: {
    service_worker: 'src/background/index.ts',
    type: 'module',
  },
  // activeTab + scripting: the ⌘K search opens in the middle of the current page (ADR-0015).
  // Both give access only to the tab where the user pressed the shortcut, and show no install warning.
  // idle + alarms: the screen time widget measures active time (ADR-0020). No install warning.
  permissions: [
    'bookmarks',
    'topSites',
    'favicon',
    'storage',
    'unlimitedStorage',
    'sessions',
    'search',
    'tabGroups',
    'activeTab',
    'scripting',
    'idle',
    'alarms',
  ],
  web_accessible_resources: [
    {
      // _favicon: newer Chrome versions check it for favicons shown inside the overlay iframe.
      resources: ['src/overlay/index.html', '_favicon/*'],
      matches: ['<all_urls>'],
      // A random ID per session: web pages cannot detect the extension or probe the favicon cache (ADR-0022).
      use_dynamic_url: true,
    },
  ],
  // Requested at runtime: "tabs" by the recently closed and screen time widgets, "history" by the search palette,
  // "downloads" and "downloads.open" by the downloads widget, <all_urls> by page previews (ADR-0004, ADR-0005, ADR-0014, ADR-0023).
  optional_permissions: ['tabs', 'history', 'downloads', 'downloads.open'],
  optional_host_permissions: ['<all_urls>'],
});
