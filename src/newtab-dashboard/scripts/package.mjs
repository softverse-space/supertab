// Builds a zip of dist/ for the Chrome Web Store: release/newtab-dashboard-<version>.zip
// Run after `npm run build`: npm run package
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = `${root}dist`;
if (!existsSync(`${dist}/manifest.json`)) throw new Error('dist/manifest.json is missing. Run `npm run build` first.');
const { version } = JSON.parse(readFileSync(`${dist}/manifest.json`, 'utf8'));
const releaseDir = `${root}release`;
mkdirSync(releaseDir, { recursive: true });
const out = `${releaseDir}/newtab-dashboard-${version}.zip`;
rmSync(out, { force: true });
execFileSync('zip', ['-r', '-X', '-q', out, '.', '-x', '.vite/*', '*.map'], { cwd: dist, stdio: 'inherit' });
console.log(`Package: ${out}`);
