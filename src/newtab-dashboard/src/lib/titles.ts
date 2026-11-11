/**
 * Shorter bookmark titles for display (B4). The bookmark itself does not change.
 * Removes generic parts ("Domov", "Home") and the site name ("· GitHub") from page titles.
 */
const SEPARATORS = /\s+[-–—|·•»:]\s+/;
const GENERIC = new Set([
  'domov', 'home', 'homepage', 'home page', 'úvod', 'uvod', 'hlavná stránka', 'hlavna stranka', 'start', 'welcome',
  'vitajte', 'prihlásenie', 'prihlasenie', 'login', 'log in', 'sign in', 'index', 'main page', 'titulná stránka',
]);

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '');
}

/** "github.com" → "github", "dev.azure.com" → "azure". */
function siteName(url: string): string | undefined {
  try {
    const parts = new URL(url).hostname.replace(/^www\./, '').split('.');
    return parts.length >= 2 ? parts[parts.length - 2] : parts[0];
  } catch {
    return undefined;
  }
}

export function displayTitle(title: string, url = ''): string {
  const full = title.trim();
  const parts = full.split(SEPARATORS).map((p) => p.trim()).filter(Boolean);
  if (parts.length < 2) return full;
  const site = siteName(url);
  const kept = parts.filter((p, i) => {
    if (GENERIC.has(p.toLowerCase())) return false;
    // Drop the site name only at the end, e.g. "Pull requests · GitHub".
    if (i === parts.length - 1 && site && normalize(p) === normalize(site)) return false;
    return true;
  });
  return kept.length ? kept.join(' – ') : full;
}
