import { releaseSharedLut } from '../chibi/scene-perf';
/**
 * The S26 city map (019 REQ-4, REQ-5, REQ-11 – REQ-15, NFR-9; V26-45, V26-48): the town of `city-town.ts` drawn crisp (device
 * pixel ratio up to 2, antialiasing below a pixel ratio of 2, shadows rendered once — the town does not move), seen from above at an angle
 * by an orthographic camera turned 45° (−45° on portrait phones so the band of buildings runs down the screen). The
 * HV pans anywhere up to the forest edge and zooms between the whole map (0 %) and 9 map metres across (100 %); the map
 * opens at 50 % on the chibi (AC-4.3, AC-5.1 – AC-5.3).
 *
 * The HV's own chibi (011 figure) stands on the walkable surface with a ring at its feet and a marker that shows through
 * houses; a tap walks it along the path found on the walk grid (AC-12.3 – AC-12.5), a tap on a building walks it to the
 * door and then reports the arrival (AC-12.6), "Chỉ đường" walks it to a destination without acting (REQ-15); the
 * camera follows it at every zoom above the smallest until the HV drags (REQ-13). Still on request
 * (reduced motion: the chibi jumps to its target, AC-11.5). V26-99: drawn on demand — every frame only while something
 * moves (pan, zoom, glide, a walking chibi), the decorative motion at ~30 fps, nothing at all when nothing changes; after
 * 5 s under 20 fps the resolution drops to 1 × (NFR-9), then the decorative motion to ~20 fps — it never stops. Static
 * objects keep their matrices (no per-frame recompute). V26-99 P3-1: a lost WebGL context is waited for — the scene and
 * its state (camera, zoom, chibi, walk, other HVs) are kept and redrawn when the browser restores the context; only when
 * it is not back within 3 s is an error reported (AC-11.3). Loaded lazily.
 */
import type { DrawableFigure } from '@sat/shared';
import {
  Box3,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  type EulerOrder,
  Frustum,
  GreaterDepth,
  Group,
  HemisphereLight,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  OrthographicCamera,
  PCFShadowMap,
  PlaneGeometry,
  Plane,
  Quaternion,
  Raycaster,
  RingGeometry,
  Scene,
  type Side,
  Sphere,
  SphereGeometry,
  type Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import {
  type ChibiFigureObject,
  createFigureCache,
  readChibiPalette,
  toonRamp,
} from '../chibi/figure';
import { createAdaptiveQuality, qualityLevels } from '../chibi/adaptive-quality';
import {
  type Animated,
  Builder,
  meshFromArrays,
  vcMaterial,
  disposeTemplates,
  makeTextures,
  materialFor,
  readPalette,
} from './city-art';
import {
  GATE_SIGN,
  RAIL_CUT,
  buildCarousel,
  groundHeight,
  signTexture,
  waterMeshes,
} from './city-town';
import { HOUSE_STYLE_KEYS, PLACE_STYLES } from './city-places';
import { disposeCivic } from './city-civic';
import {
  BRIDGE_ANGLE,
  OUT_ROAD,
  OUT_ROAD_X,
  BARRIER,
  TRACKS,
  RUNWAY,
  BRIDGE_DECK_HALF,
  BRIDGE_HALF_LENGTH,
  BRIDGE_MID,
  buildWalkGrid,
  CAROUSEL,
  DESTINATION_IDS,
  PARK_BLOCK,
  PLATFORM,
  PLAZA,
  findPath,
  GAZEBO,
  ITEM_PLANS,
  isWalkable,
  LOT,
  LOT_GATE,
  nearestWalkable,
  PARK_PATHS,
  TRACK_XS,
  POND,
  SPAWN,
  MAP,
  MEADOW,
  METRE,
  TOWN,
  WEST_BARRIER,
  LANE_BRIDGE,
  MOUNTAIN_PEAKS,
  VILLAGE,
  FARM_LAKE,
  CORE,
  TOWN_BLOCKS,
  TOWN_DECOR,
  destinationPoint,
  type DestinationId,
  type WalkGrid,
  WALK_SPEED,
  positionAt,
  FIGURE_SCALE,
} from '@sat/shared';
import { yieldToMain } from '../../lib/yield-to-main';
import { SignAtlas } from './sign-atlas';
import { signFonts, takeTown, townArea } from './town-prefetch';
import { type HitGeometry, type SceneBuild, type TownJob, buildStaticSteps } from './scene-build';
import type { AtlasKeepRequest } from './atlas-keeper.worker';
import type { ItemId, VillageItem } from './village-items';

export interface Anchor {
  x: number;
  y: number;
}

export interface VillageViewState {
  /** The zoom level p of §7: 0 = the whole map (smallest), 0.5 = the initial view, 1 = 9 m across (largest). */
  zoom: number;
  minZoom: number;
  maxZoom: number;
  /** The ground point at the centre of the map's part of the window. */
  target: [number, number];
  /** Px per map metre now and at the two ends (§7 "Tỷ lệ"). */
  pxPerMetre: number;
  minPxPerMetre: number;
  maxPxPerMetre: number;
  /** The forest edge: the limit of a walk and of `target` (AC-5.1, AC-12.4). */
  map: [number, number, number, number];
}

/** What QA reads from `[data-village]` about the chibi and the places to tap. */
export interface CityQa {
  player: {
    x: number;
    z: number;
    sx: number;
    sy: number;
    walking: boolean;
    onWalk: boolean;
    facing: number;
  } | null;
  follow: boolean;
  /** Draw calls of the last frame. */
  calls: number;
  /** The walking target (the view centre is `target` of the view state). */
  goal: { x: number; z: number } | null;
  pending: ItemId | null;
  /** The "Chỉ đường" destination being walked to (REQ-15), if any. */
  guide: DestinationId | ItemId | null;
  /** How many 3D icons of the "Chỉ đường" menu are drawn (AC-14.7, NFR-10). */
  icons: number;
  /** Per drawn icon, the part of its side the place spans (AC-14.7: ≥ 0.8 across or down). */
  iconSpan: Partial<Record<DestinationId, number>>;
  path: { length: number; grid: number } | null;
  /** 022 V26-57 (QA): checklist features and style keys per place, tappable parts (screen px), the plane, motion. */
  features: Record<string, string[]>;
  styles: Record<string, string[]>;
  /** 022 AC-22.3 (QA): the decorative houses with their style keys (same vocabulary as `styles`). */
  houses: { x: number; z: number; style: string[] }[];
  parts: Record<string, Record<string, [number, number]>>;
  /** Screen size (px, the larger side) of each tappable part and of the whole building. */
  featureBoxes: Record<string, Record<string, number>>;
  plane: { x: number; z: number } | null;
  /** Animated parts moving in the last frame (0 while still). */
  motion: number;
  /** The runway's and the tracks' length on screen (px). */
  runwayPx: number;
  tracksPx: number;
  barrier: [number, number, number, number];
  outRoad: [number, number];
  spawn: { x: number; z: number };
  doors: Record<string, [number, number, number, number]>;
  spots: Record<string, [number, number]>;
}

export interface VillageHandle {
  resize(): void;
  /** Zoom by a factor around a point of the host (px), or its centre. */
  zoomBy(factor: number, at?: { x: number; y: number }): void;
  /** Pan by a drag of the HV (px); stops following the chibi (AC-13.2). */
  panBy(dx: number, dy: number): void;
  /** Bring a building fully into view (keyboard focus, AC-11.2). */
  reveal(id: ItemId): void;
  setHighlight(id: ItemId | null): void;
  /** The building under a point of the host (px), if any. */
  pick(x: number, y: number): ItemId | null;
  /** A tap on the map (AC-12.3, AC-12.5) — walk to the nearest walkable point. */
  walkToPoint(x: number, y: number): void;
  /** A tap on a building (AC-12.6): walk to its door, then `onArrive`; at once when already there. */
  walkToItem(id: ItemId): void;
  /**
   * "Chỉ đường" (REQ-15): walk to a destination — a building's door is highlighted on the way, the chibi turns to the
   * door on arrival and nothing opens; `'here'` when the chibi already stands there (AC-15.4) and nothing happens.
   */
  guideTo(id: DestinationId): 'walk' | 'here';
  /**
   * 023 "Đi tới" (AC-13.1 – AC-13.4): walk to a building's door like "Chỉ đường" — highlighted on the way, turned to the door,
   * nothing opens; `'here'` when the chibi already stands there.
   */
  guideToItem(id: ItemId): 'walk' | 'here';
  /** "Lịch sử xu" (AC-12.9): stop the chibi only when it is walking to a building to open it. */
  cancelPending(): void;
  /** Stop where the chibi is and forget the target and the pending building (AC-12.9). */
  stop(): void;
  /** "Về nhân vật" (AC-13.3). */
  recenter(): void;
  setFigure(figure: DrawableFigure): void;
  setMoving(on: boolean): void;
  /** V26-86: walking glide on / off (reduced motion only). */
  setWalk(on: boolean): void;
  view(): VillageViewState;
  /** QA hooks; `lean` (perf harness, `qaHooksLean`) = only the player / walk state, no per-place projections. */
  qa(lean?: boolean): CityQa | Partial<CityQa>;
  fps(): number;
  /**
   * V26-99 P1-1 (ADR-0014): S26 unmounts for a screen of the Giải trí visit — the drawing stops, the page's callbacks are
   * dropped, the walk ends, the other HVs go (the HV left the city, 020 AC-1.4) and the canvas leaves the page; the town,
   * its GPU buffers, textures, shadows and icons stay for the return.
   */
  park(): void;
  /**
   * Back on S26: the canvas goes into the new page's `host` with its callbacks; S26 opens as on a first visit (the chibi
   * where `options.start` says, AC-12.2; the first view, AC-4.3) without building anything — the first frame reports
   * `onDrawn` again.
   */
  attach(host: HTMLElement, options: VillageOptions): void;
  /** The WebGL context is lost (a parked map in this state is rebuilt, not reused). */
  lost(): boolean;
  /* ---- 020 'Thành phố trực tuyến' layer ---- */
  /** Draws the other HVs of the city (AC-1.2, REQ-2); a missing id is removed. */
  setOthers(list: readonly OtherSpec[]): void;
  /** V26-99 P2-4: adds or updates just these HVs (the others stay as they are). */
  upsertOthers(list: readonly OtherSpec[]): void;
  /** V26-99 P2-4: removes these HVs. */
  removeOthers(ids: readonly string[]): void;
  /** The other HV under a point of the host (px), if any (AC-3.1). */
  pickOther(x: number, y: number): string | null;
  /** 'Đi tới' (AC-3.4): walk to the walkable point nearest a map point. */
  walkToWorld(x: number, z: number): void;
  /** Where the HV's chibi stands now. */
  ownPosition(): { x: number; z: number };
  dispose(): void;
}

/** Another HV drawn on the map (020): their walk started `startedAt` (performance.now()) along `path`. */
export interface OtherSpec {
  id: string;
  figure: DrawableFigure;
  path: readonly { x: number; z: number }[];
  startedAt: number;
}

/** Screen anchors of the other HVs (head top), for their DOM names / buttons / bubbles. */
export type OthersView = Record<
  string,
  { x: number; y: number; visible: boolean; /** body centre (taps, QA) */ bx: number; by: number }
>;

export interface VillageOptions {
  items: readonly VillageItem[];
  moving: boolean;
  /**
   * V26-86: the chibis walk with the walking animation (false only under reduced motion, AC-11.5) — a slow device that
   * stopped the decorative motion (AC-11.6) still walks.
   */
  walk: boolean;
  /**
   * Room taken by the page's bars over the map (px): names and "Về nhân vật" keep clear of top / bottom; `mapTop` = the
   * bottom of the top bar — the zoom and the first view use the map part = the window minus the top bar only (§7).
   */
  insets: () => { top: number; bottom: number; left?: number; mapTop?: number };
  /** Where the chibi stands first: in front of this building (back from S27 / S24), else the plaza (AC-12.2). */
  start: ItemId | null;
  onView: (anchors: Record<ItemId, Anchor>, view: VillageViewState) => void;
  /** The chibi reached the door of the building it was sent to (AC-12.6). */
  onArrive: (id: ItemId) => void;
  /** The map cannot go on (V26-99 P3-1: 'contextLost' = the WebGL context did not come back within 3 s). */
  onError: (reason: 'contextLost') => void;
  /**
   * V26-99 P3-1: a lost WebGL context is being restored and it takes more than 1 s (true) — or it is back (false): the page
   * shows a small "Đang tải lại hình…" meanwhile.
   */
  onRestoring?: (slow: boolean) => void;
  /** 020: the HV's own chibi got a new target (or stopped) — the server is told (AC-2.1). */
  onWalk?: (to: { x: number; z: number } | null) => void;
  /** Perf plan 5: the chibi set off for this building's door — the page fetches the screen behind it meanwhile. */
  onHeading?: (id: ItemId) => void;
  /** 020: screen anchors of the other HVs, every frame they or the view move. */
  onOthers?: (view: OthersView) => void;
  /** V26-49: the 3D icons of the "Chỉ đường" destinations (PNG data URLs), as they are drawn (AC-14.7, AC-14.8). */
  onIcons?: (icons: Partial<Record<DestinationId, string>>) => void;
  /** The map has been drawn on the screen for the first time (AC-4.7: the loading screen closes then). */
  onDrawn?: () => void;
}

const ELEVATION = (55 * Math.PI) / 180;
/** Height (m) of the chibi's middle: the point the view centres and the QA hook reports. */
const CHIBI_MID = 0.6;
/** A floating name's footprint (px): a building counts as in view when its name fits too (AC-11.2). */
const LABEL_W = 150;
const LABEL_H = 56;
/** AC-13.1: the walking chibi stays this far (share of the window) from every edge. */
const FOLLOW_MARGIN = 0.2;
/** After a return to the map (a parked map attached again) the adaptive quality ignores the frames this long. */
const QUALITY_QUIET_MS = 3000;
/** V26-99 P3-1: a lost WebGL context shows "Đang tải lại hình…" after this long, and the error screen after RESTORE_LIMIT_MS. */
const RESTORE_NOTE_MS = 1000;
const RESTORE_LIMIT_MS = 3000;

/** Where the chibi stands when S26 opens (AC-12.2): in front of the building the HV came back from, else the plaza. */
const startPoint = (id: ItemId | null): { x: number; z: number } =>
  id ? ITEM_PLANS[id].door : SPAWN;
/**
 * Back from a building: facing away from its door (V26-87: a turned landmark's front, e.g. Nhà hàng east); at the temple's
 * gate facing east, its back to the gate (024 AC-2.5, V26-67); 0 = towards the viewer (+z).
 */
const startFacing = (id: ItemId | null): number =>
  id === 'temple' ? Math.PI / 2 : ((id ? ITEM_PLANS[id].ry : 0) ?? 0);

/** V26-99 round 2: how long after the map shows its atlas pages are kept for the next visit (ms). */
const KEEP_ATLAS_MS = 4000;

/** V26-99 P1-2: a slice of the build runs at most this long before the main thread is given back (real time). */
const SLICE_MS = 40;

/**
 * Builds the S26 map in `host` (V26-99 P1-2): in slices that give the main thread back between them (input, paint, the
 * loading screen's spinner), textures uploaded and shader programs compiled before the first frame. Resolves with the
 * handle, or null when `gone()` turned true meanwhile (everything built so far is freed).
 */
export async function buildVillage(
  host: HTMLElement,
  initial: VillageOptions,
  gone: () => boolean = () => false,
): Promise<VillageHandle | null> {
  // the page's callbacks: replaced when a parked map is attached to a new page (V26-99 P1-1, `attach`)
  let options = initial;
  // V26-99: at a pixel ratio of 2 or more the edges are fine without antialiasing (half the fill cost on phones)
  const deviceRatio = window.devicePixelRatio || 1;
  const renderer = new WebGLRenderer({ antialias: deviceRatio < 2, alpha: false });
  const ratio = Math.min(deviceRatio, 2);
  renderer.setPixelRatio(ratio);
  // V26-99 P2: no synchronous shader-log read per program in a release build (it waited for each compile in turn)
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  renderer.shadowMap.enabled = true;
  // three 0.186 removed PCFSoftShadowMap (it fell back to PCF with a warning); the shadows stay static (autoUpdate off)
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);
  /**
   * V26-99 P3-1: a lost context (an iPhone switching apps, a GPU reset) is not an error yet — the browser may give it
   * back. Everything on the CPU side is kept (scene graph, camera, the walk and its timing, the other HVs); three uploads
   * geometries, textures and programs again on the restored context. Not back within 3 s: the page shows the error.
   */
  let contextLost = false;
  let lostTimers: number[] = [];
  const clearLostTimers = () => {
    for (const t of lostTimers) window.clearTimeout(t);
    lostTimers = [];
  };
  const lost = (e: Event) => {
    e.preventDefault();
    if (contextLost || disposed) return;
    contextLost = true;
    lostTimers = [
      window.setTimeout(() => options.onRestoring?.(true), RESTORE_NOTE_MS),
      window.setTimeout(() => {
        if (contextLost && !disposed) options.onError('contextLost');
      }, RESTORE_LIMIT_MS),
    ];
  };
  // registered after three's own listener: three has set its GL state up again when this runs
  const restored = () => {
    if (!contextLost || disposed) return;
    contextLost = false;
    clearLostTimers();
    // the clear colour lives in three's per-context state; the static shadow map is drawn again
    renderer.setClearColor(P.sky);
    renderer.shadowMap.needsUpdate = true;
    quality.reset();
    options.onRestoring?.(false);
    invalidate();
  };

  const P = readPalette(host);
  // V26-99 P2: sixteenths of the whole map with its forest — each culled on its own
  const area = townArea();
  // V26-99 P2 / round 2: the static map is built by a worker (usually started with the page, `town-prefetch.ts`) while
  // this thread sets up the rest; null: built here after all
  const colours: TownJob['colours'] = {};
  for (const [k, c] of Object.entries(P)) colours[k] = [c.r, c.g, c.b];
  const job: TownJob = {
    colours,
    area,
    items: initial.items.map((i) => i.id),
    ...signFonts(host),
  };
  const townJob = takeTown(job);
  renderer.setClearColor(P.sky);
  // V26-99 P3-4: a touch screen (phones, tablets) samples textures with at most 4 × anisotropy, a desktop with 8 ×
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const anisotropy = Math.min(coarse ? 4 : 8, renderer.capabilities.getMaxAnisotropy());
  const textures = makeTextures(anisotropy);
  // V26-99 P1-3: every signboard of the town drawn into one or two shared atlases
  // (replaced by the atlas drawn from the build's recording once the build is in)
  let atlas = new SignAtlas(anisotropy);
  const scene = new Scene();
  /** V26-99 P1-2: the build gives the main thread back after each ~40 ms of work; true when the page went meanwhile. */
  let sliceAt = performance.now();
  const cut = async (force = false): Promise<boolean> => {
    if (!force && performance.now() - sliceAt < SLICE_MS) return gone();
    await yieldToMain();
    sliceAt = performance.now();
    return gone();
  };
  /**
   * V26-99 round 2: resolves once the GPU has run every command sent so far (a WebGL 2 fence polled between tasks, so
   * the main thread never blocks on it), or after `maxMs`.
   */
  const gpuIdle = async (maxMs = 2000): Promise<void> => {
    const gl = renderer.getContext();
    if (!(gl instanceof WebGL2RenderingContext)) return;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) return;
    gl.flush();
    const t0 = performance.now();
    try {
      while (performance.now() - t0 < maxMs && !gone()) {
        const st = gl.clientWaitSync(sync, 0, 0);
        if (st !== gl.TIMEOUT_EXPIRED) break;
        await new Promise((r) => window.setTimeout(r, 8));
      }
    } finally {
      gl.deleteSync(sync);
    }
  };
  /** Runs a step generator, giving the main thread back between its steps; null when the page went meanwhile. */
  const stepThrough = async <T>(steps: Generator<void, T>): Promise<{ value: T } | null> => {
    let st = steps.next();
    while (!st.done) {
      if (await cut()) return null;
      st = steps.next();
    }
    return { value: st.value };
  };
  /** The page went during the build: nothing was drawn or uploaded yet — free the canvases and the context. */
  const abortBuild = (): null => {
    atlas.dispose();
    renderer.dispose();
    try {
      if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
    } catch {
      // already gone
    }
    renderer.domElement.remove();
    return null;
  };
  // (the renderer and the textures were made in this task: the rest of the setup in the next one)
  if (await cut(true)) return abortBuild();
  const hemi = new HemisphereLight(P.wall5, P.grass2, 1.7);
  scene.add(hemi);
  const sun = new DirectionalLight(P.wall5, 1.9);
  sun.castShadow = true;
  // V26-99: a touch screen (phones, tablets) draws the static shadows into a 1024 map, a desktop into 2048
  const shadowSize = coarse ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 3;
  const sc = sun.shadow.camera;
  sc.left = -58;
  sc.right = 58;
  sc.top = 58;
  sc.bottom = -58;
  sc.near = 1;
  sc.far = 170;
  scene.add(sun, sun.target);

  /* ---------- the town and the buildings ---------- */
  const materials = new Map<string, Material>();
  /** V26-99 P2: the shared vertex-coloured material classes (`vc:…` keys), see `merge-static.ts`. */
  const classMaterials = new Map<string, Material>();
  const material = (key: string): Material => {
    let shared = classMaterials.get(key);
    if (!shared && key.startsWith('vc:')) {
      shared = vcMaterial(key, textures);
      // a class of materials drawn without tone mapping (`createMaterialClasses`)
      if (key.endsWith(':nt')) shared.toneMapped = false;
      classMaterials.set(key, shared);
    }
    if (shared) return shared;
    let m = materials.get(key);
    if (!m) {
      m = materialFor(key, P, textures);
      materials.set(key, m);
    }
    return m;
  };
  /** The town's meshes (the ground under a tap is found on them) — filled once the town is built (below). */
  const townMeshes: Mesh[] = [];
  const water = new MeshLambertMaterial({
    color: P.water.clone(),
    transparent: true,
    opacity: 0.92,
  });
  // V26-111: the farm lake's own turquoise water glints with the rest (its colour scales its vertex colours)
  const glinting: MeshLambertMaterial[] = [];
  for (const m of waterMeshes(water, P)) {
    scene.add(m);
    const mt = m.material;
    if (mt !== water && mt instanceof MeshLambertMaterial && mt.userData.shimmer) glinting.push(mt);
  }
  // (2026-12-10 perf: the water, the carousel and the signboard's text each in a task of their own on slow phones)
  if (await cut(true)) return abortBuild();
  const LAKE_GLINT = new Color(0.9, 1, 0.98);
  const WHITE = new Color(1, 1, 1);
  // the carousel of the Khu trò chơi courtyard turns slowly (still under reduced motion, AC-11.5)
  const carousel = new Group();
  {
    const cb = new Builder();
    buildCarousel(cb);
    for (const m of cb.meshes(material)) carousel.add(m);
    carousel.position.set(CAROUSEL.x, 0.075, CAROUSEL.z);
    scene.add(carousel);
  }
  if (await cut(true)) return abortBuild();
  // the gate's signboard "Khu trò chơi" (019 §7), drawn at full resolution
  const signMap = signTexture(
    anisotropy,
    getComputedStyle(host).getPropertyValue('--font-ui').trim() || 'sans-serif',
  );
  const signMat = new MeshBasicMaterial({ map: signMap, transparent: true, toneMapped: false });
  // V26-72 / V26-75: a large marquee board on top of the arch, square with the gate (owner: never askew to it) and
  // leaning back towards the viewer, so "Khu trò chơi" reads large and sharp; gold frame, navy face, bulbs round it
  const signBoard = new Group();
  {
    const S = GATE_SIGN;
    const sb = new Builder();
    sb.box('gold', 0, 0, -0.06, S.w + 0.24, S.h + 0.24, 0.12);
    sb.box('primary', 0, 0, 0, S.w, S.h, 0.14);
    for (let i = 0; i < 16; i++) {
      const u = -S.w / 2 + 0.1 + (i / 15) * (S.w - 0.2);
      for (const v of [S.h / 2 + 0.06, -S.h / 2 - 0.06]) sb.sphere('flat:lamp', u, v, 0.04, 0.055);
    }
    for (const v of [-0.4, 0, 0.4])
      for (const sx of [-1, 1]) sb.sphere('flat:lamp', sx * (S.w / 2 + 0.06), v, 0.04, 0.055);
    for (const m of sb.meshes(material)) signBoard.add(m);
    const text = new Mesh(new PlaneGeometry(S.w - 0.15, S.h - 0.1), signMat);
    text.position.z = 0.075;
    text.renderOrder = 1;
    signBoard.add(text);
    signBoard.rotation.x = -S.tilt;
    signBoard.position.set(LOT_GATE.x, S.y, LOT.z1 - 0.12 + S.z);
  }
  scene.add(signBoard);
  {
    // its mast on the arch's top
    const mb = new Builder();
    mb.cyl('gold', LOT_GATE.x, 4.95, LOT.z1 - 0.12, 0.07, 0.4, 10);
    mb.sphere('gold', LOT_GATE.x, 5.02, LOT.z1 - 0.12, 0.13, 0.13, 0.13, 10);
    for (const m of mb.meshes(material)) signBoard.parent?.add(m);
  }
  // fountain droplets
  const dropMat = new MeshBasicMaterial({ color: P.water2, transparent: true, opacity: 0.85 });
  const drops: {
    phase: number;
    angle: number;
    r0: number;
    r1: number;
    y0: number;
    y1: number;
  }[] = [];
  const dropGeo = new ConeGeometry(0.035, 0.12, 5);
  // V26-99 P2: the 24 droplets are one instanced mesh (one draw call instead of 24)
  const dropMesh = new InstancedMesh(dropGeo, dropMat, 24);
  dropMesh.frustumCulled = false;
  dropMesh.count = 0;
  scene.add(dropMesh);
  const dropMatrix = new Matrix4();
  for (let i = 0; i < 24; i++) {
    const tier = i < 14 ? 0 : 1;
    drops.push({
      phase: (i * 0.618) % 1,
      angle: (i / (tier ? 10 : 14)) * Math.PI * 2,
      r0: tier ? 0.3 : 0.6,
      r1: tier ? 0.62 : 1.18,
      y0: tier ? 1.72 : 1.2,
      y1: tier ? 1.22 : 0.43,
    });
  }

  // 022 V26-57: the places' checklist features and tappable parts are kept for QA
  const features = new Map<ItemId, string[]>();
  const parts = new Map<ItemId, Record<string, Object3D>>();
  /** 022 NFR-17 (QA): the world boxes of the checklist features of the buildings drawn without separate parts. */
  const featureMarks = new Map<ItemId, Record<string, Box3>>();
  const groups = new Map<ItemId, Group>();
  const tops = new Map<ItemId, number>();
  const rings = new Map<ItemId, Mesh>();
  const animated: Animated[] = [];
  const glowMat = new MeshBasicMaterial({
    color: P.glow,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const extraMaterials: Material[] = [water, dropMat, glowMat, signMat];

  /* ---------- V26-99 round 2: the static map, built off the main thread ----------
     The town, the civic places (V26-69 – V26-71: clock tower square, gardens, the farm, the forecourts…), the ~29
     buildings, their merge into one mesh per material class and sixteenth of the map (V26-99 P2) and the walk grid come
     from the worker (`town.worker.ts`, usually started with the page, or its IndexedDB copy) as typed arrays; this thread
     only creates the three objects, a slice at a time. Without a worker the same build runs here, step by step. */
  // V26-99 round 2: while the worker builds, the textures go to the GPU (a task each) and the signs' atlas is drawn
  // from the worker's early message (its drawing calls, sent before the merge)
  for (const t of [...textures.all, ...(signMap ? [signMap] : [])]) {
    if (await cut()) return abortBuild();
    renderer.initTexture(t);
  }
  let replay: { material: (i: number) => Material | null } | null = null;
  /** The atlas was drawn here with every font loaded: worth keeping for the next visit. */
  let atlasKeepable = false;
  const early = await Promise.race([townJob.atlas, townJob.result.then(() => null)]);
  if (gone()) return abortBuild();
  if (early) {
    atlasKeepable = SignAtlas.fontsReady(early);
    const drawn = SignAtlas.replay(early, anisotropy);
    replay = drawn;
    atlas.dispose();
    atlas = drawn.atlas;
    if (!(await stepThrough(drawn.steps))) return abortBuild();
    atlas.flush();
    for (const t of atlas.textures) {
      if (await cut(true)) return abortBuild();
      renderer.initTexture(t);
    }
  }
  const fromWorker = await townJob.result;
  if (gone()) return abortBuild();
  let build: SceneBuild;
  if (fromWorker) build = fromWorker.build;
  else {
    const done = await stepThrough(buildStaticSteps(job));
    if (!done) return abortBuild();
    build = done.value;
  }
  // the signs and the clock faces: the atlas pages drawn from the build's recording (unless drawn already)
  const images = fromWorker?.atlasImages ?? null;
  if (!replay && images?.length === build.atlas.length) {
    // V26-99 round 2: the pages drawn on an earlier visit, decoded by the worker
    const decoded = SignAtlas.fromImages(images, anisotropy);
    replay = decoded;
    atlas.dispose();
    atlas = decoded.atlas;
  } else {
    for (const b of images ?? []) b.close();
    if (!replay) {
      atlasKeepable = SignAtlas.fontsReady(build.atlas);
      const drawn = SignAtlas.replay(build.atlas, anisotropy);
      replay = drawn;
      atlas.dispose();
      atlas = drawn.atlas;
      if (!(await stepThrough(drawn.steps))) return abortBuild();
    }
  }
  const pages = replay;
  // the kept objects' materials and geometries (moving parts, signs, transparent parts)
  const madeMaterials = build.materials.map((d): Material => {
    if ('key' in d) return material(d.key);
    if ('atlas' in d) return pages.material(d.atlas) ?? glowMat;
    const map = d.map
      ? ((textures as unknown as Record<string, Texture | null>)[d.map] ?? null)
      : null;
    const params = {
      color: new Color().setRGB(...d.color),
      map,
      side: d.side as Side,
      transparent: d.transparent,
      opacity: d.opacity,
      depthWrite: d.depthWrite,
      depthTest: d.depthTest,
      toneMapped: d.toneMapped,
      vertexColors: d.vertexColors,
      alphaTest: d.alphaTest,
      polygonOffset: d.polygonOffset[0],
      polygonOffsetFactor: d.polygonOffset[1],
      polygonOffsetUnits: d.polygonOffset[2],
    };
    const m =
      d.type === 'lambert'
        ? new MeshLambertMaterial({
            ...params,
            emissive: new Color().setRGB(...(d.emissive ?? [0, 0, 0])),
          })
        : new MeshBasicMaterial(params);
    extraMaterials.push(m);
    return m;
  });
  const madeGeometries: BufferGeometry[] = [];
  for (const d of build.geometries) {
    if (await cut()) return abortBuild();
    const g = new BufferGeometry();
    for (const a of d.attributes)
      g.setAttribute(a.name, new BufferAttribute(a.array, a.itemSize, a.normalized));
    if (d.index) g.setIndex(new BufferAttribute(d.index, 1));
    for (const gr of d.groups) g.addGroup(gr.start, gr.count, gr.materialIndex);
    madeGeometries.push(g);
  }
  const objects: Object3D[] = [];
  for (const n of build.nodes) {
    if (await cut()) return abortBuild();
    let o: Object3D;
    if (n.mesh) {
      const geo = madeGeometries[n.mesh.geometry] ?? new BufferGeometry();
      const mat = Array.isArray(n.mesh.material)
        ? n.mesh.material.map((i) => madeMaterials[i] ?? glowMat)
        : (madeMaterials[n.mesh.material] ?? glowMat);
      o = new Mesh(geo, mat);
    } else o = new Group();
    o.name = n.name;
    o.position.fromArray(n.position);
    o.rotation.set(n.rotation[0], n.rotation[1], n.rotation[2], n.rotation[3] as EulerOrder);
    o.scale.fromArray(n.scale);
    if (n.matrix) {
      o.matrix.fromArray(n.matrix);
      o.matrixAutoUpdate = false;
    }
    o.visible = n.visible;
    o.renderOrder = n.renderOrder;
    o.castShadow = n.castShadow;
    o.receiveShadow = n.receiveShadow;
    o.frustumCulled = n.frustumCulled;
    o.layers.mask = n.layers;
    o.userData = n.userData;
    if (n.parent >= 0) objects[n.parent]?.add(o);
    objects.push(o);
  }
  const box3 = (b: readonly number[] | null): Box3 =>
    b ? new Box3(new Vector3(b[0], b[1], b[2]), new Vector3(b[3], b[4], b[5])) : new Box3();
  /** Taps: world-space triangles of one material side (the kept copies of the merged meshes). */
  const hitMaterials = new Map<number, Material>();
  const hitMesh = (h: HitGeometry): Mesh => {
    let m = hitMaterials.get(h.side);
    if (!m) {
      m = new MeshBasicMaterial({ side: h.side as Side });
      hitMaterials.set(h.side, m);
      extraMaterials.push(m);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(h.pos, 3));
    g.setIndex(new BufferAttribute(h.idx, 1));
    g.boundingBox = box3(h.box);
    g.boundingSphere = g.boundingBox.getBoundingSphere(new Sphere());
    return new Mesh(g, m);
  };
  const civic = objects[build.civic] ?? new Group();
  scene.add(civic);
  // the buildings' merged meshes, as they were, stay for taps out of the scene (never drawn, never uploaded); their
  // world boxes (and those of their still named parts) were taken before the merge — QA and the icons use them
  const pickRoot = new Group();
  const itemBoxes = new Map<ItemId, Box3>();
  const staticBoxes = new Map<Object3D, Box3>();
  for (const it of build.items) {
    const g = objects[it.node];
    if (!(g instanceof Group)) continue;
    const world = ITEM_PLANS[it.id];
    const across = Math.round(Math.abs(Math.sin(world.ry ?? 0))) === 1;
    const plan = { ...world, w: across ? world.d : world.w, d: across ? world.w : world.d };
    if (it.features) features.set(it.id, it.features);
    if (it.featureBoxes) {
      const boxes: Record<string, Box3> = {};
      for (const [key, b6] of Object.entries(it.featureBoxes)) boxes[key] = box3(b6);
      featureMarks.set(it.id, boxes);
    }
    if (it.parts) {
      const map: Record<string, Object3D> = {};
      for (const [key, p] of Object.entries(it.parts)) {
        let o = objects[p.node];
        if (!o) {
          // a part merged away: only where it stands
          o = new Object3D();
          o.name = key;
          if (p.matrix) o.matrix.fromArray(p.matrix);
          o.matrixAutoUpdate = false;
          o.matrixWorld.copy(o.matrix);
        }
        if (p.box) staticBoxes.set(o, box3(p.box));
        map[key] = o;
      }
      parts.set(it.id, map);
    }
    const ring = new Mesh(new RingGeometry(0.92, 1.0, 48), glowMat);
    ring.rotation.x = -Math.PI / 2;
    ring.scale.set(plan.w / 2 + 0.45, plan.d / 2 + 0.45, 1);
    ring.position.y = 0.02;
    ring.visible = false;
    ring.renderOrder = 2;
    g.add(ring);
    rings.set(it.id, ring);
    groups.set(it.id, g);
    tops.set(it.id, it.top);
    itemBoxes.set(it.id, box3(it.box));
    scene.add(g);
    if (it.pick.length) {
      const pg = new Group();
      pg.userData['id'] = it.id;
      for (const h of it.pick) pg.add(hitMesh(h));
      pickRoot.add(pg);
    }
  }
  for (const a of build.animated) {
    const obj = objects[a.node];
    if (obj) animated.push({ obj, kind: a.kind, phase: a.phase });
  }
  // the town (streets, park, houses, the forest belt…), sorted by material class and area as it was built
  for (const a of build.town) {
    if (await cut()) return abortBuild();
    const m = meshFromArrays(a, material(a.material));
    scene.add(m);
    townMeshes.push(m);
  }
  // V26-99 P2: everything static of the buildings and the civic places, one mesh per material class and sixteenth
  for (const a of build.merged) {
    if (await cut()) return abortBuild();
    const m = meshFromArrays(a, material(a.material));
    m.receiveShadow = a.receive;
    if (a.batch === null) delete m.userData['batch'];
    else m.userData['batch'] = a.batch;
    scene.add(m);
  }
  // a tap on a civic place lands on it (AC-12.5): its meshes as they were, out of the scene
  for (const h of build.ground) townMeshes.push(hitMesh(h));
  pickRoot.updateMatrixWorld(true);
  const builtWalk: WalkGrid = build.walk;
  const townRoof = new Vector3(...build.roof);
  /* ---------- the chibi, its ring, its marker, the target marker ---------- */
  // the walk grid (810 × 810 cells + flood fill): built in a task of its own before the first frame (NFR-2: the first tap
  // walks at once), V26-99 P1-4 will precompute it
  let walkGrid: WalkGrid | null = builtWalk;
  const grid = (): WalkGrid => (walkGrid ??= buildWalkGrid());
  const start = startPoint(options.start);
  const player = new Group();
  player.position.set(start.x, groundHeight(start.x, start.z), start.z);
  scene.add(player);
  const blob = new Mesh(
    new PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ map: textures.blob, transparent: true, depthWrite: false }),
  );
  blob.position.y = 0.012;
  blob.renderOrder = 1;
  player.add(blob);
  const ownRing = new Mesh(
    new RingGeometry(0.4, 0.5, 40).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ color: P.ring, transparent: true, opacity: 0.95, depthWrite: false }),
  );
  ownRing.position.y = 0.02;
  ownRing.renderOrder = 2;
  player.add(ownRing);
  // a small arrow above the head, drawn over everything, so the chibi is never lost behind a house
  const arrow = new Mesh(
    new ConeGeometry(0.16, 0.3, 4).rotateX(Math.PI),
    new MeshBasicMaterial({ color: P.ring, depthTest: false, transparent: true, opacity: 0.95 }),
  );
  arrow.renderOrder = 10;
  arrow.position.y = 2.2;
  player.add(arrow);
  const body = new Group();
  body.scale.setScalar(FIGURE_SCALE);
  player.add(body);
  const ramp = toonRamp();
  const chibiPalette = readChibiPalette(host);
  // V26-99 P2-3: every chibi of the map (the HV's own, the other HVs') merged per material, built once per figure code
  const figures = createFigureCache(chibiPalette, ramp);
  let idleFig: ChibiFigureObject | null = null;
  // the chibi's silhouette, drawn only where a house hides it (depth test 'greater'), before the chibi itself
  const ghostMat = new MeshBasicMaterial({
    color: P.ring,
    depthFunc: GreaterDepth,
    depthWrite: false,
  });
  const addGhost = (root: Object3D) => {
    const meshes: Mesh[] = [];
    root.traverse((o) => {
      if (o instanceof Mesh) meshes.push(o);
    });
    for (const m of meshes) {
      m.renderOrder = 6;
      const ghost = new Mesh(m.geometry, ghostMat);
      ghost.renderOrder = 5;
      m.add(ghost);
    }
  };
  let walkFig: ChibiFigureObject | null = null;
  /** The figure drawn now (`setFigure`). */
  let figureKey = '';

  const targetMarker = new Group();
  const tRing = new Mesh(
    new RingGeometry(0.28, 0.4, 32).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ color: P.marker, depthTest: false, transparent: true, opacity: 0.95 }),
  );
  const tDot = new Mesh(
    new RingGeometry(0, 0.1, 16).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ color: P.marker, depthTest: false, transparent: true }),
  );
  tRing.renderOrder = 9;
  tDot.renderOrder = 9;
  targetMarker.add(tRing, tDot);
  targetMarker.visible = false;
  scene.add(targetMarker);
  extraMaterials.push(
    ghostMat,
    blob.material,
    ownRing.material,
    arrow.material,
    tRing.material,
    tDot.material,
  );

  /** A walkable back yard between the two rows of a house block of the core (QA spot, AC-12.4). */
  let yardSpot: { x: number; z: number } | null = null;
  const yard = () => (yardSpot ??= findYard());
  const findYard = () => {
    for (const b of TOWN_BLOCKS) {
      if (b.kind !== 'houses' || b.r.x1 > CORE.x1 || b.r.x0 < CORE.x0) continue;
      if (b.r.z1 > CORE.z1 || b.r.z0 < CORE.z0) continue;
      const z = (b.r.z0 + b.r.z1) / 2;
      for (let x = b.r.x0 + 2.4; x < b.r.x1 - 2.4; x += 0.2)
        if (isWalkable(grid(), x, z)) return { x, z };
    }
    return { x: SPAWN.x, z: SPAWN.z };
  };
  const isItemId = (id: string): id is ItemId => options.items.some((i) => i.id === id);

  /* ---------- camera, zoom levels, limits (V26-48) ---------- */
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
  /**
   * The whole map with a strip of the forest belt (0.4 map metre) on every side: what the smallest zoom shows (AC-5.2). The
   * strip is thin because the map grew east (V26-70): at 360x640 the "Ga tàu" tracks must still be >= 40 px (022 NFR-17).
   */
  const FOREST_EDGE = 0.4 * METRE;
  const shown = {
    x0: MAP.x0 - FOREST_EDGE,
    x1: MAP.x1 + FOREST_EDGE,
    z0: MAP.z0 - FOREST_EDGE,
    z1: MAP.z1 + FOREST_EDGE,
  };
  const fitCenter = new Vector3((shown.x0 + shown.x1) / 2, 0, (shown.z0 + shown.z1) / 2);
  const target = new Vector3(player.position.x, 0, player.position.z);
  let width = 1;
  let height = 1;
  let scale = 30; // px per map unit (= horizontal px per unit of an orthographic view)
  let minScale = 3;
  let maxScale = 30;
  let azimuth = Math.PI / 4;
  let shadowAzimuth = NaN;
  let follow = true;
  let glide: { from: Vector3; to: Vector3; t0: number } | null = null;

  /** The part of the window the map is fitted into: under the page's bar, beside a docked 020 panel. */
  const free = () => {
    const i = options.insets();
    return {
      w: Math.max(1, width - (i.left ?? 0)),
      h: Math.max(1, height - (i.mapTop ?? i.top)),
    };
  };
  /** The top of the map part of the window (§7: the window minus the top bar). */
  const mapTop = () => options.insets().mapTop ?? options.insets().top;
  /** The zoom level p (0 = smallest, 1 = largest), linear in px per map metre (§7 "Mức phóng to"). */
  const level = () => (maxScale > minScale ? (scale - minScale) / (maxScale - minScale) : 0);
  const atSmallest = () => scale <= minScale * 1.0001;

  const place = () => {
    const dir = new Vector3(
      Math.sin(azimuth) * Math.cos(ELEVATION),
      Math.sin(ELEVATION),
      Math.cos(azimuth) * Math.cos(ELEVATION),
    );
    // far enough that the ground at the window's bottom edge stays in front of the camera at the smallest zoom
    const distance = 90 + height / scale;
    camera.position.copy(target).addScaledVector(dir, distance);
    camera.up.set(0, 1, 0);
    camera.lookAt(target);
    camera.far = 2 * distance + 200;
    const oy = mapTop() / 2;
    // the chibi's middle (0.6 m above the ground point the view is centred on) sits at the centre of the map part (AC-4.3)
    const lift = CHIBI_MID * Math.cos(ELEVATION);
    // a panel docked on the left (020 on wide screens): the view centre moves to the middle of the free part
    const ox = (options.insets().left ?? 0) / 2;
    camera.left = -(width / 2 + ox) / scale;
    camera.right = (width / 2 - ox) / scale;
    camera.top = (height / 2 + oy) / scale + lift;
    camera.bottom = -(height / 2 - oy) / scale + lift;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };

  /** The sun keeps to the viewer's upper left; the static shadow map is redrawn when the camera turns. */
  const placeSun = () => {
    if (shadowAzimuth === azimuth) return;
    shadowAzimuth = azimuth;
    const a = azimuth - (70 * Math.PI) / 180;
    sun.position.set(Math.sin(a) * 45, 60, Math.cos(a) * 45);
    sun.target.position.set(0, 0, 0);
    sun.target.updateMatrixWorld();
    renderer.shadowMap.needsUpdate = true;
  };

  const raycaster = new Raycaster();
  const groundPlane = new Plane(new Vector3(0, 1, 0), 0);
  const ndc = new Vector2();
  /** The ground point under a point of the host (px), written into `out` (V26-99: scratch vectors on the hot paths). */
  const groundUnder = (x: number, y: number, out = new Vector3()): Vector3 | null => {
    ndc.set((x / width) * 2 - 1, -(y / height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    return raycaster.ray.intersectPlane(groundPlane, out) ? out : null;
  };
  // scratch vectors of the per-frame paths (pan, follow, zoom): no allocation per frame (V26-99, GC pauses on phones)
  const g1 = new Vector3();
  const g2 = new Vector3();
  const sv = new Vector3();

  /**
   * The zoom range for this window (AC-5.2, §7): smallest = the whole map with 2 m of forest on every side inside the free
   * part of the window, largest = 9 map metres across its shorter side. The camera turns −45° on portrait phones.
   */
  const measure = () => {
    azimuth = height > width * 1.1 ? -Math.PI / 4 : Math.PI / 4;
    const keep = target.clone();
    target.copy(fitCenter);
    scale = 1;
    place();
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    const v = new Vector3();
    for (const [x, z] of [
      [shown.x0, shown.z0],
      [shown.x1, shown.z0],
      [shown.x0, shown.z1],
      [shown.x1, shown.z1],
    ] as const) {
      v.set(x, 0, z).applyMatrix4(camera.matrixWorldInverse);
      minX = Math.min(minX, v.x);
      maxX = Math.max(maxX, v.x);
      minY = Math.min(minY, v.y);
      maxY = Math.max(maxY, v.y);
    }
    const { w, h } = free();
    minScale = Math.max(0.5, Math.min(w / (maxX - minX), h / (maxY - minY)));
    maxScale = Math.max(minScale * 1.5, Math.min(w, h) / (9 * METRE));
    target.copy(keep);
    placeSun();
  };

  /**
   * AC-5.1: above the smallest zoom the ground point at the view centre may go anywhere inside the forest edge (the view
   * follows or is dragged there); at the smallest zoom the whole map stays in view without moving.
   */
  const clamp = () => {
    if (atSmallest()) {
      target.copy(fitCenter);
      return;
    }
    target.x = Math.min(MAP.x1, Math.max(MAP.x0, target.x));
    target.z = Math.min(MAP.z1, Math.max(MAP.z0, target.z));
  };

  /**
   * V26-107 (AC-5.1): a drag that the forest edge stops on one axis slides the view along that edge as far as the finger
   * moved (the plain clamp kept only the part of the move along the edge, so the far corners of the map grown north took
   * twice the dragging). Not into a corner, and not when the drag pushes nearly straight into the edge on the screen.
   */
  const panFrom = new Vector3();
  const slideAlongEdge = (sx: number, sy: number) => {
    const wantX = target.x;
    const wantZ = target.z;
    clamp();
    const pinX = target.x !== wantX;
    const pinZ = target.z !== wantZ;
    const len = Math.hypot(sx, sy);
    if (pinX === pinZ || !len) return;
    // the view centre moves opposite to the finger: how far it got that way, and the free axis' step on the screen
    const ux = -sx / len;
    const uy = -sy / len;
    const p0 = screenOf(panFrom.x, 0, panFrom.z);
    const p1 = screenOf(target.x, 0, target.z);
    const q = pinX ? screenOf(panFrom.x, 0, panFrom.z + 1) : screenOf(panFrom.x + 1, 0, panFrom.z);
    const done = (p1.x - p0.x) * ux + (p1.y - p0.y) * uy;
    const along = (q.x - p0.x) * ux + (q.y - p0.y) * uy;
    if (Math.abs(along) < 0.5 * Math.hypot(q.x - p0.x, q.y - p0.y) || done >= len) return;
    if (pinX) target.z += (len - done) / along;
    else target.x += (len - done) / along;
  };

  /* ---------- walking ---------- */
  let path: { x: number; z: number }[] = [];
  let pathInfo: { length: number; grid: number } | null = null;
  let walking = false;
  let pending: ItemId | null = null;
  /** The destination chosen in "Chỉ đường" and its building (highlighted while walking, no action — AC-15.1, AC-15.3). */
  let guided: { id: DestinationId | ItemId; item: ItemId | null } | null = null;
  let goal: { x: number; z: number } | null = null;
  // at a door: facing the street, back to the building (`startFacing`)
  let facing = startFacing(options.start);
  /** Turned to a building's door: north (−z) for every building, west (−x) for the temple's gate. */
  // V26-87: a landmark turned to face the centre (`ry`) is faced through its own front (Nhà hàng: west, −x)
  const doorFacing = (id: ItemId | null): number =>
    id === 'temple' ? -Math.PI / 2 : Math.PI + ((id ? ITEM_PLANS[id].ry : 0) ?? 0);
  let hover: ItemId | null = null;
  let moving = options.moving;
  let walkGlide = options.walk;
  let dirty = true;
  /** Something on the screen changed: draw it in the next frame (the loop wakes up when it was asleep, V26-99). */
  const invalidate = () => {
    dirty = true;
    wake();
  };
  player.rotation.y = facing;

  const showWalking = (on: boolean) => {
    walking = on;
    if (idleFig) idleFig.root.visible = !on;
    if (walkFig) walkFig.root.visible = on;
  };

  const updateHighlight = () => {
    const id = pending ?? guided?.item ?? hover;
    for (const [key, ring] of rings) ring.visible = key === id;
    invalidate();
  };

  const arrive = () => {
    const id = pending;
    const guide = guided;
    path = [];
    goal = null;
    targetMarker.visible = false;
    showWalking(false);
    if (guide) {
      // "Chỉ đường" (AC-15.3): at a building's door turn to it, open nothing
      guided = null;
      if (guide.item) {
        facing = doorFacing(guide.item);
        player.rotation.y = facing;
      }
      updateHighlight();
    }
    if (id) {
      facing = doorFacing(id); // turn to the door (the building is behind it, −z; the temple's gate −x)
      player.rotation.y = facing;
      pending = null;
      updateHighlight();
      options.onArrive(id);
    }
    invalidate();
  };

  const setGoal = (
    to: { x: number; z: number },
    item: ItemId | null,
    guide: { id: DestinationId | ItemId; item: ItemId | null } | null = null,
  ) => {
    glide = null;
    follow = true;
    pending = item;
    guided = guide;
    updateHighlight();
    const from = nearestWalkable(grid(), player.position.x, player.position.z);
    const found = findPath(grid(), from, to);
    goal = to;
    // 020 AC-2.1: the other HVs see this walk (the server finds the same path from its own position)
    options.onWalk?.(to);
    if (item) options.onHeading?.(item);
    pathInfo = { length: found.length, grid: found.grid };
    targetMarker.position.set(to.x, 0.1, to.z);
    targetMarker.visible = !item;
    path = found.points.slice(1);
    if (!walkGlide) {
      // reduced motion: at the target at once, no walking glide (AC-11.5; V26-86: a slow device still walks)
      player.position.set(to.x, groundHeight(to.x, to.z), to.z);
      if (path.length) {
        const last = found.points[found.points.length - 2] ?? from;
        facing = Math.atan2(to.x - last.x, to.z - last.z);
        player.rotation.y = facing;
      }
      followCamera(true);
      arrive();
      return;
    }
    if (!path.length || Math.hypot(to.x - player.position.x, to.z - player.position.z) < 0.05) {
      arrive();
      return;
    }
    showWalking(true);
    invalidate();
  };

  const step = (dt: number) => {
    let left = WALK_SPEED * dt;
    while (left > 0 && path.length) {
      const next = path[0];
      if (!next) break;
      const dx = next.x - player.position.x;
      const dz = next.z - player.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 1e-4) facing = Math.atan2(dx, dz);
      if (dist <= left) {
        player.position.x = next.x;
        player.position.z = next.z;
        left -= dist;
        path.shift();
      } else {
        player.position.x += (dx / dist) * left;
        player.position.z += (dz / dist) * left;
        left = 0;
      }
    }
    player.position.y = groundHeight(player.position.x, player.position.z);
    // turn smoothly towards the heading
    let d = facing - player.rotation.y;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    player.rotation.y += d * Math.min(1, dt * 14);
    if (!path.length) arrive();
  };

  /* ---------- camera follow (REQ-13) ---------- */
  /** The screen point (px) of a map point, written into `out` when given (no allocation per frame). */
  const screenOf = (x: number, y: number, z: number, out: Anchor = { x: 0, y: 0 }): Anchor => {
    const v = sv.set(x, y, z).project(camera);
    out.x = ((v.x + 1) / 2) * width;
    out.y = ((1 - v.y) / 2) * height;
    return out;
  };
  const followAt: Anchor = { x: 0, y: 0 };
  function followCamera(force = false) {
    if (!follow && !force) return;
    const s = screenOf(player.position.x, CHIBI_MID, player.position.z, followAt);
    const left = options.insets().left ?? 0;
    const mx = (width - left) * FOLLOW_MARGIN;
    const my = height * FOLLOW_MARGIN;
    const cx = Math.min(width - mx, Math.max(left + mx, s.x));
    const cy = Math.min(height - my, Math.max(my, s.y));
    if (Math.abs(cx - s.x) < 0.5 && Math.abs(cy - s.y) < 0.5) return;
    const a = groundUnder(s.x, s.y, g1);
    const b = groundUnder(cx, cy, g2);
    if (a && b && !atSmallest()) {
      target.add(a.sub(b));
      changed();
    }
  }

  /* ---------- render loop (V26-99: on demand) ---------- */
  let raf = 0;
  let disposed = false;
  /** Drag moves (px) received since the last frame (panBy). */
  let panX = 0;
  let panY = 0;
  let last = performance.now();
  let frames = 0;
  let fpsValue = 0;
  let fpsAt = performance.now();
  /**
   * The decorative motion (fountain, flags, carousel, bulbs, glow, the idle chibi's sway) advances and is drawn every
   * `decorMs` (~30 fps); a slow device draws it at ~20 fps — it never stops (V26-99, no feature cut on slow devices).
   */
  let decorMs = 1000 / 30;
  /**
   * V26-99 P2-6: adaptive quality instead of the old slow-device steps — after a sustained slow stretch the render
   * resolution goes down (2 → 1.5 → 1.25 → 1), then the static shadows' detail, then the decorative frame rate; back up
   * after a sustained smooth stretch. Motion, walking and decorations never stop.
   */
  const quality = createAdaptiveQuality({
    levels: qualityLevels(ratio),
    // the loop restarts its clock when it wakes (`wake`), so a gap here is a slow frame — only a hidden tab / a pause of
    // more than 1 s is ignored (V26-107: the larger map put a 25 × slow CPU at ≈ 3 fps, beyond the default 250 ms, QA TC-054)
    ignoreGapMs: 1000,
    onChange: (level) => {
      decorMs = 1000 / level.decorFps;
      if (renderer.getPixelRatio() !== level.pixelRatio) {
        renderer.setPixelRatio(level.pixelRatio);
        resize();
      }
      const size = Math.round(shadowSize * level.shadowScale);
      if (sun.shadow.mapSize.x !== size) {
        sun.shadow.mapSize.set(size, size);
        sun.shadow.map?.dispose();
        sun.shadow.map = null;
        renderer.shadowMap.needsUpdate = true;
      }
      invalidate();
    },
  });
  /** Until then the adaptive quality ignores the frames (set by `attach`; see `QUALITY_QUIET_MS`). */
  let qualityQuietUntil = 0;
  let decorAt = -Infinity;
  /** Starts the loop again when it was asleep (nothing moved, nothing changed). */
  let inFrame = false;
  /** V26-99 P1-2: no frame before the build is complete; P1-1: none while parked (a child screen shows). */
  let building = true;
  /** V26-99 P2: the parts whose geometry is uploaded after the map shows (`uploadLate`). */
  let lateParts: Object3D[] = [];
  let parked = false;
  function wake(): void {
    // inside a frame the end of that frame decides whether the loop goes on
    if (raf || disposed || inFrame || building || parked) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  const qaPoint = (x: number, z: number): [number, number] => {
    const s = screenOf(x, 0.1, z);
    return [Math.round(s.x), Math.round(s.y)];
  };
  /**
   * QA (019 TC-024 / TC-071): the first of these ground points that a tap walks to as a plain walk — inside the map
   * between the bars, and no building picked there (V26-69 put the community house #18 over the old sidewalk point).
   */
  const qaOpenPoint = (points: readonly (readonly [number, number])[]): [number, number] => {
    const top = options.insets().top + 24;
    const bottom = height - options.insets().bottom - 24;
    for (const [x, z] of points) {
      const [px, py] = qaPoint(x, z);
      if (px < 24 || px > width - 24 || py < top || py > bottom) continue;
      if (pickItem(px, py) === null) return [px, py];
    }
    const [x, z] = points[0] ?? [0, 0];
    return qaPoint(x, z);
  };

  /** The floating names' anchors: one record, written in place on every view change (no allocation per frame). */
  const anchors = {} as Record<ItemId, Anchor>;
  const project = (): Record<ItemId, Anchor> => {
    for (const item of options.items) {
      const p = ITEM_PLANS[item.id];
      anchors[item.id] = screenOf(p.x, tops.get(item.id) ?? 3, p.z, anchors[item.id]);
    }
    return anchors;
  };
  const r2 = (v: number) => Math.round(v * 100) / 100;
  const viewState = (): VillageViewState => ({
    zoom: r2(level()),
    minZoom: 0,
    maxZoom: 1,
    target: [r2(target.x), r2(target.z)],
    pxPerMetre: r2(scale * METRE),
    minPxPerMetre: r2(minScale * METRE),
    maxPxPerMetre: r2(maxScale * METRE),
    map: [MAP.x0, MAP.x1, MAP.z0, MAP.z1],
  });

  function changed() {
    clamp();
    place();
    invalidate();
    viewMoved = true;
    options.onView(project(), viewState());
  }

  /* ---------- 020: the other HVs of the city (REQ-1, REQ-2) ---------- */
  interface Other {
    spec: OtherSpec;
    group: Group;
    /** The scaled holder of the figure (hidden while far figures are drawn as tokens). */
    body: Group;
    /** Null until built (V26-99 P2-3: a few new figures per frame when many HVs arrive at once). */
    fig: ChibiFigureObject | null;
    /** The figure as given (compared by value only when the object changes). */
    figure: DrawableFigure;
    key: string;
    walking: boolean;
    /** The figure's main outfit colour and its top (hair / hat) colour, for its far token. */
    colours: { body: Color; head: Color };
  }
  /**
   * 020 NFR-3 (V26-48): when a chibi is drawn under FAR_PX px per map metre (the smallest zooms of the whole map) the
   * other HVs become small tokens in their outfit and hair colours — two instanced meshes for everyone — instead of a
   * full figure each; their names and taps stay the same. Full figures come back as soon as the view is closer.
   */
  const FAR_PX = 14;
  const TOKENS = 200;
  const tokenMat = new MeshLambertMaterial();
  const tokenBody = new InstancedMesh(
    new CylinderGeometry(0.26, 0.34, 0.95, 10).translate(0, 0.5, 0),
    tokenMat,
    TOKENS,
  );
  const tokenHead = new InstancedMesh(
    new SphereGeometry(0.34, 12, 8).translate(0, 1.2, 0),
    tokenMat,
    TOKENS,
  );
  for (const m of [tokenBody, tokenHead]) {
    m.count = 0;
    m.frustumCulled = false;
  }
  extraMaterials.push(tokenMat);
  const tokenMatrix = new Matrix4();
  const tokenTurn = new Quaternion();
  const tokenScale = new Vector3(1, 1, 1);
  const UP = new Vector3(0, 1, 0);
  /** The colour of the biggest part around the waist and of the highest part (hair or hat) of a built figure. */
  const coloursOf = (fig: ChibiFigureObject | null): Other['colours'] => {
    if (!fig) return { body: new Color(P.ring), head: new Color(P.trunk) };
    // merged figures carry the colours read before their parts were merged (V26-99 P2-3)
    const tone = fig.root.userData['chibiTone'] as { body: number; head: number } | undefined;
    if (tone)
      return {
        body: tone.body >= 0 ? new Color(tone.body) : new Color(P.ring),
        head: tone.head >= 0 ? new Color(tone.head) : new Color(P.trunk),
      };
    const box = new Box3();
    const size = new Vector3();
    const mid = new Vector3();
    let body = new Color(P.ring);
    let head = new Color(P.trunk);
    let bodyVol = 0;
    let top = -Infinity;
    fig.root.updateMatrixWorld(true);
    fig.root.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      const color = (o.material as { color?: Color }).color;
      if (!color) return;
      box.setFromObject(o);
      box.getSize(size);
      box.getCenter(mid);
      const vol = size.x * size.y * size.z;
      if (mid.y > 0.45 && mid.y < 1.3 && vol > bodyVol) {
        bodyVol = vol;
        body = color.clone();
      }
      if (box.max.y > top) {
        top = box.max.y;
        head = color.clone();
      }
    });
    return { body, head };
  };
  const others = new Map<string, Other>();
  const othersRoot = new Group();
  scene.add(othersRoot);
  scene.add(tokenBody, tokenHead);
  const otherBlobGeo = new PlaneGeometry(1.0, 1.0).rotateX(-Math.PI / 2);
  const otherBlobMat = new MeshBasicMaterial({
    map: textures.blob,
    transparent: true,
    depthWrite: false,
  });
  extraMaterials.push(otherBlobMat);
  let othersShown = false;
  let viewMoved = true;
  /** The anchors handed to `onOthers`: one record, its entries written in place (no allocation per frame, V26-99). */
  const othersView: OthersView = {};
  const bodyAt: Anchor = { x: 0, y: 0 };
  const head: Anchor = { x: 0, y: 0 };
  const waist: Anchor = { x: 0, y: 0 };
  /** Whether another HV was walking in the last frame: the loop keeps running for them. */
  let othersWalking = false;

  /** One figure per HV: the run pose trots while walking and stands still at its neutral frame (t = 0). */
  const OTHER_POSE = { pose: 'run', lowDetail: true } as const;
  /** Other HVs whose figure is still to be built (V26-99 P2-3: at most a couple per frame). */
  const unbuilt = new Set<string>();
  const buildOther = (o: Other) => {
    if (o.fig) {
      o.body.remove(o.fig.root);
      figures.release(o.fig);
    }
    o.fig = figures.get(o.figure, OTHER_POSE);
    o.fig.tick(0);
    o.body.add(o.fig.root);
    o.colours = coloursOf(o.fig);
    o.walking = false;
    unbuilt.delete(o.spec.id);
  };
  /** Builds the waiting figures: those built once already at once, new ones up to 2 a frame (or ~6 ms). */
  const buildWaiting = () => {
    const t0 = performance.now();
    let n = 0;
    for (const id of [...unbuilt]) {
      const o = others.get(id);
      if (!o) {
        unbuilt.delete(id);
        continue;
      }
      const cached = figures.has(o.figure, OTHER_POSE);
      if (!cached && (n >= 2 || performance.now() - t0 > 6)) break;
      buildOther(o);
      if (!cached) n++;
    }
    dirty = true;
  };
  const removeOther = (id: string) => {
    const o = others.get(id);
    if (!o) return;
    othersRoot.remove(o.group);
    if (o.fig) figures.release(o.fig);
    others.delete(id);
    unbuilt.delete(id);
    delete othersView[id];
  };
  /** V26-99 P2-4: adds or updates only the HVs given (a walk, a new figure, a new HV). */
  const upsertOthers = (list: readonly OtherSpec[]) => {
    for (const spec of list) {
      let o = others.get(spec.id);
      if (!o) {
        const group = new Group();
        group.userData['otherId'] = spec.id;
        const shadow = new Mesh(otherBlobGeo, otherBlobMat);
        shadow.position.y = 0.012;
        shadow.renderOrder = 1;
        const body = new Group();
        body.scale.setScalar(FIGURE_SCALE);
        group.add(shadow, body);
        othersRoot.add(group);
        o = {
          spec,
          group,
          body,
          fig: null,
          figure: spec.figure,
          key: JSON.stringify(spec.figure),
          walking: false,
          colours: coloursOf(null),
        };
        others.set(spec.id, o);
        unbuilt.add(spec.id);
      } else if (o.figure !== spec.figure) {
        // a new object is compared by value once (the same object again is unchanged)
        const key = JSON.stringify(spec.figure);
        o.figure = spec.figure;
        if (o.key !== key) {
          o.key = key;
          unbuilt.add(spec.id);
        }
      }
      o.spec = spec;
    }
    if (unbuilt.size) buildWaiting();
    invalidate();
  };
  const setOthers = (list: readonly OtherSpec[]) => {
    const keep = new Set(list.map((o) => o.id));
    for (const id of [...others.keys()]) if (!keep.has(id)) removeOther(id);
    upsertOthers(list);
  };

  /** Moves every other HV along its path (at once under reduced motion, 020 AC-2.4) and reports their anchors. */
  const updateOthers = (now: number, t: number, dt: number) => {
    let anyWalking = false;
    const far = scale * METRE < FAR_PX;
    let k = 0;
    for (const o of others.values()) {
      const at = positionAt(
        o.spec.path,
        walkGlide ? now - o.spec.startedAt : Number.MAX_SAFE_INTEGER,
      );
      o.group.position.set(at.x, groundHeight(at.x, at.z), at.z);
      // the walking trot only for full figures in or near the window (NFR-3)
      const s = screenOf(at.x, 1, at.z, bodyAt);
      const near = s.x > -80 && s.x < width + 80 && s.y > -120 && s.y < height + 120;
      if (at.walking) {
        let d = at.heading - o.group.rotation.y;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        o.group.rotation.y += d * Math.min(1, dt * 14);
        if (!far && near) o.fig?.tick(t * 1.7);
        anyWalking = true;
      } else if (o.walking) o.fig?.tick(0);
      o.walking = at.walking;
      o.body.visible = !far;
      if (far && k < TOKENS) {
        tokenTurn.setFromAxisAngle(UP, o.group.rotation.y);
        tokenMatrix.compose(o.group.position, tokenTurn, tokenScale);
        tokenBody.setMatrixAt(k, tokenMatrix);
        tokenHead.setMatrixAt(k, tokenMatrix);
        tokenBody.setColorAt(k, o.colours.body);
        tokenHead.setColorAt(k, o.colours.head);
        k += 1;
      }
    }
    const count = far ? k : 0;
    if (count !== tokenBody.count || far) {
      tokenBody.count = count;
      tokenHead.count = count;
      for (const m of [tokenBody, tokenHead]) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
      dirty = true;
    }
    othersWalking = anyWalking;
    if (anyWalking) dirty = true;
    if (!options.onOthers || !(anyWalking || viewMoved || dirty)) return;
    const put = (id: string, s: Anchor, b: Anchor, visible: boolean) => {
      const v = othersView[id];
      if (v) {
        v.x = s.x;
        v.y = s.y;
        v.bx = b.x;
        v.by = b.y;
        v.visible = visible;
      } else othersView[id] = { x: s.x, y: s.y, bx: b.x, by: b.y, visible };
    };
    for (const [id, o] of others) {
      const s = screenOf(o.group.position.x, 2.05, o.group.position.z, head);
      const b = screenOf(o.group.position.x, 0.75, o.group.position.z, waist);
      put(id, s, b, s.x > -40 && s.x < width + 40 && s.y > -40 && s.y < height + 40);
    }
    // the HV's own chibi too: its speech bubble in a private chat (AC-7.3)
    const me = screenOf(player.position.x, 2.05, player.position.z, head);
    put('@me', me, me, true);
    othersShown = others.size > 0;
    viewMoved = false;
    options.onOthers(othersView);
  };

  /* ---------- 3D icons of the "Chỉ đường" destinations (019 AC-14.7, AC-14.8, NFR-10, V26-49, V26-50) ----------
     Drawn from the map itself, one per frame after the first frames: the place framed tightly by its own orthographic
     camera at the map's elevation and azimuth (its outline spans ≈ 91 % of the square — AC-14.7) into a corner of the
     canvas (scissor), copied at once into a 2D canvas, then the frame draws the map over that corner as usual. The
     picture has twice as many device pixels as the 44 px it is shown at (NFR-10), at the pixel ratio of the opening. The
     chibi, the other HVs, the target marker and the glowing rings are hidden for the shot. Drawn again when the camera
     turns (portrait ↔ landscape). */
  const ICON_SHOWN = 44;
  /** Margin around the place: its larger extent fills 1 / ICON_ROOM of the side. */
  const ICON_ROOM = 1.1;
  // V26-99 P1-5: the pixel ratio counted up to 2 (NFR-10 is stated at 1 and 2; a 3 × phone gets the 2 × picture)
  const iconSide = Math.ceil(
    2 * ICON_SHOWN * Math.min(2, Math.max(1, window.devicePixelRatio || 1)),
  );
  const iconCam = new OrthographicCamera(-1, 1, 1, -1, 1, 300);
  const icons: Partial<Record<DestinationId, string>> = {};
  const iconSpan: Partial<Record<DestinationId, number>> = {};
  let iconQueue: DestinationId[] = [];
  /**
   * 024 AC-3.1 (QA TC-016 2026-12-09-0601): the "Chùa" icon is drawn clipped to the gate and the hall's front slab — in
   * the map's diagonal view (019 AC-14.7) the square frame otherwise keeps the forecourt bamboo and the compound wall in
   * its corners. Set by iconPoints('temple'), used only while that icon renders.
   */
  let templeClip: Plane[] = [];
  let iconAzimuth = Number.NaN;
  /**
   * Perf plan 2: the icons start a few frames after the map shows, once the late geometry is uploaded (or after
   * ICON_WAIT_FRAMES at the latest, so NFR-10's 2 s still holds), a small batch per frame.
   */
  let iconDelay = 10;
  const ICON_WAIT_FRAMES = 45;
  let iconWaited = 0;
  const ring = (x: number, z: number, r: number, y: number, n = 16) =>
    Array.from(
      { length: n },
      (_, i) =>
        new Vector3(
          x + Math.cos((i / n) * Math.PI * 2) * r,
          y,
          z + Math.sin((i / n) * Math.PI * 2) * r,
        ),
    );
  /** The 8 corners of a building's meshes (its glow ring left out). */
  const buildingCorners = (id: ItemId): Vector3[] => {
    const box = itemBoxes.get(id) ?? new Box3();
    if (box.isEmpty()) return [];
    const { min, max } = box;
    return [0, 1, 2, 3, 4, 5, 6, 7].map(
      (i) => new Vector3(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z),
    );
  };
  /** The world box of a named part of a building (Place.part), e.g. the temple's gate or hall. */
  const partBox = (id: ItemId, key: string): Box3 => {
    const box = new Box3();
    // a part merged into the building's static mesh is only a stand-in outside the group (with its box kept): look it up
    // by name first — the temple's gate and hall are such parts (QA 024 TC-016 2026-12-08: the icon fell back to the
    // whole compound)
    const named = parts.get(id)?.[key];
    const keptNamed = named ? staticBoxes.get(named) : undefined;
    if (keptNamed) return box.copy(keptNamed);
    groups.get(id)?.traverse((o) => {
      if (o.name !== key) return;
      const kept = staticBoxes.get(o);
      if (kept) box.union(kept);
      else box.expandByObject(o);
    });
    return box;
  };
  const boxCorners = ({ min, max }: Box3): Vector3[] =>
    [0, 1, 2, 3, 4, 5, 6, 7].map(
      (i) => new Vector3(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z),
    );
  /** The corners of a ground rect from y0 up to y1. */
  const rectCorners = (
    r: { x0: number; x1: number; z0: number; z1: number },
    y0: number,
    y1: number,
  ) =>
    [r.x0, r.x1].flatMap((x) =>
      [r.z0, r.z1].flatMap((z) => [new Vector3(x, y0, z), new Vector3(x, y1, z)]),
    );
  /** Points outlining the place of a destination (§7 "Biểu tượng 3D"). */
  const iconPoints = (id: DestinationId): Vector3[] => {
    switch (id) {
      case 'store':
        return buildingCorners('store');
      case 'lucky':
        return buildingCorners('lucky');
      case 'temple': {
        // 024 AC-3.1: the three-bay paifang gate and the front of the main hall with its two-tier roof — the walls,
        // bamboo and back of the wide compound left out, so the gate is a clear part of the picture, not a few pixels
        // in a corner (the gate faces east, +x: the hall's front is its east side)
        const gate = partBox('temple', 'gate');
        const hall = partBox('temple', 'hall');
        if (gate.isEmpty() || hall.isEmpty()) return buildingCorners('temple');
        // QA 024 TC-016 (2026-12-08 / 12-09): the hall is 24 m wide — nearly the whole compound — so in the map's
        // diagonal view (019 AC-14.7) a frame around it keeps the walls and bamboo and leaves the gate small in a corner.
        // The icon is framed on the gate and the front half of the hall (its ridge, so the whole two-tier roof shows),
        // across only the gate's width; and drawn clipped to the gate's width over the gate and the whole hall depth, so the
        // forecourt bamboo and the compound wall (all outside the gate's width) never enter the picture.
        const gc = gate.getCenter(new Vector3());
        const hc = hall.getCenter(new Vector3());
        const depth: 'x' | 'z' = Math.abs(gc.x - hc.x) >= Math.abs(gc.z - hc.z) ? 'x' : 'z';
        const across: 'x' | 'z' = depth === 'x' ? 'z' : 'x';
        const region = gate.clone().union(hall);
        region.min[across] = gate.min[across];
        region.max[across] = gate.max[across];
        templeClip = [
          new Plane(new Vector3(1, 0, 0), -region.min.x),
          new Plane(new Vector3(-1, 0, 0), region.max.x),
          new Plane(new Vector3(0, 0, 1), -region.min.z),
          new Plane(new Vector3(0, 0, -1), region.max.z),
        ];
        const front = hall.clone();
        if (gc[depth] >= hc[depth]) front.min[depth] = hc[depth];
        else front.max[depth] = hc[depth];
        front.min[across] = gate.min[across];
        front.max[across] = gate.max[across];
        return [...boxCorners(gate), ...boxCorners(front)];
      }
      case 'airport':
        // 022 AC-24.1: the terminal with the apron and its planes — the whole item group holds those parts
        return buildingCorners(id);
      case 'station': {
        // 022 AC-24.1: the station building with its clock tower and the canopied platform with the tracks beside it,
        // across the road (the item group also holds the tracks running far into both forests: framing those showed
        // mostly lawn and a strip of rails); framed on the station building, clock tower included, and the head of the
        // canopied platform with the front of the parked train — no margin of track beyond them (QA TC-091: a wider frame
        // left the station small in a corner of lawn)
        const p = ITEM_PLANS.station;
        return [
          ...rectCorners(
            { x0: p.x - p.w / 2, x1: p.x + p.w / 2, z0: p.z - p.d / 2, z1: p.z + p.d / 2 },
            0,
            5.5,
          ),
          ...rectCorners(
            { x0: TRACK_XS[1], x1: PLATFORM.x1, z0: PLATFORM.z0, z1: PLATFORM.z0 + 3 },
            0,
            2.6,
          ),
        ];
      }
      case 'talk':
        // V26-69: "Giao tiếp" only opens its topic rows — its icon is the restaurant, the first topic
        return buildingCorners('conv1');
      case 'conv1':
      case 'conv2':
      case 'conv3':
      case 'conv4':
      case 'conv5':
      case 'conv6':
      case 'conv7':
      case 'community':
      case 'farm':
        // V26-69: a topic building / the community house — the building itself; V26-70: the farm's barn
        return buildingCorners(id);
      case 'park':
        // V26-90: "Công viên" — the whole park block with its fountain
        return [
          ...[PARK_BLOCK.x0, PARK_BLOCK.x1].flatMap((x) =>
            [PARK_BLOCK.z0, PARK_BLOCK.z1].map((z) => new Vector3(x, 0, z)),
          ),
          new Vector3(PLAZA.x, 1.95, PLAZA.z),
        ];
      case 'plaza':
        // the paving and the tiered fountain
        return [...ring(PLAZA.x, PLAZA.z, PLAZA.r, 0), new Vector3(PLAZA.x, 1.95, PLAZA.z)];
      case 'bridge': {
        // the pond and the wooden bridge across it
        const ux = -Math.sin(BRIDGE_ANGLE);
        const uz = Math.cos(BRIDGE_ANGLE);
        const deck: Vector3[] = [];
        for (const along of [-1, 1])
          for (const across of [-1, 1])
            for (const y of [0, 0.9])
              deck.push(
                new Vector3(
                  BRIDGE_MID.x + ux * along * BRIDGE_HALF_LENGTH + uz * across * BRIDGE_DECK_HALF,
                  y,
                  BRIDGE_MID.z + uz * along * BRIDGE_HALF_LENGTH - ux * across * BRIDGE_DECK_HALF,
                ),
              );
        return [...ring(POND.x, POND.z, POND.r, 0), ...deck];
      }
      case 'gazebo':
        // the floor, the eaves and the peak of the roof
        return [
          ...ring(GAZEBO.x, GAZEBO.z, GAZEBO.r + 0.1, 0, 8),
          ...ring(GAZEBO.x, GAZEBO.z, GAZEBO.r + 0.3, 1.7, 8),
          new Vector3(GAZEBO.x, 2.7, GAZEBO.z),
        ];
      default: {
        // "Khu trò chơi": the whole lot — the arched gate with its signboard, the courtyard and the game buildings
        const lot = [LOT.x0, LOT.x1].flatMap((x) =>
          [LOT.z0, LOT.z1].map((z) => new Vector3(x, 0, z)),
        );
        const games = options.items
          .filter((i) => i.kind === 'game' || i.kind === 'soon')
          .flatMap((i) => buildingCorners(i.id));
        return [...lot, ...games, new Vector3(LOT_GATE.x, 3.4, LOT_GATE.z)];
      }
    }
  };
  /** Aim the icon camera at the place and fit its frustum to the place's outline; the part of the side it spans. */
  const fitIcon = (id: DestinationId): number => {
    const pts = iconPoints(id);
    const centre = new Vector3();
    for (const p of pts) centre.add(p);
    centre.divideScalar(Math.max(1, pts.length));
    const dir = new Vector3(
      Math.sin(azimuth) * Math.cos(ELEVATION),
      Math.sin(ELEVATION),
      Math.cos(azimuth) * Math.cos(ELEVATION),
    );
    iconCam.position.copy(centre).addScaledVector(dir, 120);
    iconCam.up.set(0, 1, 0);
    iconCam.lookAt(centre);
    iconCam.updateMatrixWorld();
    let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const p of pts) {
      const v = p.clone().applyMatrix4(iconCam.matrixWorldInverse);
      x0 = Math.min(x0, v.x);
      x1 = Math.max(x1, v.x);
      y0 = Math.min(y0, v.y);
      y1 = Math.max(y1, v.y);
    }
    const extent = Math.max(x1 - x0, y1 - y0, 0.5);
    const half = (extent / 2) * ICON_ROOM;
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    iconCam.left = cx - half;
    iconCam.right = cx + half;
    iconCam.top = cy + half;
    iconCam.bottom = cy - half;
    iconCam.updateProjectionMatrix();
    return Math.round((extent / (2 * half)) * 100) / 100;
  };
  /**
   * NFR-10 (V26-99 P1-5): a few icons per frame once the map shows (within a small CPU budget) — each rendered into a
   * tile of the drawing buffer (scissor) and taken at once as an ImageBitmap (the buffer is cleared after the frame); a
   * worker encodes it to a PNG data URL (the page's content security policy allows `data:` images; without a worker,
   * `toBlob` on a small canvas). The frame then draws the map over the tiles as usual. No synchronous read-back or PNG
   * encoding on the main thread.
   */
  /** Bumped when the icons are drawn again (the camera turned): late results of the old ones are dropped. */
  let iconGen = 0;
  let iconsSent = 0;
  /** Hands the icons ready so far to the page — at most once per frame. */
  const sendIcons = () => {
    if (iconsSent) return;
    iconsSent = requestAnimationFrame(() => {
      iconsSent = 0;
      if (!disposed) options.onIcons?.({ ...icons });
    });
  };
  /** One small canvas the icons are copied into, read on the CPU (V26-99 P1-5). */
  const iconCanvas = document.createElement('canvas');
  iconCanvas.width = iconSide;
  iconCanvas.height = iconSide;
  const iconCtx = iconCanvas.getContext('2d', { willReadFrequently: true });
  /** Stores a finished icon and hands the icons to the page. */
  const iconReady = (id: DestinationId, span: number, gen: number, url: string) => {
    if (disposed || gen !== iconGen) return;
    for (const key of id === 'conv1' ? (['conv1', 'talk'] as const) : [id]) {
      icons[key] = url;
      iconSpan[key] = span;
    }
    sendIcons();
  };
  /**
   * The PNG encoder in a worker (OffscreenCanvas): the icon's pixels go there as an ImageBitmap, the data URL comes back —
   * nothing of the encoding runs on the main thread. Without it, `toBlob` on the canvas above.
   */
  let encoder: Worker | null = null;
  const encoding = new Map<number, { tiles: { id: DestinationId; span: number }[]; gen: number }>();
  let encodeKey = 0;
  try {
    if (typeof OffscreenCanvas !== 'undefined' && typeof createImageBitmap === 'function') {
      encoder = new Worker(new URL('./icon-encoder.worker.ts', import.meta.url), {
        type: 'module',
      });
      encoder.onmessage = (e: MessageEvent<{ key: number; urls: (string | null)[] }>) => {
        const job = encoding.get(e.data.key);
        encoding.delete(e.data.key);
        if (!job) return;
        job.tiles.forEach((t, k) => {
          const url = e.data.urls[k];
          if (url) iconReady(t.id, t.span, job.gen, url);
          else if (!disposed && job.gen === iconGen) {
            // not encoded: drawn again on the main thread's path
            encoder = null;
            iconQueue.push(t.id);
            invalidate();
          }
        });
      };
    }
  } catch {
    encoder = null;
  }
  /** The copied icon → PNG data URL, encoded off the main thread. */
  const encodeIcon = (id: DestinationId, span: number, gen: number) => {
    // the canvas is copied at the call; the PNG is encoded off the main thread
    iconCanvas.toBlob((blob) => {
      if (!blob || disposed || gen !== iconGen) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') iconReady(id, span, gen, reader.result);
      };
      reader.readAsDataURL(blob);
    }, 'image/png');
  };
  /** Up to this many icons in one frame (each in its own tile of the buffer), while the frame's CPU budget allows. */
  // perf plan 2: a small batch per frame (each tile is a render of the whole place) keeps every frame < 100 ms on slow phones
  const ICONS_PER_FRAME = 3;
  const ICON_BUDGET_MS = 8;
  /** The frame's row of drawn tiles → PNG data URLs (in the worker, else `toBlob` here, tile by tile). */
  const takeIcons = (tiles: { id: DestinationId; span: number }[], side: number) => {
    const canvas = renderer.domElement;
    const gen = iconGen;
    if (encoder) {
      // the row at the bottom of the buffer (WebGL rows start at the bottom), taken while it is still there
      const key = ++encodeKey;
      const worker = encoder;
      encoding.set(key, { tiles, gen });
      createImageBitmap(canvas, 0, canvas.height - side, side * tiles.length, side, {
        resizeWidth: iconSide * tiles.length,
        resizeHeight: iconSide,
      })
        .then((bitmap) =>
          worker.postMessage({ key, bitmap, count: tiles.length, side: iconSide }, [bitmap]),
        )
        .catch(() => {
          encoding.delete(key);
          if (disposed) return;
          encoder = null;
          for (const t of tiles) iconQueue.push(t.id);
          invalidate();
        });
      return;
    }
    if (!iconCtx) return;
    tiles.forEach((t, k) => {
      iconCtx.clearRect(0, 0, iconSide, iconSide);
      iconCtx.drawImage(
        canvas,
        k * side,
        canvas.height - side,
        side,
        side,
        0,
        0,
        iconSide,
        iconSide,
      );
      encodeIcon(t.id, t.span, gen);
    });
  };
  const drawIcons = (queue: DestinationId[]) => {
    const canvas = renderer.domElement;
    const side = Math.min(iconSide, canvas.width, canvas.height);
    const pr = renderer.getPixelRatio();
    // only the place (AC-14.7)
    const hidden: Object3D[] = [
      player,
      othersRoot,
      tokenBody,
      tokenHead,
      targetMarker,
      ...rings.values(),
    ];
    const shown = hidden.map((o) => o.visible);
    for (const o of hidden) o.visible = false;
    renderer.setScissorTest(true);
    syncMoving();
    const t0 = performance.now();
    const tiles: { id: DestinationId; span: number }[] = [];
    while (
      queue.length &&
      tiles.length < ICONS_PER_FRAME &&
      (tiles.length + 1) * side <= canvas.width
    ) {
      const n = tiles.length;
      if (n && performance.now() - t0 > ICON_BUDGET_MS) break;
      const id = queue.shift();
      // V26-69: "Giao tiếp" shows the restaurant's own picture (handed over with it, never drawn twice)
      if (!id || id === 'talk') continue;
      const x = n * side;
      const span = fitIcon(id);
      renderer.setScissor(x / pr, 0, side / pr, side / pr);
      renderer.setViewport(x / pr, 0, side / pr, side / pr);
      renderer.clippingPlanes = id === 'temple' ? templeClip : [];
      renderer.render(scene, iconCam);
      renderer.clippingPlanes = [];
      tiles.push({ id, span });
    }
    if (tiles.length) takeIcons(tiles, side);
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, width, height);
    hidden.forEach((o, i) => (o.visible = shown[i] ?? true));
  };

  let drawnOnce = false;
  /**
   * One frame (V26-99): the loop runs while something moves — a pan / zoom / glide, the walking chibi, another HV walking,
   * the decorative motion, the icons being drawn — and draws only when something changed; it sleeps when nothing moves and
   * nothing changed (zero GPU work), and `invalidate()` wakes it.
   */
  const frame = (now: number) => {
    raf = 0;
    inFrame = true;
    let keep = false;
    try {
      keep = tick(now);
    } finally {
      inFrame = false;
      // keep looping while something moves or is left to draw; otherwise sleep until `invalidate()`
      if (!raf && !disposed && !parked && (keep || dirty)) raf = requestAnimationFrame(frame);
    }
  };
  /** Advances what moves, draws when something changed; true while something keeps moving. */
  const tick = (now: number): boolean => {
    // real time (a slow device still walks at the stated speed, AC-12.7); a long pause is capped
    const gap = Math.max(0, now - last);
    const dt = Math.min(0.5, gap / 1000);
    last = now;
    const t = now / 1000;
    if (panX || panY) {
      const a = groundUnder(width / 2, height / 2, g1);
      const b = groundUnder(width / 2 + panX, height / 2 + panY, g2);
      const sx = panX;
      const sy = panY;
      panX = 0;
      panY = 0;
      if (a && b && !atSmallest()) {
        panFrom.copy(target);
        target.sub(b.sub(a));
        slideAlongEdge(sx, sy);
      }
      changed();
    }
    if (glide) {
      const k = Math.min(1, (now - glide.t0) / 350);
      const e = 1 - (1 - k) ** 3;
      target.copy(glide.from).lerp(glide.to, e);
      if (k >= 1) glide = null;
      changed();
    }
    if (walking) {
      step(dt);
      followCamera();
      // the walking trot at the full frame rate, with or without the decorative motion (V26-86)
      if (walkFig?.root.visible) walkFig.tick(t * 1.7);
      dirty = true;
    }
    if (unbuilt.size) buildWaiting();
    if (others.size || othersShown) updateOthers(now, t, dt);
    else othersWalking = false;
    // the decorative motion: ~30 fps (one frame in two on a 60 Hz screen), never more
    if (moving && now - decorAt >= decorMs - 4) {
      decorAt = now;
      for (const a of animated) animate(a, t);
      carousel.rotation.y = t * 0.45;
      water.color.copy(P.water).lerp(P.water2, (Math.sin(t * 1.3) + 1) / 5);
      for (const g of glinting) g.color.copy(LAKE_GLINT).lerp(WHITE, (Math.sin(t * 1.1) + 1) / 2);
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        if (!d) continue;
        const k = (t * 0.9 + d.phase) % 1;
        const r = d.r0 + (d.r1 - d.r0) * k;
        dropMatrix.makeTranslation(
          Math.cos(d.angle) * r,
          d.y0 + 0.25 * Math.sin(k * Math.PI) - (d.y0 - d.y1) * k * k,
          Math.sin(d.angle) * r,
        );
        dropMesh.setMatrixAt(i, dropMatrix);
      }
      dropMesh.count = drops.length;
      dropMesh.instanceMatrix.needsUpdate = true;
      if (pending ?? guided?.item ?? hover) glowMat.opacity = 0.6 + 0.3 * Math.sin(t * 5);
      arrow.position.y = 2.15 + 0.08 * Math.sin(t * 3);
      tRing.scale.setScalar(1 + 0.12 * Math.sin(t * 6));
      if (idleFig?.root.visible) idleFig.tick(t);
      dirty = true;
    }
    // V26-86: the frames spent drawing the "Chỉ đường" icons after the map shows are start-up work, not a slow device;
    // a pause of the loop (nothing moving) is not a slow frame either (the uncapped gap; > 1 s is ignored), nor are the
    // first frames after a return to the map (`attach`)
    if (!iconQueue.length && now >= qualityQuietUntil) quality.frame(gap);
    // V26-49: the icons of the "Chỉ đường" menu, a batch per frame once the map has shown (NFR-2, NFR-10)
    // (not while the WebGL context is lost: the tiles would be blank — they are drawn once it is back)
    const drawingIcons = iconQueue.length > 0 && !!options.onIcons && !contextLost;
    if (drawingIcons) {
      if (iconDelay > 0) iconDelay--;
      else if (lateParts.length && iconWaited < ICON_WAIT_FRAMES) iconWaited++;
      else {
        drawIcons(iconQueue);
        dirty = true;
      }
    }
    const keep = walking || !!glide || othersWalking || moving || drawingIcons;
    // a frame that changed nothing draws nothing
    if (!dirty) {
      if (!keep) fpsValue = 0;
      return keep;
    }
    dirty = false;
    syncMoving();
    renderer.render(scene, camera);
    if (!drawnOnce && !contextLost) {
      drawnOnce = true;
      options.onDrawn?.();
    }
    frames++;
    if (now - fpsAt >= 1000) {
      fpsValue = Math.round((frames * 1000) / (now - fpsAt));
      frames = 0;
      fpsAt = now;
    }
    return keep;
  };

  /** The first view (AC-4.3): 50 %, the chibi in the middle of the map's part of the window. */
  let opened = false;
  function resize() {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    // a new window size keeps the zoom level (§7)
    const p = opened ? level() : 0.5;
    measure();
    // the icons look the way the map does: drawn again when the camera turned
    if (azimuth !== iconAzimuth) {
      iconAzimuth = azimuth;
      iconQueue = [...DESTINATION_IDS];
      iconGen++;
    }
    scale = minScale + p * (maxScale - minScale);
    if (!opened) target.set(player.position.x, 0, player.position.z);
    opened = true;
    changed();
  }

  const stillPose = () => {
    for (const a of animated) rest(a);
    water.color.copy(P.water);
    for (const g of glinting) g.color.copy(WHITE);
    dropMesh.count = 0;
    glowMat.opacity = 0.85;
    idleFig?.tick(0);
    if (walking && goal) {
      // stop the glide: jump to the end (AC-11.5)
      player.position.set(goal.x, groundHeight(goal.x, goal.z), goal.z);
      arrive();
    }
  };

  /**
   * V26-99 (P0-2): the town never moves — its objects keep the matrices computed once here instead of three.js composing
   * every object's matrix on every frame. Only what moves keeps the automatic update: the chibis (the HV's own and the
   * other HVs', whose limbs are posed every frame), the decorative parts, the carousel, the fountain's drops, the target
   * marker and the sun (turned with the camera). The scene's world matrices are then no longer walked on every frame
   * either: `syncMoving()` updates just those moving subtrees before each drawing.
   */
  const movers: Object3D[] = [];
  /** The world matrices of what moves (the rest of the town keeps the ones computed at mount). */
  const syncMoving = () => {
    for (const o of movers) o.updateMatrixWorld();
  };
  function freezeStatic(): void {
    const moves = new Set<Object3D>([
      carousel,
      targetMarker,
      tRing,
      sun,
      sun.target,
      dropMesh,
      ...animated.map((a) => a.obj),
    ]);
    const live = new Set<Object3D>([player, othersRoot]);
    const freeze = (o: Object3D) => {
      if (live.has(o)) return;
      if (!moves.has(o)) {
        o.updateMatrix();
        o.matrixAutoUpdate = false;
      }
      for (const c of o.children) freeze(c);
    };
    freeze(scene);
    scene.updateMatrixWorld(true);
    scene.matrixWorldAutoUpdate = false;
    const depth = (o: Object3D) => {
      let d = 0;
      for (let p = o.parent; p; p = p.parent) d++;
      return d;
    };
    // parents before children (a moving part inside another moving part)
    movers.push(...[...moves].filter((o) => o !== tRing), ...live);
    movers.sort((a, b) => depth(a) - depth(b));
  }

  resize();
  if (!moving) stillPose();
  freezeStatic();
  // V26-99 P2: the shader programs compile in parallel (KHR_parallel_shader_compile) while the walk grid and the textures
  // are prepared — the first frame then only draws
  const compiling = Promise.race([
    renderer.compileAsync(scene, camera),
    new Promise((resolve) => window.setTimeout(resolve, 4000)),
  ]).catch(() => undefined); // the first frame compiles what is left
  grid();
  if (await cut(true)) return abortBuild();
  // V26-99 P1-2: before the first frame, each texture is uploaded in a task of its own
  atlas.flush();
  for (const t of atlas.textures) {
    if (await cut()) return abortBuild();
    renderer.initTexture(t);
  }
  if (await cut(true)) return abortBuild();
  await compiling;
  // V26-99 round 2: the GPU finishes the textures (mipmaps of the atlas pages) and the shader programs before the
  // first draw — waited for here without blocking (a fence polled between tasks), else the first warm-up draw stalled
  // the main thread for ~0,6 s on mid until the GPU process caught up
  await gpuIdle();
  if (await cut(true)) return abortBuild();
  // warm-up under the loading screen (AC-4.7), each in a task of its own: the geometry around the first view uploaded a
  // part at a time (seen from above into one pixel), then the static shadow map drawn whole — the first frame shown then
  // only draws the view. V26-99 P2: the areas far from the first view are uploaded after the map shows, a part per task
  // (everything exists and can be tapped from the start; only its GPU copy comes a moment later)
  syncMoving();
  {
    const warmCam = new OrthographicCamera(-600, 600, 600, -600, 1, 1200);
    warmCam.position.set(0, 600, 0);
    warmCam.up.set(0, 0, -1);
    warmCam.lookAt(0, 0, 0);
    warmCam.updateMatrixWorld();
    const all = scene.children.filter((o) => !(o as { isLight?: boolean }).isLight);
    const view = new Frustum().setFromProjectionMatrix(
      new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    const near = new Sphere();
    const NEAR_MARGIN = 12;
    const farAway = (o: Object3D) => {
      if (!(o instanceof Mesh) || o instanceof InstancedMesh || !o.geometry.boundingSphere)
        return false;
      near.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
      near.radius += NEAR_MARGIN;
      return !view.intersectsSphere(near);
    };
    const parts = all.filter((o) => !farAway(o));
    lateParts = all.filter(farAway);
    const was = parts.map((o) => o.visible);
    const vertsOf = (o: Object3D) => {
      let n = 0;
      o.traverse((c) => {
        if (c instanceof Mesh) n += c.geometry.getAttribute('position')?.count ?? 0;
      });
      return n;
    };
    const WARM_VERTS = 50_000;
    const WARM_PROGRAMS = 3;
    let batch = new Set<Object3D>();
    let verts = 0;
    const upload = () => {
      parts.forEach((o, i) => (o.visible = batch.has(o) && (was[i] ?? true)));
      // V26-99 P2: the buffers are uploaded by the main pass alone — the static shadow map is drawn once, whole, below
      // (round 2: never a partial one — the camera's placing asked for a shadow pass already)
      renderer.shadowMap.needsUpdate = false;
      renderer.setScissorTest(true);
      renderer.setScissor(0, 0, 1, 1);
      renderer.setViewport(0, 0, 1, 1);
      renderer.render(scene, warmCam);
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, width, height);
      parts.forEach((o, i) => (o.visible = was[i] ?? true));
      batch = new Set();
      verts = 0;
    };
    // round 2: a material's first draw sets its program up (uniforms, attributes): at most a few new ones per task
    const seen = new Set<Material>();
    let fresh = 0;
    for (const o of parts) {
      batch.add(o);
      verts += vertsOf(o);
      o.traverse((c) => {
        if (!(c instanceof Mesh)) return;
        for (const m of Array.isArray(c.material) ? c.material : [c.material])
          if (!seen.has(m)) {
            seen.add(m);
            fresh++;
          }
      });
      if (verts < WARM_VERTS && fresh < WARM_PROGRAMS) continue;
      upload();
      fresh = 0;
      if (await cut(true)) return abortBuild();
    }
    if (batch.size) upload();
  }
  if (await cut(true)) return abortBuild();
  renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
  if (await cut(true)) return abortBuild();
  renderer.domElement.addEventListener('webglcontextlost', lost);
  renderer.domElement.addEventListener('webglcontextrestored', restored);
  // the context went during the build: wait for it like any loss (P3-1)
  if (renderer.getContext().isContextLost()) lost(new Event('webglcontextlost'));
  building = false;
  wake();
  void uploadLate();
  if (atlasKeepable && fromWorker?.key) void keepAtlas(fromWorker.key);

  /**
   * V26-99 round 2: the atlas pages drawn on this visit kept as PNGs next to the worker's build (same key), a few
   * seconds after the map shows — snapshots handed to a worker that encodes and writes them (`atlas-keeper.worker.ts`);
   * the next visit decodes them in the town worker instead of drawing every sign again.
   */
  async function keepAtlas(key: string): Promise<void> {
    await new Promise((r) => window.setTimeout(r, KEEP_ATLAS_MS));
    if (disposed || typeof Worker === 'undefined') return;
    const pages = await atlas.snapshots();
    if (!pages) return;
    if (disposed) {
      for (const b of pages) b.close();
      return;
    }
    try {
      const keeper = new Worker(new URL('./atlas-keeper.worker.ts', import.meta.url), {
        type: 'module',
      });
      const request: AtlasKeepRequest = { key, pages };
      keeper.postMessage(request, pages);
    } catch {
      for (const b of pages) b.close();
    }
  }

  /**
   * V26-99 P2: the parts far from the first view, uploaded after the map shows (a few per task, ≤ ~30 k vertices — perf plan
   * 3: 100 k made 200 – 450 ms tasks on slow phones; a batch that still took long gives the next frames a breather).
   */
  async function uploadLate(): Promise<void> {
    const LATE_BATCH_VERTS = 30_000;
    const warmCam = new OrthographicCamera(-600, 600, 600, -600, 1, 1200);
    warmCam.position.set(0, 600, 0);
    warmCam.up.set(0, 0, -1);
    warmCam.lookAt(0, 0, 0);
    warmCam.updateMatrixWorld();
    // the first frames first
    for (let i = 0; i < 3; i++) await yieldToMain();
    while (lateParts.length && !disposed) {
      await yieldToMain();
      if (disposed || contextLost || inFrame) continue;
      const batch: Object3D[] = [];
      let verts = 0;
      while (lateParts.length && verts < LATE_BATCH_VERTS) {
        const o = lateParts.shift();
        if (!o) break;
        batch.push(o);
        if (o instanceof Mesh) verts += o.geometry.getAttribute('position')?.count ?? 0;
      }
      const shown = scene.children.map((o) => o.visible);
      for (const o of scene.children) o.visible = batch.includes(o) && o.visible;
      const autoShadow = renderer.shadowMap.autoUpdate;
      const needShadow = renderer.shadowMap.needsUpdate;
      renderer.shadowMap.needsUpdate = false;
      renderer.setScissorTest(true);
      renderer.setScissor(0, 0, 1, 1);
      renderer.setViewport(0, 0, 1, 1);
      const u0 = performance.now();
      renderer.render(scene, warmCam);
      const took = performance.now() - u0;
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, width, height);
      renderer.shadowMap.autoUpdate = autoShadow;
      renderer.shadowMap.needsUpdate = needShadow;
      scene.children.forEach((o, i) => (o.visible = shown[i] ?? true));
      if (took > 50) for (let i = 0; i < 2; i++) await yieldToMain();
    }
  }

  /** Stop where the chibi is and forget the target, the pending building and the destination (AC-12.9). */
  const stopWalk = () => {
    const was = walking;
    path = [];
    goal = null;
    pending = null;
    guided = null;
    targetMarker.visible = false;
    showWalking(false);
    updateHighlight();
    if (was) options.onWalk?.(null);
  };

  /* ---------- 022 V26-57: decorative motion of the places (AC-22.5) and their QA view ---------- */
  // function declarations: `stillPose()` runs at mount, before the const helpers below would be initialised
  function animate(a: Animated, t: number): void {
    switch (a.kind) {
      case 'flag':
        a.obj.rotation.y = Math.sin(t * 3 + a.phase) * 0.35;
        break;
      case 'bulb':
        a.obj.visible = Math.sin(t * 4 + a.phase) > -0.6;
        break;
      case 'swing':
        a.obj.rotation.z = Math.sin(t * 1.7 + a.phase) * 0.14;
        break;
      case 'spin':
        a.obj.rotation.y = t * 0.6 + a.phase;
        break;
      case 'revolve':
        a.obj.rotation.y = t * 0.9;
        break;
      case 'flutter':
        a.obj.rotation.x = Math.sin(t * 2.3 + a.phase) * 0.05;
        break;
      case 'sails':
        a.obj.rotation.z = -t * 0.45 + a.phase;
        break;
    }
  }
  /** The pose of every animated part when nothing moves (reduced motion, low frame rate — 019 AC-11.5, AC-11.6). */
  function rest(a: Animated): void {
    a.obj.visible = true;
    a.obj.rotation.set(0, 0, 0);
  }
  const planePart = (): Object3D | null => parts.get('airport')?.['plane1'] ?? null;
  const screenSizeOf = (o: Object3D): number => {
    // a building or a static part: its box from before the merge (V26-99 P2); a moving part: its box now
    const id = o.userData['id'] as ItemId | undefined;
    const kept = (id && groups.get(id) === o ? itemBoxes.get(id) : undefined) ?? staticBoxes.get(o);
    return screenSizeOfBox(kept ? kept.clone() : new Box3().setFromObject(o));
  };
  const screenSizeOfBox = (box: Box3): number => {
    if (box.isEmpty()) return 0;
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    for (let i = 0; i < 8; i++) {
      const s = screenOf(
        i & 1 ? box.max.x : box.min.x,
        i & 2 ? box.max.y : box.min.y,
        i & 4 ? box.max.z : box.min.z,
      );
      x0 = Math.min(x0, s.x);
      x1 = Math.max(x1, s.x);
      y0 = Math.min(y0, s.y);
      y1 = Math.max(y1, s.y);
    }
    return Math.round(Math.max(x1 - x0, y1 - y0));
  };
  const qaPlaces = () => {
    const partView: CityQa['parts'] = {};
    const boxes: CityQa['featureBoxes'] = {};
    const wp = new Vector3();
    for (const id of new Set<ItemId>([...parts.keys(), ...featureMarks.keys()])) {
      const map = parts.get(id) ?? {};
      partView[id] = {};
      boxes[id] = {};
      const g = groups.get(id);
      if (g) boxes[id]['building'] = screenSizeOf(g);
      for (const [key, box] of Object.entries(featureMarks.get(id) ?? {}))
        boxes[id][key] = screenSizeOfBox(box.clone());
      for (const [key, o] of Object.entries(map)) {
        o.getWorldPosition(wp);
        const s = screenOf(wp.x, wp.y + 0.4, wp.z);
        partView[id][key] = [Math.round(s.x), Math.round(s.y)];
        boxes[id][key] = screenSizeOf(o);
      }
    }
    const pl = planePart();
    if (pl) pl.getWorldPosition(wp);
    const zc = (RUNWAY.z0 + RUNWAY.z1) / 2;
    const r0 = screenOf(RUNWAY.x0, 0, zc);
    const r1 = screenOf(RUNWAY.x1, 0, zc);
    // V26-107: the tracks' open stretch — from the buffer stop to where they run in under the belt's trees (the cutting)
    const xc = (TRACKS.x0 + TRACKS.x1) / 2;
    const t0 = screenOf(xc, 0, TRACKS.z0);
    const t1 = screenOf(xc, 0, RAIL_CUT.z1);
    // the length of a screen segment inside the map part of the window
    const inView = (a: Anchor, c: Anchor) => {
      const dx = c.x - a.x;
      const dy = c.y - a.y;
      let lo = 0;
      let hi = 1;
      for (const [p, q] of [
        [-dx, a.x],
        [dx, width - a.x],
        [-dy, a.y - mapTop()],
        [dy, height - a.y],
      ] as const) {
        if (p === 0) {
          if (q < 0) return 0;
        } else if (p < 0) lo = Math.max(lo, q / p);
        else hi = Math.min(hi, q / p);
      }
      return hi > lo ? Math.hypot(dx, dy) * (hi - lo) : 0;
    };
    return {
      features: Object.fromEntries(features),
      styles: Object.fromEntries(options.items.map((i) => [i.id, PLACE_STYLES[i.id] ?? []])),
      houses: TOWN_DECOR.houses.map((h) => ({
        x: Math.round(h.x * 100) / 100,
        z: Math.round(h.z * 100) / 100,
        style: HOUSE_STYLE_KEYS[h.style],
      })),
      parts: partView,
      featureBoxes: boxes,
      plane: pl ? { x: Math.round(wp.x * 100) / 100, z: Math.round(wp.z * 100) / 100 } : null,
      motion: moving ? animated.length : 0,
      runwayPx: Math.round(inView(r0, r1)),
      tracksPx: Math.round(inView(t0, t1)),
      barrier: [BARRIER.x0, BARRIER.x1, BARRIER.z0, BARRIER.z1] as [number, number, number, number],
      outRoad: [OUT_ROAD_X, OUT_ROAD.z1] as [number, number],
    };
  };

  const pickItem = (x: number, y: number): ItemId | null => {
    ndc.set((x / width) * 2 - 1, -(y / height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    // the buildings' static meshes are out of the scene since the merge (V26-99 P2): their kept copies are hit-tested
    const hits = raycaster.intersectObjects([...groups.values(), ...pickRoot.children], true);
    for (const h of hits) {
      let o: Object3D | null = h.object;
      while (o && !o.userData['id']) o = o.parent;
      if (o?.userData['id']) return o.userData['id'] as ItemId;
    }
    return null;
  };

  return {
    resize,
    zoomBy(factor, point) {
      const p = point ?? {
        x: width / 2 + (options.insets().left ?? 0) / 2,
        y: (height + mapTop()) / 2,
      };
      const before = groundUnder(p.x, p.y, g1);
      const was = atSmallest();
      scale = Math.min(maxScale, Math.max(minScale, scale * factor));
      // a step ending within half a percent of an end goes to that end: the zoom buttons switch off at the readout's
      // 0 / 1 (`zoom` in 2 decimals), and a scale just above the smallest would still let the map be dragged (V26-107)
      if (level() < 0.005) scale = minScale;
      else if (level() > 0.995) scale = maxScale;
      place();
      const after = groundUnder(p.x, p.y, g2);
      if (before && after) target.add(before.sub(after));
      // leaving the smallest zoom: start from the chibi when following it, else from the whole map's centre
      if (was && !atSmallest() && follow) target.set(player.position.x, 0, player.position.z);
      changed();
      if (walking) followCamera();
    },
    panBy(dx, dy) {
      glide = null;
      follow = false;
      // applied once in the next frame, together with the drawing: a fast mouse sends several moves per frame, and
      // moving the names on each of them put them ahead of the map drawn later (the drag looked jerky and torn)
      panX += dx;
      panY += dy;
      invalidate();
    },
    reveal(id) {
      const anchor = project()[id];
      if (!anchor) return;
      const inside =
        anchor.x > (options.insets().left ?? 0) + LABEL_W / 2 &&
        anchor.x < width - LABEL_W / 2 &&
        anchor.y > options.insets().top + LABEL_H &&
        anchor.y < height - options.insets().bottom - 40;
      if (inside) return;
      const p = ITEM_PLANS[id];
      follow = false;
      target.set(p.x, 0, p.z);
      changed();
    },
    setHighlight(id) {
      if (hover === id) return;
      hover = id;
      updateHighlight();
    },
    pick: pickItem,
    walkToPoint(x, y) {
      ndc.set((x / width) * 2 - 1, -(y / height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      // a tap on a house lands on the house (its roof / wall), not on the ground behind it (AC-12.5)
      const hit = raycaster.intersectObjects(townMeshes, false)[0];
      const at = hit?.point ?? groundUnder(x, y);
      if (!at) return;
      setGoal(nearestWalkable(grid(), at.x, at.z), null);
    },
    walkToItem(id) {
      const door = ITEM_PLANS[id].door;
      if (!walking && Math.hypot(player.position.x - door.x, player.position.z - door.z) < 0.3) {
        // already at the door: the action at once (AC-12.6)
        pending = id;
        arrive();
        return;
      }
      setGoal(nearestWalkable(grid(), door.x, door.z), id);
    },
    stop: stopWalk,
    cancelPending() {
      if (pending) stopWalk();
    },
    guideTo(id) {
      const at = destinationPoint(grid(), id);
      const to = nearestWalkable(grid(), at.x, at.z);
      if (!walking && Math.hypot(player.position.x - to.x, player.position.z - to.z) < 0.3)
        return 'here';
      const item = isItemId(id) ? id : null;
      setGoal(to, null, { id, item });
      return 'walk';
    },
    guideToItem(id) {
      const door = ITEM_PLANS[id].door;
      const to = nearestWalkable(grid(), door.x, door.z);
      if (!walking && Math.hypot(player.position.x - to.x, player.position.z - to.z) < 0.3)
        return 'here';
      setGoal(to, null, { id, item: id });
      return 'walk';
    },
    setOthers,
    upsertOthers,
    removeOthers(ids) {
      for (const id of ids) removeOther(id);
      invalidate();
    },
    pickOther(x, y) {
      if (!others.size) return null;
      ndc.set((x / width) * 2 - 1, -(y / height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      for (const h of raycaster.intersectObjects(othersRoot.children, true)) {
        let o: Object3D | null = h.object;
        while (o && !o.userData['otherId']) o = o.parent;
        if (o) return o.userData['otherId'] as string;
      }
      return null;
    },
    walkToWorld(x, z) {
      setGoal(nearestWalkable(grid(), x, z), null);
    },
    ownPosition() {
      return { x: player.position.x, z: player.position.z };
    },
    recenter() {
      follow = true;
      panX = 0;
      panY = 0;
      const s = screenOf(player.position.x, CHIBI_MID, player.position.z);
      const a = groundUnder(s.x, s.y);
      const b = groundUnder(width / 2 + (options.insets().left ?? 0) / 2, height / 2);
      if (!a || !b || atSmallest()) return;
      const to = target.clone().add(a.sub(b));
      to.x = Math.min(MAP.x1, Math.max(MAP.x0, to.x));
      to.z = Math.min(MAP.z1, Math.max(MAP.z0, to.z));
      if (moving) {
        glide = { from: target.clone(), to, t0: performance.now() };
        invalidate();
      } else {
        target.copy(to);
        changed();
      }
    },
    setFigure(figure) {
      // V26-99 P1-1: the same figure again (a return to a kept map) is not built again
      const key = JSON.stringify(figure);
      if (key === figureKey && idleFig) return;
      figureKey = key;
      for (const f of [idleFig, walkFig]) {
        if (f) {
          body.remove(f.root);
          figures.release(f);
        }
      }
      idleFig = figures.get(figure, { pose: 'idle', lowDetail: true });
      walkFig = figures.get(figure, { pose: 'run', lowDetail: true });
      addGhost(idleFig.root);
      addGhost(walkFig.root);
      body.add(idleFig.root, walkFig.root);
      idleFig.root.visible = !walking;
      walkFig.root.visible = walking;
      invalidate();
    },
    setWalk(on) {
      walkGlide = on;
    },
    setMoving(on) {
      moving = on;
      quality.reset();
      if (!on) stillPose();
      invalidate();
    },
    view: viewState,
    qa(lean?: boolean) {
      const s = screenOf(player.position.x, CHIBI_MID, player.position.z);
      const playerQa = {
        x: Math.round(player.position.x * 100) / 100,
        z: Math.round(player.position.z * 100) / 100,
        sx: Math.round(s.x),
        sy: Math.round(s.y),
        walking,
        onWalk: isWalkable(grid(), player.position.x, player.position.z),
        facing: Math.round(player.rotation.y * 100) / 100,
      };
      // the perf harness reads only the walk state: the per-place projections below cost ~1 ms each time (perf plan 1)
      if (lean)
        return {
          player: playerQa,
          follow,
          calls: renderer.info.render.calls,
          pending,
          guide: guided?.id ?? null,
          icons: Object.keys(icons).length,
        };
      const doors: CityQa['doors'] = {};
      for (const item of options.items) {
        const d = ITEM_PLANS[item.id].door;
        doors[item.id] = [d.x, d.z, ...qaPoint(d.x, d.z)];
      }
      const roof = townRoof;
      const rs = screenOf(roof.x, roof.y, roof.z);
      return {
        player: playerQa,
        follow,
        // draw calls of the last frame (NFR-2, 020 NFR-3)
        calls: renderer.info.render.calls,
        goal: goal
          ? { x: Math.round(goal.x * 100) / 100, z: Math.round(goal.z * 100) / 100 }
          : null,
        pending,
        guide: guided?.id ?? null,
        icons: Object.keys(icons).length,
        iconSpan: { ...iconSpan },
        ...qaPlaces(),
        path: pathInfo,
        spawn: { x: SPAWN.x, z: SPAWN.z },
        doors,
        spots: {
          plaza: qaPoint(SPAWN.x, SPAWN.z),
          farSidewalk: qaOpenPoint([
            [12, -8.55],
            [-12, 8.55],
            [12, 8.55],
            [-12, -8.55],
          ]),
          pond: qaPoint(POND.x + 0.6, POND.z + 0.6),
          bridge: qaPoint(
            Math.cos(Math.PI / 4) * PARK_PATHS.ring,
            Math.sin(Math.PI / 4) * PARK_PATHS.ring,
          ),
          court: qaPoint(CAROUSEL.x + 0.2, CAROUSEL.z - CAROUSEL.r - 0.9),
          gazebo: qaPoint(GAZEBO.x, GAZEBO.z),
          roof: [Math.round(rs.x), Math.round(rs.y)],
          // V26-48: the lawn of the park, a back yard, the meadow by the forest edge, inside the forest, a flower bed
          lawn: qaPoint(3.5, 2.0),
          yard: qaPoint(yard().x, yard().z),
          // (the map's west edge is the west outskirts since V26-67 — the temple's hall stands there; these two are the
          // open meadow west of the town, half-way to the forest, and the forest strip beyond it, away from any building
          // and from "Đường lên chùa" at z = 0)
          meadow: qaPoint(TOWN.x0 - MEADOW / 2, 20),
          forest: qaPoint((WEST_BARRIER.x0 + WEST_BARRIER.x1) / 2, 20),
          bed: qaPoint(TOWN_DECOR.beds[0]?.x ?? -4.4, TOWN_DECOR.beds[0]?.z ?? 4.4),
          // V26-107: the river's water by the lane's bridge in the north outskirts, the bridge's deck, a house of the
          // riverside village, the highest peak in the map's north-west corner
          river: qaPoint(LANE_BRIDGE.x + LANE_BRIDGE.half + 1.5, LANE_BRIDGE.z),
          riverBridge: qaPoint(LANE_BRIDGE.x, LANE_BRIDGE.z),
          village: qaPoint(VILLAGE.houses[0]?.x ?? -43, VILLAGE.houses[0]?.z ?? -87.6),
          mountains: qaPoint(MOUNTAIN_PEAKS[0]?.x ?? -88, MOUNTAIN_PEAKS[0]?.z ?? -88),
          // (019 TC-129, TC-132) a rice plot of the village and the farm lake's centre
          rice: qaPoint(VILLAGE.ricePlots[0]?.x ?? -34, VILLAGE.ricePlots[0]?.z ?? -68.4),
          lake: qaPoint(FARM_LAKE.x, FARM_LAKE.z),
        },
      };
    },
    fps: () => fpsValue,
    park() {
      if (parked || disposed) return;
      // the page's callbacks go with the page: nothing is reported while no page shows the map
      const { items, moving: m, walk, insets, start: from } = options;
      options = {
        items,
        moving: m,
        walk,
        insets,
        start: from,
        onView: () => {},
        onArrive: () => {},
        onError: () => {},
      };
      parked = true;
      cancelAnimationFrame(raf);
      raf = 0;
      cancelAnimationFrame(iconsSent);
      iconsSent = 0;
      // a walk ends where it is (the page that started it is gone); the other HVs belong to the city the HV left (020
      // AC-1.4) — the next visit gets the city's list afresh
      path = [];
      goal = null;
      pending = null;
      guided = null;
      hover = null;
      glide = null;
      panX = 0;
      panY = 0;
      targetMarker.visible = false;
      showWalking(false);
      for (const ring of rings.values()) ring.visible = false;
      setOthers([]);
      // the window-sized drawing buffer is freed meanwhile (the town, its buffers, textures and shadows stay)
      renderer.setSize(1, 1, false);
      renderer.domElement.remove();
    },
    attach(next, nextOptions) {
      if (disposed) return;
      host = next;
      options = nextOptions;
      parked = false;
      next.appendChild(renderer.domElement);
      moving = nextOptions.moving;
      walkGlide = nextOptions.walk;
      quality.reset();
      // the frames right after the map shows again (drawing buffer re-made, shadows redrawn) are start-up work, not a
      // slow device: the quality does not listen to them for a moment (like the icon frames after the first opening)
      qualityQuietUntil = performance.now() + QUALITY_QUIET_MS;
      // AC-12.2, AC-4.3: S26 opens again like the first time — the chibi at the building the HV came back from (else the
      // plaza), facing away from its door, the first view at 50 % on it — only the build is skipped
      const at = startPoint(nextOptions.start);
      player.position.set(at.x, groundHeight(at.x, at.z), at.z);
      facing = startFacing(nextOptions.start);
      player.rotation.y = facing;
      follow = true;
      opened = false;
      drawnOnce = false;
      if (!moving) stillPose();
      updateHighlight();
      resize();
      if (Object.keys(icons).length) options.onIcons?.({ ...icons });
      invalidate();
    },
    lost: () => contextLost || renderer.getContext().isContextLost(),
    dispose() {
      disposed = true;
      clearLostTimers();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(iconsSent);
      atlas.dispose();
      encoder?.terminate();
      encoding.clear();
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      renderer.domElement.removeEventListener('webglcontextrestored', restored);
      // V26-99 P3-4: the canvas textures of every sign (places, landmarks, civic, the gate) and their materials too
      const signs = new Set<Material>();
      scene.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.geometry.dispose();
        const list: Material[] = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of list) if ('map' in m && m.map instanceof CanvasTexture) signs.add(m);
      });
      for (const m of signs) {
        if ('map' in m && m.map instanceof CanvasTexture) m.map.dispose();
        m.dispose();
      }
      // V26-99: three r186 keeps disposed renderers alive through its shared DFG lookup texture
      releaseSharedLut(renderer, scene);
      for (const f of [idleFig, walkFig]) if (f) figures.release(f);
      for (const o of others.values()) if (o.fig) figures.release(o.fig);
      figures.dispose();
      otherBlobGeo.dispose();
      tokenBody.geometry.dispose();
      tokenHead.geometry.dispose();
      for (const m of materials.values()) m.dispose();
      for (const m of extraMaterials) m.dispose();
      for (const t of textures.all) t.dispose();
      signMap?.dispose();
      if (civic instanceof Group) disposeCivic(civic);
      dropGeo.dispose();
      ramp.dispose();
      disposeTemplates();
      renderer.dispose();
      // V26-99 P3-4: the context goes at once (browsers keep only a few alive; iOS reloads a tab that holds too many)
      try {
        if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
      } catch {
        // already gone
      }
      renderer.domElement.remove();
    },
  };
}
