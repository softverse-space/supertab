// Generates the product pages public/index.html (EN) and public/sk/index.html (SK) from one template (ADR-0027).
// Edit the texts here, then run `npm run pages -w website`. Commit the generated HTML.
// The privacy pages (public/privacy/, public/sk/privacy/) are written by hand.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../public', import.meta.url));
const SITE = 'https://supertab.softverse.space';

const icon = (name, cls = 'icon') => `<svg class="${cls}" aria-hidden="true"><use href="/icons.svg#i-${name}"/></svg>`;

/** Screenshot in a glass window frame. Width and height prevent layout shift. */
function shot(lang, scene, alt, { eager = false, caption = '', crop = '' } = {}) {
  const src = (w) => `/img/${lang}/${scene}-${w}.webp`;
  return `<figure class="shot${crop ? ` crop-${crop}` : ''}">
          <div class="bar" aria-hidden="true"><i></i><i></i><i></i></div>
          <img src="${src(1280)}" srcset="${src(1280)} 1280w, ${src(2560)} 2560w" sizes="(min-width: 76rem) 76rem, 100vw"
            width="1280" height="800" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" />
          ${caption ? `<figcaption>${caption}</figcaption>` : ''}
        </figure>`;
}

const checks = (items) =>
  `<ul class="checks">${items.map(([ic, b, s]) => `\n            <li>${icon(ic)}<div><b>${b}</b> <span>${s}</span></div></li>`).join('')}
          </ul>`;

/** Mini diagrams of the four header layouts, like in Settings › Appearance › Header. */
// Shapes are CSS classes (styles.css, .mini.<layout>): the CSP does not allow inline styles.
const LAYOUT_SHAPES = { corner: '<i></i><i class="s"></i>', center: '<i></i><i class="s"></i>', bar: '<i></i><i class="s"></i>', custom: '<i></i><i class="s"></i>' };

const T = {
  en: {
    lang: 'en',
    dir: '/',
    other: { href: '/sk/', label: 'Slovensky', lang: 'sk' },
    privacyUrl: '/privacy/',
    title: 'SuperTab Dashboard: a calm, organized new tab for Chrome',
    description:
      'SuperTab turns every new tab into a personal dashboard: bookmark folders, ⌘K search, weather, calendar, tasks and more. No account, no tracking.',
    skip: 'Skip to content',
    nav: { features: 'Features', widgets: 'Widgets', customize: 'Customize', privacy: 'Privacy', faq: 'FAQ' },
    cta: 'Coming soon to Chrome',
    ctaLong: 'Coming soon to the Chrome Web Store',
    hero: {
      eyebrow: 'New tab extension for Chrome',
      title: 'Your new tab,<br />calm and organized.',
      lead: 'SuperTab turns every new tab into a personal dashboard. Your bookmark folders, the sites you visit most and the widgets you need are on one page, ready the moment you open a tab.',
      secondary: 'See what it does',
      meta: [
        ['lock', 'No account'],
        ['eye-off', 'No ads, no tracking'],
        ['languages', 'English and Slovak'],
      ],
      alt: 'SuperTab dashboard with bookmark groups, top sites, weather, calendar and tasks on a lake photo background',
    },
    stats: [
      ['10', 'widgets'],
      ['4', 'header layouts'],
      ['22', 'background photos'],
      ['⌘K', 'search on any page'],
    ],
    bookmarks: {
      eyebrow: 'Bookmarks',
      title: 'Your bookmarks, finally in order.',
      lead: 'Pin any bookmark folder as a group. Chrome bookmarks stay the only source, so nothing is copied and everything stays in sync.',
      items: [
        ['folder-open', 'Any folder, any depth.', 'Pin a whole folder or just one subfolder. Subfolders open in a window with breadcrumbs.'],
        ['layout-grid', 'Three views.', 'Cards with page previews, app icons or a compact list. Each group has its own view and color.'],
        ['move', 'Drag and drop.', 'Reorder links, move them between groups or drop a link from the address bar. Delete with Undo.'],
        ['app-window', 'Open as a tab group.', 'One click opens all links of a folder as a colored Chrome tab group.'],
      ],
      alt: 'Bookmark groups Work, Dev and Fun with colored panels and app icons',
    },
    search: {
      eyebrow: 'Search',
      title: 'Find anything with one shortcut.',
      lead: 'Press ⌘K (Ctrl+K on Windows) on the new tab or on any other page. One field searches your bookmarks, your history and the web.',
      items: [
        ['search', 'Bookmarks first.', 'Results show the folder path, so you know which "Docs" you open.'],
        ['history', 'History, if you want it.', 'Turn on search in the last 90 days of browsing history. It stays in your browser.'],
        ['globe', 'The web and YouTube.', 'Search with your default search engine or YouTube, or type an address to open it.'],
        ['keyboard', 'Keyboard first.', '<kbd>↑</kbd> <kbd>↓</kbd> to select, <kbd>Enter</kbd> to open, <kbd>⌘</kbd> <kbd>Enter</kbd> for a new tab, <kbd>Esc</kbd> to close.'],
      ],
      alt: 'The ⌘K search palette with bookmark and web results over a blurred dashboard',
    },
    widgets: {
      eyebrow: 'Widgets',
      title: 'Widgets you will actually use.',
      lead: 'Add only what you need. A bigger panel shows more detail, and every widget works in light and dark mode.',
      alt: 'Weather, calendar, tasks and exchange rate widgets in light mode on a beach photo',
      optional: 'permission',
      items: [
        ['cloud-sun', 'Weather', 'Hourly and 7-day forecast, rain outlook, wind, UV, sunrise and sunset. Data from Open-Meteo.'],
        ['calendar', 'Calendar', 'Month or year view with week numbers and public holidays.'],
        ['list-checks', 'Tasks', 'A simple to-do list that syncs with your settings.'],
        ['arrow-left-right', 'Exchange rates', 'A converter and daily ECB rates for the currencies you choose.'],
        ['layout-dashboard', 'Top Sites', 'The sites you visit most, as a clean row of icons.'],
        ['rotate-ccw', 'Recently closed', 'Bring back a tab you closed by mistake.', true],
        ['download', 'Downloads', 'Your latest files with progress. Open, show in folder, pause or resume.', true],
        ['timer', 'Time online', 'Active time per site for today, 7 or 30 days. Measured only in your browser.', true],
        ['clock', 'Clock and date', 'Time, date and name days. Place it anywhere in the Custom layout.'],
        ['search', 'Search', 'The search field as a widget, for the Custom layout.'],
      ],
    },
    layout: {
      eyebrow: 'Layout',
      title: 'Arrange it your way.',
      lead: 'Every panel sits on a flexible grid. Turn on edit mode, then drag panels and resize them by their edges.',
      items: [
        ['move', 'Drag and resize.', 'Groups and widgets snap to a 14-column grid that scales with the window.'],
        ['keyboard', 'No mouse needed.', 'The move menu of each panel and the arrow keys move and resize panels too.'],
        ['scaling', 'Interface size.', 'Make the whole dashboard smaller or larger, from 80 to 115 %.'],
      ],
      layoutsTitle: 'Four header layouts',
      layouts: [
        ['corner', 'Top left'],
        ['center', 'Center'],
        ['bar', 'One line'],
        ['custom', 'Custom'],
      ],
      alt: 'A layout with a large clock, weather and tasks on the left and bookmark groups in icon and list views on a city photo',
    },
    customize: {
      eyebrow: 'Customize',
      title: 'Make it yours.',
      lead: 'All settings are in one panel with four tabs. Change something and see the result at once.',
      alt: 'The settings panel with Mode and color, Header and Background sections',
      map: [
        ['layout-dashboard', 'Content', ['Pin bookmark folders as groups', 'Add or remove widgets']],
        [
          'palette',
          'Appearance',
          [
            'Light, dark or system mode',
            'Theme color from the background or 9 presets',
            'Header layout',
            '22 photos, 7 gradients, your own image or URL',
            'Panel blur, opacity, shadow and corners',
            'Interface size',
          ],
        ],
        ['sliders-horizontal', 'Features', ['Search in browsing history', 'Search shortcut', 'Page previews of your bookmarks']],
        ['database-backup', 'Data', ['Back up your whole setup to a file', 'Restore it on any computer', 'Sync with your Chrome account']],
      ],
    },
    privacy: {
      eyebrow: 'Privacy',
      title: 'Private by design.',
      lead: 'SuperTab has no account, no server and no analytics. Your bookmarks, history and screenshots never leave your browser.',
      cards: [
        ['shield-check', 'No tracking', 'No ads, no analytics, no remote code. The extension does not collect data for its author.'],
        ['lock', 'Stays on your device', 'Previews, images and time online are stored in your browser only. Sync goes through your own Chrome account, only if you turn it on.'],
        ['zap', 'Ask only when needed', 'Extra permissions are optional. The extension asks only when you turn the feature on, and you can turn it off again.'],
      ],
      permTitle: 'Optional permissions',
      perms: [
        ['history', 'History', 'Search your browsing history in the ⌘K palette.'],
        ['app-window', 'Tabs', 'Recently closed tabs and time online.'],
        ['download', 'Downloads', 'The Downloads widget.'],
        ['image', 'Access to sites', 'Screenshots for page previews of your bookmarks.'],
      ],
      link: 'Read the privacy policy',
    },
    faq: {
      title: 'Questions and answers',
      items: [
        ['Is my data sent anywhere?', 'No. The extension has no server. The weather comes from Open-Meteo, exchange rates from the ECB through Frankfurter and photos from Unsplash. These services receive only the request itself, never your bookmarks or history.'],
        ['Does it change my bookmarks?', 'Only when you tell it to: add, edit, move or delete a link on the dashboard. All changes go straight to your Chrome bookmarks, so the bookmark manager and other devices see them too.'],
        ['How do I move my setup to another computer?', 'Open Settings › Data › Backup and restore, export the setup to a JSON file and import it on the other computer. Or turn on sync with your Chrome account. Groups find their folders by name.'],
        ['Can I change the ⌘K shortcut?', 'Yes. Open chrome://extensions/shortcuts and set the shortcut you like. On Windows and Linux, the default is Ctrl+K.'],
        ['Does it work in Edge, Brave or Arc?', 'SuperTab is built for Chrome 130 and later. Other Chromium browsers can install Chrome Web Store extensions, but we test only in Chrome.'],
        ['Which languages does it support?', 'English and Slovak. The extension follows the language of your browser.'],
      ],
    },
    final: {
      title: 'Open a new tab you will enjoy.',
      lead: 'SuperTab Dashboard is coming to the Chrome Web Store soon.',
    },
    footer: { privacy: 'Privacy policy', contact: 'Contact', by: 'SuperTab Dashboard by Softverse' },
  },

  sk: {
    lang: 'sk',
    dir: '/sk/',
    other: { href: '/', label: 'English', lang: 'en' },
    privacyUrl: '/sk/privacy/',
    title: 'SuperTab Dashboard: pokojná a prehľadná nová karta pre Chrome',
    description:
      'SuperTab zmení každú novú kartu na osobný dashboard: priečinky bookmarkov, hľadanie ⌘K, počasie, kalendár, úlohy a ďalšie. Bez účtu a bez sledovania.',
    skip: 'Preskočiť na obsah',
    nav: { features: 'Funkcie', widgets: 'Widgety', customize: 'Nastavenia', privacy: 'Súkromie', faq: 'Otázky' },
    cta: 'Čoskoro v Chrome',
    ctaLong: 'Čoskoro v Chrome Web Store',
    hero: {
      eyebrow: 'Nová karta pre Chrome',
      title: 'Nová karta,<br />pokojná a prehľadná.',
      lead: 'SuperTab zmení každú novú kartu na osobný dashboard. Priečinky bookmarkov, najnavštevovanejšie stránky a widgety, ktoré potrebujete, sú na jednej stránke hneď po otvorení karty.',
      secondary: 'Pozrite si funkcie',
      meta: [
        ['lock', 'Bez účtu'],
        ['eye-off', 'Bez reklám a sledovania'],
        ['languages', 'Slovensky a anglicky'],
      ],
      alt: 'Dashboard SuperTab so skupinami bookmarkov, top stránkami, počasím, kalendárom a úlohami na fotke jazera',
    },
    stats: [
      ['10', 'widgetov'],
      ['4', 'rozloženia hlavičky'],
      ['22', 'fotiek na pozadie'],
      ['⌘K', 'hľadanie na každej stránke'],
    ],
    bookmarks: {
      eyebrow: 'Bookmarky',
      title: 'Bookmarky konečne v poriadku.',
      lead: 'Pripnite ľubovoľný priečinok bookmarkov ako skupinu. Zdrojom zostanú bookmarky Chrome, takže sa nič nekopíruje a všetko je vždy aktuálne.',
      items: [
        ['folder-open', 'Ľubovoľný priečinok.', 'Pripnite celý priečinok alebo len jeden podpriečinok. Podpriečinky sa otvoria v okne s navigáciou.'],
        ['layout-grid', 'Tri zobrazenia.', 'Karty s náhľadmi stránok, ikony aplikácií alebo kompaktný zoznam. Každá skupina má vlastné zobrazenie aj farbu.'],
        ['move', 'Ťahajte a pustite.', 'Meňte poradie odkazov, presúvajte ich medzi skupinami alebo pustite odkaz z panela s adresou. Vymazanie sa dá vrátiť.'],
        ['app-window', 'Otvoriť ako skupinu kariet.', 'Jedným klikom otvoríte všetky odkazy priečinka ako farebnú skupinu kariet Chrome.'],
      ],
      alt: 'Skupiny bookmarkov Práca, Dev a Voľný čas s farebnými panelmi a ikonami aplikácií',
    },
    search: {
      eyebrow: 'Hľadanie',
      title: 'Nájdite čokoľvek jednou skratkou.',
      lead: 'Stlačte ⌘K (vo Windows Ctrl+K) na novej karte alebo na akejkoľvek inej stránke. Jedno pole hľadá v bookmarkoch, histórii aj na webe.',
      items: [
        ['search', 'Najprv bookmarky.', 'Výsledky ukazujú cestu priečinka, takže viete, ktoré „Dokumenty“ otvárate.'],
        ['history', 'História, ak chcete.', 'Zapnite hľadanie v histórii za posledných 90 dní. Zostane vo vašom prehliadači.'],
        ['globe', 'Web a YouTube.', 'Hľadajte predvoleným vyhľadávačom alebo na YouTube, alebo napíšte adresu a otvorte ju.'],
        ['keyboard', 'Klávesnica na prvom mieste.', '<kbd>↑</kbd> <kbd>↓</kbd> výber, <kbd>Enter</kbd> otvorí, <kbd>⌘</kbd> <kbd>Enter</kbd> v novej karte, <kbd>Esc</kbd> zavrie.'],
      ],
      alt: 'Paleta hľadania ⌘K s výsledkami z bookmarkov a webu nad rozmazaným dashboardom',
    },
    widgets: {
      eyebrow: 'Widgety',
      title: 'Widgety, ktoré naozaj použijete.',
      lead: 'Pridajte len to, čo potrebujete. Väčší panel ukáže viac podrobností a každý widget funguje vo svetlom aj tmavom režime.',
      alt: 'Widgety počasie, kalendár, úlohy a kurzy mien vo svetlom režime na fotke pláže',
      optional: 'povolenie',
      items: [
        ['cloud-sun', 'Počasie', 'Hodinová a 7-dňová predpoveď, zrážky, vietor, UV, východ a západ slnka. Dáta z Open-Meteo.'],
        ['calendar', 'Kalendár', 'Mesačný alebo ročný pohľad s číslami týždňov a sviatkami.'],
        ['list-checks', 'Úlohy', 'Jednoduchý zoznam úloh, ktorý sa synchronizuje s nastaveniami.'],
        ['arrow-left-right', 'Kurzy mien', 'Prevodník a denné kurzy ECB pre meny, ktoré si vyberiete.'],
        ['layout-dashboard', 'Top Sites', 'Najnavštevovanejšie stránky ako čistý rad ikon.'],
        ['rotate-ccw', 'Nedávno zatvorené', 'Vráťte kartu, ktorú ste omylom zavreli.', true],
        ['download', 'Stiahnuté súbory', 'Posledné súbory s priebehom. Otvoriť, ukázať v priečinku, pozastaviť alebo pokračovať.', true],
        ['timer', 'Čas na webe', 'Aktívny čas na stránkach za dnes, 7 alebo 30 dní. Meria sa len vo vašom prehliadači.', true],
        ['clock', 'Hodiny a dátum', 'Čas, dátum a meniny. V rozložení Vlastné ich dáte kamkoľvek.'],
        ['search', 'Hľadanie', 'Vyhľadávacie pole ako widget pre rozloženie Vlastné.'],
      ],
    },
    layout: {
      eyebrow: 'Rozloženie',
      title: 'Rozložte si to po svojom.',
      lead: 'Každý panel je na flexibilnej mriežke. Zapnite režim úprav, potom panely presúvajte a meňte ich veľkosť za okraj.',
      items: [
        ['move', 'Presúvajte a meňte veľkosť.', 'Skupiny a widgety sa prichytia k mriežke so 14 stĺpcami, ktorá sa prispôsobí oknu.'],
        ['keyboard', 'Aj bez myši.', 'Panely presuniete a zmeníte ich veľkosť aj cez menu presunu alebo šípkami.'],
        ['scaling', 'Veľkosť rozhrania.', 'Celý dashboard zmenšíte alebo zväčšíte od 80 do 115 %.'],
      ],
      layoutsTitle: 'Štyri rozloženia hlavičky',
      layouts: [
        ['corner', 'Vľavo hore'],
        ['center', 'Na stred'],
        ['bar', 'Jeden riadok'],
        ['custom', 'Vlastné'],
      ],
      alt: 'Rozloženie s veľkými hodinami, počasím a úlohami vľavo a skupinami bookmarkov v zobrazení ikon a zoznamu na fotke mesta',
    },
    customize: {
      eyebrow: 'Nastavenia',
      title: 'Prispôsobte si ju.',
      lead: 'Všetky nastavenia sú v jednom paneli so štyrmi záložkami. Zmeňte niečo a výsledok uvidíte hneď.',
      alt: 'Panel nastavení s časťami Režim a farba, Hlavička a Pozadie',
      map: [
        ['layout-dashboard', 'Obsah', ['Pripnutie priečinkov ako skupín', 'Pridanie a odstránenie widgetov']],
        [
          'palette',
          'Vzhľad',
          [
            'Svetlý, tmavý alebo systémový režim',
            'Farba podľa pozadia alebo 9 predvolieb',
            'Rozloženie hlavičky',
            '22 fotiek, 7 prechodov, vlastný obrázok alebo URL',
            'Rozmazanie, sýtosť, tieň a zaoblenie panelov',
            'Veľkosť rozhrania',
          ],
        ],
        ['sliders-horizontal', 'Funkcie', ['Hľadanie v histórii', 'Klávesová skratka hľadania', 'Náhľady stránok z bookmarkov']],
        ['database-backup', 'Dáta', ['Záloha celého nastavenia do súboru', 'Obnova na ľubovoľnom počítači', 'Synchronizácia cez účet Chrome']],
      ],
    },
    privacy: {
      eyebrow: 'Súkromie',
      title: 'Súkromie od základu.',
      lead: 'SuperTab nemá účet, server ani analytiku. Bookmarky, história a screenshoty nikdy neopustia váš prehliadač.',
      cards: [
        ['shield-check', 'Bez sledovania', 'Žiadne reklamy, analytika ani vzdialený kód. Extension nezbiera dáta pre autora.'],
        ['lock', 'Zostáva u vás', 'Náhľady, obrázky a čas na webe sú len vo vašom prehliadači. Synchronizácia ide cez váš účet Chrome, len ak ju zapnete.'],
        ['zap', 'Povolenie len keď treba', 'Ďalšie povolenia sú voliteľné. Extension ich vypýta, až keď funkciu zapnete, a môžete ich znova vypnúť.'],
      ],
      permTitle: 'Voliteľné povolenia',
      perms: [
        ['history', 'História', 'Hľadanie v histórii v palete ⌘K.'],
        ['app-window', 'Karty', 'Nedávno zatvorené karty a čas na webe.'],
        ['download', 'Stiahnuté súbory', 'Widget Stiahnuté súbory.'],
        ['image', 'Prístup k stránkam', 'Screenshoty pre náhľady stránok z bookmarkov.'],
      ],
      link: 'Prečítajte si zásady ochrany súkromia',
    },
    faq: {
      title: 'Otázky a odpovede',
      items: [
        ['Posielajú sa moje dáta niekam?', 'Nie. Extension nemá server. Počasie je z Open-Meteo, kurzy mien z ECB cez Frankfurter a fotky z Unsplash. Tieto služby dostanú len samotnú požiadavku, nikdy vaše bookmarky ani históriu.'],
        ['Mení extension moje bookmarky?', 'Len keď to chcete: pridáte, upravíte, presuniete alebo vymažete odkaz na dashboarde. Všetky zmeny idú priamo do bookmarkov Chrome, takže ich vidí aj správca bookmarkov a iné zariadenia.'],
        ['Ako prenesiem nastavenie na iný počítač?', 'Otvorte Nastavenia › Dáta › Záloha a obnova, exportujte nastavenie do súboru JSON a na druhom počítači ho importujte. Alebo zapnite synchronizáciu cez účet Chrome. Skupiny nájdu svoje priečinky podľa názvu.'],
        ['Dá sa zmeniť skratka ⌘K?', 'Áno. Otvorte chrome://extensions/shortcuts a nastavte skratku, ktorá vám vyhovuje. Vo Windows a Linuxe je predvolená Ctrl+K.'],
        ['Funguje v Edge, Brave alebo Arc?', 'SuperTab je pre Chrome 130 a novší. Iné prehliadače na báze Chromium vedia inštalovať extension z Chrome Web Store, ale testujeme len v Chrome.'],
        ['Aké jazyky podporuje?', 'Slovenčinu a angličtinu. Extension sa riadi jazykom prehliadača.'],
      ],
    },
    final: {
      title: 'Otvorte novú kartu, ktorá vás poteší.',
      lead: 'SuperTab Dashboard bude čoskoro v Chrome Web Store.',
    },
    footer: { privacy: 'Zásady ochrany súkromia', contact: 'Kontakt', by: 'SuperTab Dashboard by Softverse' },
  },
};

function page(t) {
  const L = t.lang;
  // Not a link yet: a status pill, so that it does not look like a button that does nothing.
  const soon = () => `<p class="soon">${icon('sparkles')}${t.ctaLong}</p>`;
  return `<!doctype html>
<!-- Generated by scripts/build-pages.mjs. Do not edit by hand. -->
<html lang="${L}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${t.title}</title>
    <meta name="description" content="${t.description}" />
    <meta name="color-scheme" content="light dark" />
    <meta name="theme-color" content="#f3f5f8" media="(prefers-color-scheme: light)" />
    <meta name="theme-color" content="#0e1014" media="(prefers-color-scheme: dark)" />
    <link rel="canonical" href="${SITE}${t.dir}" />
    <link rel="alternate" hreflang="en" href="${SITE}/" />
    <link rel="alternate" hreflang="sk" href="${SITE}/sk/" />
    <link rel="alternate" hreflang="x-default" href="${SITE}/" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${t.title}" />
    <meta property="og:description" content="${t.description}" />
    <meta property="og:url" content="${SITE}${t.dir}" />
    <meta property="og:image" content="${SITE}/img/${L}/1-dashboard-1280.webp" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="icon" href="/icon.png" />
    <link rel="preload" as="image" href="/img/${L}/1-dashboard-1280.webp" imagesrcset="/img/${L}/1-dashboard-1280.webp 1280w, /img/${L}/1-dashboard-2560.webp 2560w" imagesizes="(min-width: 76rem) 76rem, 100vw" />
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body>
    <a class="skip" href="#main">${t.skip}</a>

    <header class="nav">
      <a class="brand" href="${t.dir}"><img src="/icon.png" alt="" width="28" height="28" />SuperTab</a>
      <nav class="links" aria-label="${t.nav.features}">
        <a class="hide-sm" href="#bookmarks">${t.nav.features}</a>
        <a class="hide-sm" href="#widgets">${t.nav.widgets}</a>
        <a class="hide-sm" href="#customize">${t.nav.customize}</a>
        <a class="hide-sm" href="#privacy">${t.nav.privacy}</a>
        <a class="hide-sm" href="#faq">${t.nav.faq}</a>
        <a href="${t.other.href}" hreflang="${t.other.lang}" lang="${t.other.lang}">${t.other.label}</a>
      </nav>
    </header>

    <main id="main">
      <section class="hero">
        <div class="container">
          <p class="eyebrow">${icon('sparkles')}${t.hero.eyebrow}</p>
          <h1>${t.hero.title}</h1>
          <p class="lead">${t.hero.lead}</p>
          <div class="actions">
            <a class="btn primary" href="#bookmarks">${t.hero.secondary}${icon('arrow-right')}</a>
            ${soon()}
          </div>
          <ul class="meta">
            ${t.hero.meta.map(([ic, s]) => `<li>${icon(ic)}${s}</li>`).join('\n            ')}
          </ul>
          <div class="hero-shot">
        ${shot(L, '1-dashboard', t.hero.alt, { eager: true })}
          </div>
        </div>
      </section>

      <section class="tight" aria-label="${t.nav.features}">
        <div class="container">
          <ul class="stats reveal">
            ${t.stats.map(([n, s]) => `<li><strong>${n}</strong><span>${s}</span></li>`).join('\n            ')}
          </ul>
        </div>
      </section>

      <section id="bookmarks">
        <div class="container feature">
          <div class="copy reveal">
            <p class="eyebrow">${icon('bookmark')}${t.bookmarks.eyebrow}</p>
            <h2>${t.bookmarks.title}</h2>
            <p class="lead">${t.bookmarks.lead}</p>
          ${checks(t.bookmarks.items)}
          </div>
          <div class="reveal">
        ${shot(L, '1-dashboard', t.bookmarks.alt, { crop: 'groups' })}
          </div>
        </div>
      </section>

      <section id="search">
        <div class="container feature flip">
          <div class="copy reveal">
            <p class="eyebrow">${icon('search')}${t.search.eyebrow}</p>
            <h2>${t.search.title}</h2>
            <p class="lead">${t.search.lead}</p>
          ${checks(t.search.items)}
          </div>
          <div class="reveal">
        ${shot(L, '2-search', t.search.alt, { crop: 'palette' })}
          </div>
        </div>
      </section>

      <section id="widgets">
        <div class="container">
          <div class="section-head reveal">
            <p class="eyebrow">${icon('layout-grid')}${t.widgets.eyebrow}</p>
            <h2>${t.widgets.title}</h2>
            <p class="lead">${t.widgets.lead}</p>
          </div>
          <div class="widgets-shot reveal">
        ${shot(L, '3-widgets', t.widgets.alt)}
          </div>
          <div class="cards widget-cards">
            ${t.widgets.items
              .map(
                ([ic, h, p, perm]) =>
                  `<div class="card reveal"><span class="badge">${icon(ic)}</span>${perm ? `<span class="tag">${t.widgets.optional}</span>` : ''}<h3>${h}</h3><p>${p}</p></div>`,
              )
              .join('\n            ')}
          </div>
        </div>
      </section>

      <section id="layout">
        <div class="container feature">
          <div class="copy reveal">
            <p class="eyebrow">${icon('panels-top-left')}${t.layout.eyebrow}</p>
            <h2>${t.layout.title}</h2>
            <p class="lead">${t.layout.lead}</p>
          ${checks(t.layout.items)}
            <h3 class="muted sub">${t.layout.layoutsTitle}</h3>
            <div class="layouts">
              ${t.layout.layouts.map(([k, s]) => `<div class="layout"><div class="mini ${k}" aria-hidden="true">${LAYOUT_SHAPES[k]}</div>${s}</div>`).join('\n              ')}
            </div>
          </div>
          <div class="reveal">
        ${shot(L, '4-layout', t.layout.alt)}
          </div>
        </div>
      </section>

      <section id="customize">
        <div class="container">
          <div class="feature flip">
            <div class="copy reveal">
              <p class="eyebrow">${icon('palette')}${t.customize.eyebrow}</p>
              <h2>${t.customize.title}</h2>
              <p class="lead">${t.customize.lead}</p>
            </div>
            <div class="reveal">
        ${shot(L, '5-settings', t.customize.alt)}
            </div>
          </div>
          <div class="settings-map">
            ${t.customize.map
              .map(
                ([ic, h, items]) =>
                  `<div class="card reveal"><span class="badge">${icon(ic)}</span><h3>${h}</h3><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul></div>`,
              )
              .join('\n            ')}
          </div>
        </div>
      </section>

      <section id="privacy">
        <div class="container">
          <div class="privacy-band reveal">
            <div class="section-head">
              <p class="eyebrow">${icon('shield-check')}${t.privacy.eyebrow}</p>
              <h2>${t.privacy.title}</h2>
              <p class="lead">${t.privacy.lead}</p>
            </div>
            <div class="cards">
              ${t.privacy.cards.map(([ic, h, p]) => `<div class="card"><span class="badge">${icon(ic)}</span><h3>${h}</h3><p>${p}</p></div>`).join('\n              ')}
            </div>
            <h3 class="sub">${t.privacy.permTitle}</h3>
            <ul class="perm">
              ${t.privacy.perms.map(([ic, b, s]) => `<li>${icon(ic)}<b>${b}</b><span>${s}</span></li>`).join('\n              ')}
            </ul>
            <p class="center more"><a class="btn ghost" href="${t.privacyUrl}">${t.privacy.link}${icon('arrow-right')}</a></p>
          </div>
        </div>
      </section>

      <section id="faq">
        <div class="container">
          <div class="section-head reveal"><h2>${t.faq.title}</h2></div>
          <div class="faq">
            ${t.faq.items.map(([q, a]) => `<details class="reveal"><summary>${q}${icon('chevron-down')}</summary><p>${a}</p></details>`).join('\n            ')}
          </div>
        </div>
      </section>

      <section>
        <div class="container">
          <div class="cta-band reveal">
            <img src="/icon.png" alt="" width="72" height="72" loading="lazy" />
            <h2>${t.final.title}</h2>
            <p class="lead">${t.final.lead}</p>
            ${soon()}
          </div>
        </div>
      </section>
    </main>

    <footer class="site">
      <div class="container">
        <span>${t.footer.by}</span>
        <nav aria-label="Footer">
          <a href="${t.privacyUrl}">${t.footer.privacy}</a>
          <a href="mailto:info@softverse.sk">${t.footer.contact}</a>
          <a href="${t.other.href}" hreflang="${t.other.lang}" lang="${t.other.lang}">${t.other.label}</a>
        </nav>
      </div>
    </footer>
  </body>
</html>
`;
}

for (const t of Object.values(T)) {
  const dir = join(root, t.dir);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), page(t));
  console.log(`${t.dir}index.html`);
}
