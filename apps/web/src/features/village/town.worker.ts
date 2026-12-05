/**
 * V26-99 (S26 open time): the whole static map — the town, the civic places, the buildings, their merge per material
 * class and map area, the walk grid — is built here, off the main thread (`scene-build.ts`), usually while the scene
 * chunk still downloads (`town-prefetch.ts`). The result comes back as transferred typed arrays; the scene only creates
 * the three objects. Round 2: the result is kept in IndexedDB under the job's hash and this worker's own URL (which
 * carries the build's content hash), so a later visit — and the installed app — reads it instead of building; the
 * signs' atlas pages kept by the page under the same key come back decoded (ImageBitmaps), so nothing is drawn either.
 */
import type { AtlasRecording } from './sign-atlas';
import {
  SCENE_BUILD_FORMAT,
  type SceneBuild,
  type TownJob,
  buildBuffers,
  buildBytes,
  buildStatic,
  jobKey,
} from './scene-build';
import {
  ATLAS_STORE,
  type AtlasEntry,
  SCENE_STORE,
  openSceneDb,
  readEntry,
  writeEntry,
} from './scene-store';

export type { TownJob };

/** Sent before the result while building: the signs' drawing calls (the page draws the atlas meanwhile). */
export interface TownAtlas {
  atlas: AtlasRecording;
}

export interface TownResult {
  build: SceneBuild;
  /** Where the build came from and how long it took here (ms). */
  source: 'built' | 'cache';
  ms: number;
  /** The key the build is kept under (the page keeps the atlas pages under it); null when not kept. */
  key: string | null;
  /** The atlas pages of an earlier visit, decoded upside down (as a canvas texture is uploaded). */
  atlasImages: ImageBitmap[] | null;
}

/** What the page asks: build `job`, using / filling the cache unless `cache` is false. */
export interface TownRequest {
  job: TownJob;
  cache: boolean;
}

const scope = self as unknown as {
  onmessage: ((e: MessageEvent<TownRequest>) => void) | null;
  postMessage(message: TownResult | TownAtlas | { error: string }, transfer: Transferable[]): void;
  location: { href: string };
  close(): void;
  indexedDB?: IDBFactory;
  navigator?: { storage?: { estimate?: () => Promise<{ usage?: number; quota?: number }> } };
};

/** A build larger than this is not kept (it is ~15 – 30 MB today). */
const MAX_BYTES = 120 * 1024 * 1024;

/** Whether a build of `bytes` may be kept: not too large, and room left in the origin's quota. */
async function roomFor(bytes: number): Promise<boolean> {
  if (bytes > MAX_BYTES) return false;
  try {
    const est = await scope.navigator?.storage?.estimate?.();
    if (est?.quota !== undefined && est.quota - (est.usage ?? 0) < bytes * 1.5) return false;
  } catch {
    // no estimate: try anyway
  }
  return true;
}

/** The kept atlas pages, decoded; null when there are none or one fails to decode. */
async function atlasImages(db: IDBDatabase, key: string): Promise<ImageBitmap[] | null> {
  const entry = await readEntry<AtlasEntry>(db, ATLAS_STORE, key);
  if (!entry?.pages.length || typeof createImageBitmap !== 'function') return null;
  try {
    return await Promise.all(
      entry.pages.map((b) =>
        createImageBitmap(b, {
          imageOrientation: 'flipY',
          premultiplyAlpha: 'none',
          colorSpaceConversion: 'none',
        }),
      ),
    );
  } catch {
    return null;
  }
}

scope.onmessage = async (e) => {
  const t0 = performance.now();
  try {
    const { job, cache } = e.data;
    const key = `${jobKey(job)}|${scope.location.href}`;
    const db = cache ? await openSceneDb(scope.indexedDB) : null;
    const cached = db ? await readEntry<SceneBuild>(db, SCENE_STORE, key) : null;
    if (db && cached && cached.format === SCENE_BUILD_FORMAT) {
      const images = await atlasImages(db, key);
      db.close();
      scope.postMessage(
        {
          build: cached,
          source: 'cache',
          ms: Math.round(performance.now() - t0),
          key,
          atlasImages: images,
        },
        [...buildBuffers(cached), ...(images ?? [])],
      );
      scope.close();
      return;
    }
    const build = buildStatic(job, { atlas: (atlas) => scope.postMessage({ atlas }, []) });
    const ms = Math.round(performance.now() - t0);
    // the copy for the cache is taken first (put clones synchronously), then the buffers move to the page
    const keep = !!db && (await roomFor(buildBytes(build)));
    const writing = db && keep ? writeEntry(db, SCENE_STORE, key, build) : null;
    scope.postMessage(
      { build, source: 'built', ms, key: keep ? key : null, atlasImages: null },
      buildBuffers(build),
    );
    if (writing) await writing;
    db?.close();
  } catch (err) {
    scope.postMessage({ error: err instanceof Error ? err.message : String(err) }, []);
  }
  // the page does not terminate a worker that answered: it ends itself once the cache is written
  scope.close();
};
