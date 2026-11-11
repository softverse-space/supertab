export type SearchTarget = 'default' | 'youtube';

/** Returns a URL when the input looks like an address (e.g. "github.com", "https://x.sk/a"). */
export function asUrl(input: string): string | undefined {
  const text = input.trim();
  if (!text || /\s/.test(text)) return undefined;
  if (/^https?:\/\//i.test(text)) return text;
  if (/^localhost(:\d+)?(\/.*)?$/i.test(text)) return `http://${text}`;
  if (/^[\w-]+(\.[\w-]+)*\.[a-z]{2,}(:\d+)?(\/\S*)?$/i.test(text)) return `https://${text}`;
  return undefined;
}

/**
 * Runs a search. "default" uses chrome.search, which respects the user's default
 * search engine (Chrome Web Store policy). See docs/adr/0005-chrome-web-store-readiness.md.
 */
export async function search(query: string, target: SearchTarget): Promise<void> {
  const text = query.trim();
  if (!text) return;

  const url = target === 'default' ? asUrl(text) : undefined;
  if (url) {
    await chrome.tabs.update({ url });
    return;
  }

  if (target === 'youtube') {
    await chrome.tabs.update({ url: `https://www.youtube.com/results?search_query=${encodeURIComponent(text)}` });
    return;
  }

  await chrome.search.query({ text, disposition: 'CURRENT_TAB' });
}
