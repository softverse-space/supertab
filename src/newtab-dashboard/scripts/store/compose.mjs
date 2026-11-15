// Composes store images from raw screenshots (ADR-0026): 5 screenshots 1280x800, promo tile 440x280, marquee 1400x560.
// Run screenshots.mjs first. Usage: node scripts/store/compose.mjs. Output: release/store/<lang>/.
import { chromium } from 'playwright';
import { mkdirSync, readFileSync } from 'node:fs';

const dir = new URL('../../release/store/', import.meta.url).pathname;
const ICON = new URL('../../public/icons/icon-128.png', import.meta.url).pathname;
const uri = (p) => `data:image/png;base64,${readFileSync(p).toString('base64')}`;

const TEXT = {
  en: {
    tagline: 'A beautiful, organized new tab',
    shots: [
      ['1-dashboard', 'Your new tab, finally organized', 'Bookmark folders, top sites and widgets on one calm, beautiful page.', '#1d4e6b', '#0f2a3d'],
      ['2-search', 'Find anything with one shortcut', '⌘K / Ctrl+K searches bookmarks, history and the web. On any page.', '#28415f', '#121c2b'],
      ['3-widgets', 'Widgets you will actually use', 'Weather, calendar with holidays, tasks and exchange rates. Light and dark mode.', '#c7825f', '#6b3b2a'],
      ['4-layout', 'Arrange it your way', 'Drag and resize every panel. Even the clock and the search are widgets.', '#5a3a2b', '#1f1512'],
      ['5-settings', 'Make it yours', 'Photo backgrounds, theme colors, glass panels and four header layouts.', '#4b2a6b', '#1a1028'],
    ],
  },
  sk: {
    tagline: 'Krásna a prehľadná nová karta',
    shots: [
      ['1-dashboard', 'Konečne prehľadná nová karta', 'Priečinky bookmarkov, top stránky a widgety na jednej pokojnej stránke.', '#1d4e6b', '#0f2a3d'],
      ['2-search', 'Nájdite čokoľvek jednou skratkou', '⌘K / Ctrl+K hľadá v bookmarkoch, histórii aj na webe. Na každej stránke.', '#28415f', '#121c2b'],
      ['3-widgets', 'Widgety, ktoré naozaj použijete', 'Počasie, kalendár so sviatkami, úlohy a kurzy mien. Svetlý aj tmavý režim.', '#c7825f', '#6b3b2a'],
      ['4-layout', 'Rozložte si to po svojom', 'Každý panel posuniete a zmeníte jeho veľkosť. Aj hodiny a hľadanie sú widgety.', '#5a3a2b', '#1f1512'],
      ['5-settings', 'Prispôsobte si vzhľad', 'Fotky na pozadí, farby, sklenené panely a štyri rozloženia hlavičky.', '#4b2a6b', '#1a1028'],
    ],
  },
};

const FONT = `-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Roboto, sans-serif`;

function shotHtml(img, title, sub, c1, c2) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  *{margin:0;box-sizing:border-box}
  body{width:1280px;height:800px;overflow:hidden;font-family:${FONT};color:#fff;
    background:radial-gradient(120% 90% at 50% 0%, ${c1} 0%, ${c2} 70%);}
  .head{position:absolute;top:44px;left:0;right:0;text-align:center}
  h1{font-size:46px;font-weight:700;letter-spacing:-.02em;line-height:1.1}
  p{margin-top:12px;font-size:21px;font-weight:400;color:rgb(255 255 255 / .82)}
  .frame{position:absolute;left:110px;top:186px;width:1060px;height:663px;border-radius:18px;overflow:hidden;
    box-shadow:0 30px 80px rgb(0 0 0 / .5),0 0 0 1px rgb(255 255 255 / .14)}
  .frame img{width:100%;display:block}
  </style></head><body>
  <div class="head"><h1>${title}</h1><p>${sub}</p></div>
  <div class="frame"><img src="${img}"></div>
  </body></html>`;
}

function tileHtml(img, tagline) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  *{margin:0;box-sizing:border-box}
  body{width:440px;height:280px;overflow:hidden;font-family:${FONT};color:#fff;
    background:radial-gradient(130% 100% at 0% 0%, #1d4e6b 0%, #0f2a3d 75%)}
  .brand{position:absolute;left:26px;top:28px;display:flex;align-items:center;gap:12px}
  .brand img{width:48px;height:48px}
  b{font-size:24px;font-weight:700;letter-spacing:-.01em;display:block}
  span{font-size:14px;color:rgb(255 255 255 / .8)}
  .shot{position:absolute;left:96px;top:110px;width:420px;border-radius:10px;overflow:hidden;
    box-shadow:0 14px 40px rgb(0 0 0 / .5),0 0 0 1px rgb(255 255 255 / .15)}
  .shot img{width:100%;display:block}
  </style></head><body>
  <div class="brand"><img src="${uri(ICON)}"><div><b>SuperTab</b><span>${tagline}</span></div></div>
  <div class="shot"><img src="${img}"></div>
  </body></html>`;
}

function marqueeHtml(img, title, sub) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  *{margin:0;box-sizing:border-box}
  body{width:1400px;height:560px;overflow:hidden;font-family:${FONT};color:#fff;
    background:radial-gradient(120% 120% at 0% 0%, #1d4e6b 0%, #0f2a3d 70%)}
  .left{position:absolute;left:70px;top:0;bottom:0;width:440px;display:flex;flex-direction:column;justify-content:center;gap:18px}
  .brand{display:flex;align-items:center;gap:14px;font-size:22px;font-weight:600}
  .brand img{width:56px;height:56px}
  h1{font-size:48px;font-weight:700;letter-spacing:-.02em;line-height:1.08}
  p{font-size:20px;color:rgb(255 255 255 / .82);line-height:1.4}
  .shot{position:absolute;left:560px;top:60px;width:900px;border-radius:16px;overflow:hidden;
    box-shadow:0 30px 80px rgb(0 0 0 / .5),0 0 0 1px rgb(255 255 255 / .14)}
  .shot img{width:100%;display:block}
  </style></head><body>
  <div class="left"><div class="brand"><img src="${uri(ICON)}">SuperTab Dashboard</div><h1>${title}</h1><p>${sub}</p></div>
  <div class="shot"><img src="${img}"></div>
  </body></html>`;
}

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM || undefined,
});
async function render(html, w, h, out) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.screenshot({ path: out });
  await page.close();
  console.log(out);
}

for (const [lang, tx] of Object.entries(TEXT)) {
  const out = `${dir}${lang}/`;
  mkdirSync(out, { recursive: true });
  for (const [name, title, sub, c1, c2] of tx.shots) {
    await render(shotHtml(uri(`${dir}raw/${lang}/${name}.png`), title, sub, c1, c2), 1280, 800, `${out}screenshot-${name}.png`);
  }
  const hero = uri(`${dir}raw/${lang}/1-dashboard.png`);
  await render(tileHtml(hero, tx.tagline), 440, 280, `${out}promo-small-440x280.png`);
  await render(marqueeHtml(hero, tx.shots[0][1], tx.shots[0][2]), 1400, 560, `${out}promo-marquee-1400x560.png`);
}
await browser.close();
