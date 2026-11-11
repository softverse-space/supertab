/**
 * Minimal IndexedDB wrapper for binary data (backgrounds, page previews).
 * Shared by the new tab page and the service worker (same extension origin).
 */
const DB_NAME = 'newtab-dashboard';
const DB_VERSION = 2;
/** previewMisses: URLs without og:image, so they are not fetched again too soon. */
export type StoreName = 'backgrounds' | 'previews' | 'previewMisses';

let dbPromise: Promise<IDBDatabase> | undefined;

function openDb(): Promise<IDBDatabase> {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('backgrounds')) db.createObjectStore('backgrounds');
      if (!db.objectStoreNames.contains('previews')) db.createObjectStore('previews');
      if (!db.objectStoreNames.contains('previewMisses')) db.createObjectStore('previewMisses');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function run<T>(store: StoreName, mode: IDBTransactionMode, op: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const req = op(db.transaction(store, mode).objectStore(store));
        req.onsuccess = () => resolve(req.result as T);
        req.onerror = () => reject(req.error);
      }),
  );
}

export const idbGet = <T>(store: StoreName, key: string) => run<T | undefined>(store, 'readonly', (s) => s.get(key));
export const idbPut = (store: StoreName, key: string, value: unknown) => run<void>(store, 'readwrite', (s) => s.put(value, key));
export const idbDelete = (store: StoreName, key: string) => run<void>(store, 'readwrite', (s) => s.delete(key));
export const idbClear = (store: StoreName) => run<void>(store, 'readwrite', (s) => s.clear());
export const idbCount = (store: StoreName) => run<number>(store, 'readonly', (s) => s.count());
