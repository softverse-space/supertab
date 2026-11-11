/**
 * Device-local cache for network data (weather, exchange rates) in chrome.storage.local.
 * The dashboard first shows cached data and then refreshes it (fast first paint).
 */
interface Entry<T> {
  key: string;
  at: number;
  data: T;
}

export async function readCache<T>(name: string, key: string): Promise<{ data: T; at: number } | undefined> {
  const r = await chrome.storage.local.get(`cache:${name}`);
  const entry = r[`cache:${name}`] as Entry<T> | undefined;
  return entry && entry.key === key ? { data: entry.data, at: entry.at } : undefined;
}

export async function writeCache<T>(name: string, key: string, data: T): Promise<void> {
  await chrome.storage.local.set({ [`cache:${name}`]: { key, at: Date.now(), data } satisfies Entry<T> });
}

/** Returns cached data when it is younger than ttlMs, otherwise fetches and caches new data. */
export async function cached<T>(name: string, key: string, ttlMs: number, fetcher: () => Promise<T>): Promise<T> {
  const hit = await readCache<T>(name, key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.data;
  try {
    const data = await fetcher();
    await writeCache(name, key, data);
    return data;
  } catch (e) {
    if (hit) return hit.data; // Offline: old data is better than nothing.
    throw e;
  }
}

export async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}
