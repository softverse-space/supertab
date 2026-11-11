/** Normalized key for a page URL: no hash, lower-case host, no trailing slash on the root path. */
export function urlKey(raw: string): string {
  try {
    const url = new URL(raw);
    url.hash = '';
    let key = url.toString();
    if (url.pathname === '/' && !url.search) key = key.replace(/\/$/, '');
    return key;
  } catch {
    return raw;
  }
}

export function hostname(raw: string): string {
  try {
    return new URL(raw).hostname.replace(/^www\./, '');
  } catch {
    return raw;
  }
}

/** Stable hue (0-359) for a string. Used for fallback tile colors. */
export function hueFor(text: string): number {
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(hash) % 360;
}

export function isHttpUrl(raw: string | undefined): raw is string {
  return !!raw && /^https?:\/\//i.test(raw);
}

/** Adds https:// when the user types a URL without a scheme. */
export function normalizeUserUrl(input: string): string {
  const text = input.trim();
  if (!text) return text;
  if (/^[a-z][a-z0-9+.-]*:/i.test(text)) return text;
  return `https://${text}`;
}
