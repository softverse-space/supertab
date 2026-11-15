# Chrome Web Store listing materials

Texts and answers for the form in the Chrome Web Store Developer Dashboard.

## Basic data

- **Name:** SuperTab Dashboard
- **Category:** Productivity
- **Single purpose:** The extension replaces the new tab page with a personal dashboard. The dashboard shows pinned bookmark folders, search and widgets.
- **Listing languages:** English (default, `default_locale: en`) and Slovak.
- **Short description (max. 132 characters):** It is in `public/_locales/<language>/messages.json` (`extDescription`). The Chrome Web Store takes it from the manifest.
  - EN: Beautiful new tab with bookmark folders, top sites, ⌘K search, weather, calendar and tasks. Arrange every widget your way.
  - SK: Krásna nová karta: priečinky bookmarkov, top stránky, hľadanie ⌘K, počasie, kalendár a úlohy. Widgety rozložíte po svojom.

## Detailed description

The store does not render Markdown. Copy the text as it is, with the "•" bullets.

### EN

```text
SuperTab turns every new tab into a calm, beautiful dashboard. Your bookmark folders, the sites you visit most and the widgets you need are on one page, ready the moment you open a tab.

YOUR BOOKMARKS, ORGANIZED
• Pin any bookmark folder as a group: cards with page previews, app icons or a compact list.
• Drag and drop links between groups. Add, rename and delete bookmarks right on the page.
• Open a whole folder as a colored Chrome tab group with one click.
• Your Chrome bookmarks stay the only source. Nothing is copied, everything stays in sync.

FIND ANYTHING WITH ⌘K / CTRL+K
• One search for bookmarks, history and the web.
• Works on the new tab and on any other page.
• Keyboard first: arrows, Enter, ⌘Enter for a new tab.

WIDGETS YOU WILL ACTUALLY USE
• Weather with hourly and 7-day forecast, sunrise and sunset.
• Calendar with month and year view and public holidays.
• Tasks, exchange rates, recently closed tabs, downloads and time spent online.
• Top sites as a clean row of icons.

ARRANGE IT YOUR WAY
• Drag and resize every panel on a flexible grid.
• Four header layouts: clock top left, centered, one line or fully custom. In the custom layout, the clock and the search are widgets too.

MAKE IT YOURS
• Photo backgrounds, gradients or your own image.
• Light and dark mode, theme colors, glass panels, corner radius and interface size.
• Back up your setup to a file or sync it with your Chrome account.

PRIVATE BY DESIGN
• No account, no ads, no tracking, no analytics.
• Your bookmarks, history and screenshots never leave your browser.
• Extra permissions (history, tabs, downloads, page previews) are optional. The extension asks only when you turn the feature on.

Available in English and Slovak.
```

### SK

```text
SuperTab zmení každú novú kartu na pokojný a krásny dashboard. Priečinky bookmarkov, najnavštevovanejšie stránky a widgety, ktoré potrebujete, sú na jednej stránke hneď po otvorení karty.

BOOKMARKY V PORIADKU
• Pripnite ľubovoľný priečinok bookmarkov ako skupinu: karty s náhľadmi stránok, ikony alebo kompaktný zoznam.
• Presúvajte odkazy medzi skupinami myšou. Bookmarky pridáte, premenujete a vymažete priamo na stránke.
• Celý priečinok otvoríte jedným klikom ako farebnú skupinu kariet Chrome.
• Jediný zdroj sú bookmarky Chrome. Nič sa nekopíruje, všetko zostáva synchronizované.

NÁJDITE ČOKOĽVEK SKRATKOU ⌘K / CTRL+K
• Jedno hľadanie v bookmarkoch, histórii aj na webe.
• Funguje na novej karte aj na každej inej stránke.
• Ovládanie klávesnicou: šípky, Enter, ⌘Enter pre novú kartu.

WIDGETY, KTORÉ NAOZAJ POUŽIJETE
• Počasie s hodinovou a 7-dňovou predpoveďou, východ a západ slnka.
• Kalendár s mesačným a ročným pohľadom a sviatkami.
• Úlohy, kurzy mien, nedávno zatvorené karty, stiahnuté súbory a čas na webe.
• Top stránky ako čistý rad ikon.
• Dátum a meniny podľa slovenského kalendára.

ROZLOŽTE SI TO PO SVOJOM
• Každý panel posuniete a zmeníte jeho veľkosť na flexibilnej mriežke.
• Štyri rozloženia hlavičky: hodiny vľavo hore, v strede, v jednom riadku alebo úplne vlastné. Vo vlastnom rozložení sú aj hodiny a hľadanie widgety.

PRISPÔSOBTE SI VZHĽAD
• Fotky na pozadí, farebné prechody alebo vlastný obrázok.
• Svetlý a tmavý režim, farby, sklenené panely, zaoblenie a veľkosť rozhrania.
• Nastavenia zálohujete do súboru alebo synchronizujete cez účet Chrome.

SÚKROMIE NA PRVOM MIESTE
• Bez účtu, bez reklám, bez sledovania, bez analytiky.
• Bookmarky, história a screenshoty nikdy neopustia váš prehliadač.
• Ďalšie oprávnenia (história, karty, stiahnuté súbory, náhľady stránok) sú voliteľné. Extension sa na ne spýta, až keď funkciu zapnete.

Dostupné po slovensky a po anglicky.
```

## Images

A script makes the images from the real extension with sample data (ADR-0026). Your bookmarks are not in them.

| File in `release/store/<language>/` | Size | Form field |
|---|---|---|
| `screenshot-1-dashboard.png` to `screenshot-5-settings.png` | 1280×800 | Screenshots (1 to 5, in number order) |
| `promo-small-440x280.png` | 440×280 | Small promo tile (required) |
| `promo-marquee-1400x560.png` | 1400×560 | Marquee promo tile (optional, necessary for "Featured") |
| `public/icons/icon-128.png` | 128×128 | Store icon |

The image captions are in `scripts/store/compose.mjs`. The sample data and scenes are in `scripts/store/screenshots.mjs`.

## Permission justification

| Permission | Type | Justification |
|---|---|---|
| `bookmarks` | required | Shows the pinned folders. Manages bookmarks (add, edit, move, delete) when the user tells it to. |
| `topSites` | required | Top Sites widget. |
| `favicon` | required | Site icons on the tiles from the Chrome cache. |
| `storage` | required | Settings, layout and tasks. |
| `unlimitedStorage` | required | Page previews and the user's own background image in IndexedDB. |
| `sessions` | required | Recently closed widget (restores a tab). |
| `tabGroups` | required | "Open as tab group": names and colors the tab group by the folder. No warning at install. |
| `activeTab` | required | When the user presses ⌘K or clicks the extension icon, the extension shows search in the center of the current tab. Access only to this tab, only for a short time. |
| `scripting` | required | Puts the search window into the current tab (together with `activeTab`). Does not read the content of the page. |
| `idle` | required | Time online widget: idle time (no keyboard and no mouse) does not count as active time. No warning at install. |
| `alarms` | required | Time online widget: saves the measured time every minute. No warning at install. |
| `search` | required | Search with the user's default search engine. |
| `tabs` | optional | Titles and URLs of recently closed tabs. Time online widget: the host name of the active tab to measure active time. The extension requests it only after the user clicks "Allow" in the widget. |
| `history` | optional | The search palette also shows pages from history (title and address). The extension requests it only after the user clicks "Allow". It only reads history. |
| `downloads` | optional | Downloads widget: list of recent downloads, pause, resume, cancel, remove from the list, show in folder. The extension requests it only after the user clicks "Allow" in the widget. |
| `downloads.open` | optional | Downloads widget: a click opens the downloaded file. Requested together with `downloads`. |
| `<all_urls>` | optional (host) | Page previews of bookmarks: a screenshot of the visited page (`chrome.tabs.captureVisibleTab`) and `og:image` from the HTML of the page (without cookies). The extension requests it only after the user turns on previews. |

The popup (`action`) and the keyboard shortcut (`commands`, default ⌘K / Ctrl+K) need no permission.

## Remote code
No. All code is in the package.

## User data
See [privacy-policy.md](privacy-policy.md). The extension does not collect data for the author.

In the "Data usage" form, select **Web history**: the Time online widget stores host names and the time spent on them, only locally (ADR-0020).

## Publishing steps

1. Increase the version in `src/newtab-dashboard/package.json`.
2. Run `npm run package -w newtab-dashboard`.
3. Run `npm run store-assets -w newtab-dashboard`. It needs network access and Chromium from Playwright (`npx playwright install chromium`), or the path to Chromium in the `PLAYWRIGHT_CHROMIUM` variable.
4. Check the images in `src/newtab-dashboard/release/store/`.
5. Upload `src/newtab-dashboard/release/newtab-dashboard-<version>.zip` to the Developer Dashboard.
6. Fill in the form from this document: the EN description first. Then add the SK language with its description and images.
7. Enter the privacy policy URL in the form: `https://supertab.softverse.space/privacy/` (SK: `/sk/privacy/`). The `website.yml` workflow deploys the page (ADR-0027).
8. Add the contact e-mail `info@softverse.sk` and the website `https://supertab.softverse.space`.
9. Submit for review. The review usually takes a few days. The optional permissions `<all_urls>` and `history` can make it longer.
