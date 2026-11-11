export type SearchTarget = 'default' | 'youtube';

/**
 * Runs a search. "default" uses chrome.search, which respects the user's default
 * search engine (Chrome Web Store policy). See docs/adr/0005-chrome-web-store-readiness.md.
 */
export async function search(query: string, target: SearchTarget): Promise<void> {
  const text = query.trim();
  if (!text) return;

  if (target === 'youtube') {
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(text)}`;
    await chrome.tabs.update({ url });
    return;
  }

  await chrome.search.query({ text, disposition: 'CURRENT_TAB' });
}
