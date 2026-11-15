// Builds the website assets (ADR-0027). Run after `npm run store-assets -w newtab-dashboard`.
// 1. public/icons.svg: an SVG sprite with Lucide icons (the same icon set as the extension, ADR-0011).
// 2. public/img/<lang>/<scene>-<width>.webp: product screenshots from the store raw screenshots. Needs `cwebp`.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
// npm workspaces hoist @lucide/svelte (a dependency of newtab-dashboard) to the root node_modules.
const lucideIcons = join(root, '../../node_modules/@lucide/svelte/dist/icons');

const ICONS = [
  'bookmark', 'folder-open', 'search', 'keyboard', 'history', 'layout-grid', 'cloud-sun', 'calendar',
  'list-checks', 'arrow-left-right', 'timer', 'download', 'clock', 'rotate-ccw', 'panels-top-left', 'move',
  'palette', 'image', 'sun-moon', 'layers', 'shield-check', 'lock', 'eye-off', 'refresh-cw', 'database-backup',
  'sparkles', 'check', 'chevron-down', 'globe', 'square-check', 'sliders-horizontal', 'layout-dashboard',
  'languages', 'mouse-pointer-click', 'zap', 'arrow-right', 'scaling', 'app-window',
];

/** Source of an icon. Some names (e.g. "history") are aliases: `<name>.js` re-exports another component. */
function iconSource(name) {
  const svelte = join(lucideIcons, `${name}.svelte`);
  if (existsSync(svelte)) return readFileSync(svelte, 'utf8');
  const target = /from "\.\/(.+?)\.svelte"/.exec(readFileSync(join(lucideIcons, `${name}.js`), 'utf8'))[1];
  return readFileSync(join(lucideIcons, `${target}.svelte`), 'utf8');
}

function iconSymbol(name) {
  const src = iconSource(name);
  const data = JSON.parse(/__iconData = (\{.*?\});/s.exec(src)[1]);
  const children = data.node
    .map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`)
    .join('');
  return `<symbol id="i-${name}" viewBox="0 0 24 24">${children}</symbol>`;
}

writeFileSync(
  join(root, 'public/icons.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\n${ICONS.map(iconSymbol).join('\n')}\n</svg>\n`,
);
console.log(`icons.svg: ${ICONS.length} icons`);

const raw = join(root, '../newtab-dashboard/release/store/raw');
const SCENES = ['1-dashboard', '2-search', '3-widgets', '4-layout', '5-settings'];
const WIDTHS = [1280, 2560];
if (!existsSync(raw)) {
  console.log('Screenshots skipped: run `npm run store-assets -w newtab-dashboard` first.');
} else {
  for (const lang of ['en', 'sk']) {
    const out = join(root, `public/img/${lang}`);
    mkdirSync(out, { recursive: true });
    for (const scene of SCENES) {
      for (const w of WIDTHS) {
        const file = join(out, `${scene}-${w}.webp`);
        execFileSync('cwebp', ['-quiet', '-q', w > 1600 ? '72' : '80', '-resize', String(w), '0', join(raw, lang, `${scene}.png`), '-o', file]);
      }
    }
    console.log(`img/${lang}: ${SCENES.length * WIDTHS.length} images`);
  }
}
