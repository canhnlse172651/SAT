/**
 * V26-99 round 2: keeps the S26 signs' atlas pages for the next visit — the page hands over each drawn page as an
 * ImageBitmap (a cheap snapshot), this worker encodes them to PNG (OffscreenCanvas) and writes them to IndexedDB next to
 * the town worker's build (`scene-store.ts`), off the main thread. Then it ends itself.
 */
import { ATLAS_STORE, type AtlasEntry, openSceneDb, writeEntry } from './scene-store';

export interface AtlasKeepRequest {
  key: string;
  pages: ImageBitmap[];
}

const scope = self as unknown as {
  onmessage: ((e: MessageEvent<AtlasKeepRequest>) => void) | null;
  close(): void;
  indexedDB?: IDBFactory;
};

scope.onmessage = async (e) => {
  const { key, pages } = e.data;
  try {
    const blobs: Blob[] = [];
    for (const bitmap of pages) {
      const c = new OffscreenCanvas(bitmap.width, bitmap.height);
      const g = c.getContext('2d');
      if (!g) throw new Error('no 2d context');
      g.drawImage(bitmap, 0, 0);
      bitmap.close();
      blobs.push(await c.convertToBlob({ type: 'image/png' }));
    }
    const db = await openSceneDb(scope.indexedDB);
    if (db) {
      await writeEntry(db, ATLAS_STORE, key, { pages: blobs } satisfies AtlasEntry);
      db.close();
    }
  } catch {
    // not kept: the next visit draws the signs again
  }
  scope.close();
};
