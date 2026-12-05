/**
 * V26-99 round 2: the IndexedDB copy of the S26 static map — the worker's build (`scene`, written by `town.worker.ts`)
 * and the signs' atlas pages as PNGs (`atlas`, written by the page once they are drawn with the real fonts). Both under
 * one key: the job's hash and the worker's URL (it carries the build's content hash, so a new release never reads an
 * old copy). One entry per store; every failure (no IndexedDB, private mode, quota) reads as "not kept". Used by the
 * worker and the page — no DOM, no three.
 */
const DB = 'sat-s26';
export const SCENE_STORE = 'scene';
export const ATLAS_STORE = 'atlas';

export function openSceneDb(idb: IDBFactory | undefined): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      if (!idb) return resolve(null);
      const req = idb.open(DB, 1);
      req.onupgradeneeded = () => {
        for (const s of [SCENE_STORE, ATLAS_STORE])
          if (!req.result.objectStoreNames.contains(s)) req.result.createObjectStore(s);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export function readEntry<T>(db: IDBDatabase, store: string, key: string): Promise<T | null> {
  return new Promise((resolve) => {
    try {
      const req = db.transaction(store, 'readonly').objectStore(store).get(key);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

/**
 * Keeps `value` as the store's only entry (an older release's entry goes). The structured clone is taken synchronously
 * by `put`, so transferable buffers may be moved right after this returns.
 */
export function writeEntry(
  db: IDBDatabase,
  store: string,
  key: string,
  value: unknown,
): Promise<void> {
  return new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(store, 'readwrite');
      const s = tx.objectStore(store);
      s.clear();
      s.put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

/** The atlas pages kept for a key. */
export interface AtlasEntry {
  pages: Blob[];
}
