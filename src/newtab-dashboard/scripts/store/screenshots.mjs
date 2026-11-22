// Takes raw store screenshots of the real extension with demo data (ADR-0026).
// Run `npm run build` first. Usage: node scripts/store/screenshots.mjs <en|sk> [scene...]
// Output: release/store/raw/<lang>/. Needs network: favicons, weather, photos.
// PLAYWRIGHT_CHROMIUM = path to a Chromium binary, if Playwright's own browser is not installed.
// Demo sites must not block a headless browser (bot check), or Chrome keeps no favicon for them.
import { chromium } from 'playwright';
import { mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const EXT = new URL('../../dist', import.meta.url).pathname;
const lang = process.argv[2] ?? 'en';
const only = process.argv.slice(3);
const OUT = new URL(`../../release/store/raw/${lang}/`, import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const GROUPS = [
  {
    title: lang === 'sk' ? 'Práca' : 'Work',
    view: 'icons',
    color: 'blue',
    links: [
      ['Gmail', 'https://mail.google.com/'],
      ['Calendar', 'https://calendar.google.com/'],
      ['Drive', 'https://drive.google.com/'],
      ['Slack', 'https://slack.com/'],
      ['Notion', 'https://www.notion.so/'],
      ['Figma', 'https://www.figma.com/'],
      ['Trello', 'https://trello.com/'],
      ['Zoom', 'https://zoom.us/'],
    ],
  },
  {
    title: 'Dev',
    view: 'icons',
    color: 'green',
    links: [
      ['GitHub', 'https://github.com/'],
      ['VS Code', 'https://code.visualstudio.com/'],
      ['MDN', 'https://developer.mozilla.org/'],
      ['Cloudflare', 'https://www.cloudflare.com/'],
      ['Vercel', 'https://vercel.com/'],
      ['Docker', 'https://www.docker.com/'],
      ['GitLab', 'https://gitlab.com/'],
    ],
  },
  {
    title: lang === 'sk' ? 'Správy' : 'News',
    view: 'list',
    color: 'orange',
    links: [
      ['BBC News', 'https://www.bbc.com/news'],
      ['The Verge', 'https://www.theverge.com/'],
      ['Hacker News', 'https://news.ycombinator.com/'],
      ['Wired', 'https://www.wired.com/'],
      ['TechCrunch', 'https://techcrunch.com/'],
    ],
  },
  {
    title: lang === 'sk' ? 'Voľný čas' : 'Fun',
    view: 'icons',
    color: 'rose',
    links: [
      ['YouTube', 'https://www.youtube.com/'],
      ['Spotify', 'https://open.spotify.com/'],
      ['Netflix', 'https://www.netflix.com/'],
      ['Pinterest', 'https://www.pinterest.com/'],
      ['Wikipedia', 'https://www.wikipedia.org/'],
    ],
  },
];

const TOP = [
  'https://www.youtube.com/',
  'https://github.com/',
  'https://www.wikipedia.org/',
  'https://www.pinterest.com/',
  'https://mail.google.com/',
  'https://www.figma.com/',
  'https://www.notion.so/',
  'https://open.spotify.com/',
  'https://www.netflix.com/',
  'https://slack.com/',
];

const TODOS =
  lang === 'sk'
    ? [
        ['Pripraviť prezentáciu na štvrtok', false],
        ['Zavolať do servisu', false],
        ['Zaplatiť faktúry', true],
        ['Kúpiť lístky na koncert', false],
      ]
    : [
        ['Prepare Thursday presentation', false],
        ['Call the car service', false],
        ['Pay the invoices', true],
        ['Book concert tickets', false],
      ];

const profile = mkdtempSync(join(tmpdir(), 'supertab-'));
const ctx = await chromium.launchPersistentContext(profile, {
  executablePath: process.env.PLAYWRIGHT_CHROMIUM || undefined,
  headless: true,
  viewport: { width: 1280, height: 800 },
  deviceScaleFactor: 2,
  locale: lang === 'sk' ? 'sk-SK' : 'en-US',
  timezoneId: 'Europe/Bratislava',
  colorScheme: 'dark',
  args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`, `--lang=${lang === 'sk' ? 'sk' : 'en-US'}`],
});
let [sw] = ctx.serviceWorkers();
if (!sw) sw = await ctx.waitForEvent('serviceworker');
const id = new URL(sw.url()).host;
console.log('extension', id);

// Visit the sites: Chrome caches their favicons and counts the visits for Top Sites.
const visitor = await ctx.newPage();
const all = [...new Set([...GROUPS.flatMap((g) => g.links.map((l) => l[1])), ...TOP, ...TOP, ...TOP, ...TOP, ...TOP])];
for (const url of all) {
  try {
    await visitor.goto(url, { timeout: 20000, waitUntil: 'load' });
    await visitor.waitForTimeout(600);
  } catch {
    console.log('visit failed', url);
  }
}
await visitor.close();

// Top Sites: a fixed list, so the row does not depend on the visit history of the profile.
await ctx.addInitScript((urls) => {
  if (location.protocol !== 'chrome-extension:' || !globalThis.chrome?.topSites) return;
  chrome.topSites.get = async () => urls.map((url) => ({ url, title: new URL(url).hostname.replace('www.', '') }));
}, TOP);
const page = await ctx.newPage();
const NEWTAB = `chrome-extension://${id}/src/newtab/index.html`;
await page.goto(NEWTAB);

const groupIds = await page.evaluate(async (groups) => {
  const ids = [];
  for (const g of groups) {
    const folder = await chrome.bookmarks.create({ parentId: '1', title: g.title });
    for (const [title, url] of g.links) await chrome.bookmarks.create({ parentId: folder.id, title, url });
    ids.push(folder.id);
  }
  return ids;
}, GROUPS);
console.log('top sites', (await page.evaluate(() => chrome.topSites.get())).length);

function group(i, grid, view) {
  const g = GROUPS[i];
  return { id: `g${i}`, kind: 'group', folderId: groupIds[i], folderPath: [g.title], view: view ?? g.view, color: g.color, grid };
}
const w = (widget, grid) => ({ id: widget, kind: 'widget', widget, grid });
const weather = { name: 'Bratislava', latitude: 48.1486, longitude: 17.1077 };

async function scene(name, settings, act) {
  if (only.length && !only.includes(name)) return;
  await page.evaluate(
    async ({ settings, todos }) => {
      await chrome.storage.local.set({ settings: { version: 2, ...settings }, todos });
    },
    { settings, todos: TODOS.map(([text, done], i) => ({ id: `t${i}`, text, done })) },
  );
  await page.goto(NEWTAB);
  await page.waitForTimeout(4500);
  if (act) await act();
  await page.screenshot({ path: `${OUT}${name}.png` });
  console.log('shot', name);
}

const base = {
  theme: 'dark',
  weather,
  topSites: { limit: 9 },
  appearance: { panelOpacity: 0.5, shadow: 0.45, panelRadius: 20, tileRadius: 14, accent: 'auto', scale: 1 },
};

// 1: the main view.
await scene('1-dashboard', {
  ...base,
  background: { kind: 'photo', id: 'alpine-lake' },
  header: { layout: 'corner' },
  items: [
    w('topSites', { x: 0, y: 0, w: 14, h: 1 }),
    group(0, { x: 0, y: 1, w: 5, h: 3 }),
    group(1, { x: 0, y: 4, w: 5, h: 3 }),
    w('weather', { x: 5, y: 1, w: 5, h: 4 }),
    w('calendar', { x: 10, y: 1, w: 4, h: 5 }),
    group(3, { x: 0, y: 7, w: 5, h: 2 }),
    group(2, { x: 5, y: 5, w: 5, h: 4 }),
    w('todo', { x: 10, y: 6, w: 4, h: 3 }),
  ],
});

// 2: the search palette.
await scene(
  '2-search',
  {
    ...base,
    background: { kind: 'photo', id: 'alpine-lake' },
    header: { layout: 'corner' },
    items: [
      w('topSites', { x: 0, y: 0, w: 14, h: 1 }),
      group(0, { x: 0, y: 1, w: 5, h: 3 }),
      group(1, { x: 0, y: 4, w: 5, h: 3 }),
      w('weather', { x: 5, y: 1, w: 5, h: 4 }),
      w('calendar', { x: 10, y: 1, w: 4, h: 5 }),
      group(2, { x: 5, y: 5, w: 5, h: 4 }),
      group(3, { x: 0, y: 7, w: 5, h: 2 }),
      w('todo', { x: 10, y: 6, w: 4, h: 3 }),
    ],
  },
  async () => {
    await page.keyboard.type('g', { delay: 80 });
    await page.waitForTimeout(400);
    await page.keyboard.type('it', { delay: 120 });
    await page.waitForTimeout(1200);
  },
);

// 3: widgets, light mode, centered header.
await scene('3-widgets', {
  ...base,
  theme: 'light',
  background: { kind: 'photo', id: 'beach' },
  header: { layout: 'inline' },
  items: [
    w('weather', { x: 0, y: 0, w: 7, h: 5 }),
    w('calendar', { x: 7, y: 0, w: 4, h: 5 }),
    w('todo', { x: 11, y: 0, w: 3, h: 5 }),
    w('currency', { x: 0, y: 5, w: 5, h: 4 }),
    group(3, { x: 5, y: 5, w: 9, h: 2 }),
    group(1, { x: 5, y: 7, w: 9, h: 2 }),
  ],
});

// 4: custom layout: clock and search as widgets, city background.
await scene('4-layout', {
  ...base,
  background: { kind: 'photo', id: 'city-sunset' },
  header: { layout: 'widgets' },
  items: [
    w('clock', { x: 0, y: 0, w: 4, h: 3 }),
    w('search', { x: 4, y: 0, w: 10, h: 1 }),
    w('topSites', { x: 4, y: 1, w: 10, h: 1 }),
    group(0, { x: 4, y: 2, w: 5, h: 3 }, 'icons'),
    group(1, { x: 9, y: 2, w: 5, h: 3 }, 'list'),
    w('weather', { x: 0, y: 3, w: 4, h: 4 }),
    group(3, { x: 4, y: 5, w: 10, h: 2 }),
    w('todo', { x: 0, y: 7, w: 4, h: 3 }),
    group(2, { x: 4, y: 7, w: 10, h: 3 }),
  ],
});

// 5: settings: appearance tab.
await scene(
  '5-settings',
  {
    ...base,
    background: { kind: 'photo', id: 'aurora' },
    header: { layout: 'bar' },
    items: [
      w('topSites', { x: 0, y: 0, w: 14, h: 1 }),
      group(0, { x: 0, y: 1, w: 5, h: 3 }),
      group(1, { x: 5, y: 1, w: 5, h: 3 }),
      group(2, { x: 0, y: 4, w: 5, h: 3 }),
      group(3, { x: 5, y: 4, w: 5, h: 3 }),
      w('weather', { x: 0, y: 7, w: 5, h: 4 }),
      w('calendar', { x: 5, y: 7, w: 5, h: 4 }),
    ],
  },
  async () => {
    // The last toolbar button is Settings. The search button shows only when the header search is off screen.
    await page.locator('.toolbar .icon-btn').last().click();
    await page.waitForTimeout(500);
    await page.locator('[data-tab="appearance"]').click();
    await page.waitForTimeout(800);
  },
);

await ctx.close();
