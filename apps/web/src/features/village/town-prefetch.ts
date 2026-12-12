/**
 * V26-99 P2 (S26 open time): the town's worker (`town.worker.ts`) is started as soon as the S26 page's code loads —
 * (2026-12-10: or with the app, when it opens at S26 — `village-boot.ts`, `town-worker-start.ts`) —
 * long before the scene chunk (three) is ready — with the palette and the sign fonts read from the CSS tokens, so the
 * static map (round 2: town, civic places, buildings, merge, walk grid — or its cached copy) is usually ready by the
 * time the scene needs it. The scene takes the result when its own job matches (`takeTown`), else starts a worker
 * itself. No three here: this module ships with the page (`prefetchGiaiTri` loads it ahead).
 */
import { MAP, METRE } from '@sat/shared';
import { TOKENS } from './palette-tokens';
import { VILLAGE_ITEMS } from './village-items';
import type { AtlasRecording } from './sign-atlas';
import type { TownAtlas, TownJob, TownRequest, TownResult } from './town.worker';
import { newTownWorker, takeEarlyTownWorker } from './town-worker-start';

/**
 * A static map on its way: the signs' drawing calls usually come first (`atlas`, null when they come only with the
 * result — a cached build — or there is no worker), then the whole build (`result`, null without a worker).
 */
export interface TownWork {
  atlas: Promise<AtlasRecording | null>;
  result: Promise<TownResult | null>;
}

/** The map is cut into AREAS × AREAS areas (with its forest), each culled on its own. */
export const TOWN_AREAS = 4;

/** The areas of the map (the scene and the worker sort the town by them). */
export function townArea(): TownJob['area'] {
  const x0 = MAP.x0 - 3 * METRE;
  const z0 = MAP.z0 - 3 * METRE;
  const w = (MAP.x1 - MAP.x0 + 6 * METRE) / TOWN_AREAS;
  const d = (MAP.z1 - MAP.z0 + 6 * METRE) / TOWN_AREAS;
  return { x0, z0, w, d, n: TOWN_AREAS, size: Math.min(w, d) };
}

/** sRGB → linear, as three's colour management converts a CSS colour. */
const linear = (c: number) =>
  c < 0.04045 ? c * 0.0773993808 : Math.pow(c * 0.9478672986 + 0.0521327014, 2.4);

/** `#rgb` / `#rrggbb` as linear RGB, or null for any other notation. */
function hexColour(css: string): [number, number, number] | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(css);
  if (!m?.[1]) return null;
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
  const n = parseInt(h, 16);
  return [linear(((n >> 16) & 255) / 255), linear(((n >> 8) & 255) / 255), linear((n & 255) / 255)];
}

/** The palette of `el` as the worker takes it, or null when a token is not a hex colour. */
function readColours(el: Element): TownJob['colours'] | null {
  const css = getComputedStyle(el);
  const out: TownJob['colours'] = {};
  for (const [key, [name, fallback]] of Object.entries(TOKENS)) {
    const c = hexColour(css.getPropertyValue(name).trim() || fallback);
    if (!c) return null;
    out[key] = c;
  }
  return out;
}

/** The sign fonts of `el` (`--font-ui`, `--font-han`) as the scene reads them. */
export function signFonts(el: Element): { font: string; hanFont: string } {
  const css = getComputedStyle(el);
  const font = css.getPropertyValue('--font-ui').trim() || 'sans-serif';
  return { font, hanFont: css.getPropertyValue('--font-han').trim() || font };
}

/** Builds the static map in a worker; its result is null when there is no worker or it failed (the scene then builds it). */
function startWorker(job: TownJob): TownWork {
  let atlasDone: (a: AtlasRecording | null) => void = () => {};
  const atlas = new Promise<AtlasRecording | null>((r) => (atlasDone = r));
  const result = new Promise<TownResult | null>((resolve) => {
    const done = (r: TownResult | null) => {
      atlasDone(null);
      resolve(r);
    };
    // the worker started with the app when it opened at S26 (`town-worker-start.ts`), else a new one
    const worker = takeEarlyTownWorker() ?? newTownWorker();
    if (!worker) return done(null);
    // a worker that answered ends itself once it has written the cache; one that failed is ended here
    worker.onmessage = (e: MessageEvent<TownResult | TownAtlas | { error: string }>) => {
      const m = e.data;
      if ('atlas' in m) atlasDone(m.atlas);
      else if ('error' in m) {
        worker.terminate();
        done(null);
      } else done(m);
    };
    worker.onerror = () => {
      worker.terminate();
      done(null);
    };
    const request: TownRequest = { job, cache: !import.meta.env.DEV };
    worker.postMessage(request);
  });
  return { atlas, result };
}

let prefetched: { key: string; work: TownWork } | null = null;

/** Starts building the town now (the S26 page's code has loaded); `takeTown` hands it to the scene. */
export function prefetchTown(): void {
  if (prefetched || typeof document === 'undefined') return;
  const colours = readColours(document.documentElement);
  if (!colours) return;
  const job: TownJob = {
    colours,
    area: townArea(),
    items: VILLAGE_ITEMS.map((i) => i.id),
    ...signFonts(document.documentElement),
  };
  prefetched = { key: JSON.stringify(job), work: startWorker(job) };
}

/** The town for `job`: the prefetched one when it was built for the same palette and areas, else built now. */
export function takeTown(job: TownJob): TownWork {
  const ready = prefetched;
  prefetched = null;
  if (ready && ready.key === JSON.stringify(job)) return ready.work;
  return startWorker(job);
}
