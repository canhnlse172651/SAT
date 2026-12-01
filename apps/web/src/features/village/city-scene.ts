/**
 * The S26 city map (019 REQ-4, REQ-5, REQ-11 – REQ-15, NFR-9; V26-45, V26-48): the town of `city-town.ts` drawn crisp (device
 * pixel ratio up to 2, antialiasing, soft shadows rendered once — the town does not move), seen from above at an angle
 * by an orthographic camera turned 45° (−45° on portrait phones so the band of buildings runs down the screen). The
 * HV pans anywhere up to the forest edge and zooms between the whole map (0 %) and 9 map metres across (100 %); the map
 * opens at 50 % on the chibi (AC-4.3, AC-5.1 – AC-5.3).
 *
 * The HV's own chibi (011 figure) stands on the walkable surface with a ring at its feet and a marker that shows through
 * houses; a tap walks it along the path found on the walk grid (AC-12.3 – AC-12.5), a tap on a building walks it to the
 * door and then reports the arrival (AC-12.6), "Chỉ đường" walks it to a destination without acting (REQ-15); the
 * camera follows it at every zoom above the smallest until the HV drags (REQ-13). Still on request
 * (reduced motion: the chibi jumps to its target, AC-11.5) and after 5 s under 20 fps (first the resolution drops to
 * 1 ×, NFR-9, then everything stops, AC-11.6); a lost WebGL context reports an error (AC-11.3). Loaded lazily.
 */
import type { DrawableFigure } from '@sat/shared';
import {
  Box3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  GreaterDepth,
  Group,
  HemisphereLight,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  type Object3D,
  OrthographicCamera,
  PCFSoftShadowMap,
  PlaneGeometry,
  Plane,
  Quaternion,
  Raycaster,
  RingGeometry,
  Scene,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import {
  buildFigure,
  type ChibiFigureObject,
  disposeTree,
  readChibiPalette,
  toonRamp,
} from '../chibi/figure';
import { createFrameWatchdog } from '../game/frame-watchdog';
import {
  type Animated,
  Builder,
  buildItem,
  disposeTemplates,
  makeTextures,
  materialFor,
  readPalette,
} from './city-art';
import { buildCarousel, buildTown, groundHeight, signTexture, waterMeshes } from './city-town';
import { PLACE_STYLES, buildPlace } from './city-places';
import {
  BRIDGE_ANGLE,
  OUT_ROAD,
  OUT_ROAD_X,
  BARRIER,
  TRACKS,
  RUNWAY,
  seeded,
  BRIDGE_DECK_HALF,
  BRIDGE_HALF_LENGTH,
  BRIDGE_MID,
  buildWalkGrid,
  CAROUSEL,
  DESTINATION_IDS,
  PLAZA,
  findPath,
  GAZEBO,
  ITEM_PLANS,
  isWalkable,
  LOT,
  LOT_GATE,
  TALK_SIGN,
  nearestWalkable,
  PARK_PATHS,
  POND,
  SPAWN,
  MAP,
  METRE,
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
  view(): VillageViewState;
  qa(): CityQa;
  fps(): number;
  /* ---- 020 'Thành phố trực tuyến' layer ---- */
  /** Draws the other HVs of the city (AC-1.2, REQ-2); a missing id is removed. */
  setOthers(list: readonly OtherSpec[]): void;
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
  /** Room taken by the page's bars over the map (px): the fitted town sits between them. */
  insets: () => { top: number; bottom: number; left?: number };
  /** Where the chibi stands first: in front of this building (back from S27 / S24), else the plaza (AC-12.2). */
  start: ItemId | null;
  onView: (anchors: Record<ItemId, Anchor>, view: VillageViewState) => void;
  /** The chibi reached the door of the building it was sent to (AC-12.6). */
  onArrive: (id: ItemId) => void;
  onStall: () => void;
  onError: () => void;
  /** 020: the HV's own chibi got a new target (or stopped) — the server is told (AC-2.1). */
  onWalk?: (to: { x: number; z: number } | null) => void;
  /** 020: screen anchors of the other HVs, every frame they or the view move. */
  onOthers?: (view: OthersView) => void;
  /** V26-49: the 3D icons of the "Chỉ đường" destinations (PNG data URLs), as they are drawn (AC-14.7, AC-14.8). */
  onIcons?: (icons: Partial<Record<DestinationId, string>>) => void;
}

const ELEVATION = (55 * Math.PI) / 180;
/** A floating name's footprint (px): a building counts as in view when its name fits too (AC-11.2). */
const LABEL_W = 150;
const LABEL_H = 56;
/** AC-13.1: the walking chibi stays this far (share of the window) from every edge. */
const FOLLOW_MARGIN = 0.2;

export function mountVillage(host: HTMLElement, options: VillageOptions): VillageHandle {
  const renderer = new WebGLRenderer({ antialias: true, alpha: false });
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(ratio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);
  const lost = (e: Event) => {
    e.preventDefault();
    options.onError();
  };
  renderer.domElement.addEventListener('webglcontextlost', lost);

  const P = readPalette(host);
  renderer.setClearColor(P.sky);
  const textures = makeTextures(Math.min(8, renderer.capabilities.getMaxAnisotropy()));
  const scene = new Scene();
  const hemi = new HemisphereLight(P.wall5, P.grass2, 1.7);
  scene.add(hemi);
  const sun = new DirectionalLight(P.wall5, 1.9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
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
  const material = (key: string): Material => {
    let m = materials.get(key);
    if (!m) {
      m = materialFor(key, P, textures);
      materials.set(key, m);
    }
    return m;
  };
  const town = new Builder();
  const info = buildTown(town);
  const townMeshes = town.meshes(material);
  for (const m of townMeshes) scene.add(m);
  const water = new MeshLambertMaterial({
    color: P.water.clone(),
    transparent: true,
    opacity: 0.92,
  });
  for (const m of waterMeshes(water)) scene.add(m);
  // the carousel of the Khu trò chơi courtyard turns slowly (still under reduced motion, AC-11.5)
  const carousel = new Group();
  {
    const cb = new Builder();
    buildCarousel(cb);
    for (const m of cb.meshes(material)) carousel.add(m);
    carousel.position.set(CAROUSEL.x, 0.075, CAROUSEL.z);
    scene.add(carousel);
  }
  // the gate's signboard "Khu trò chơi" (019 §7), drawn at full resolution
  const signMap = signTexture(
    Math.min(8, renderer.capabilities.getMaxAnisotropy()),
    getComputedStyle(host).getPropertyValue('--font-ui').trim() || 'sans-serif',
  );
  const signMat = new MeshBasicMaterial({ map: signMap, transparent: true });
  const sign = new Mesh(new PlaneGeometry(3.5, 0.875), signMat);
  sign.position.set(LOT_GATE.x, 2.75, LOT.z1 - 0.12 + 0.09);
  sign.renderOrder = 1;
  scene.add(sign);
  // 022 AC-2.1: the arch of Phố giao tiếp over street x = 0 — two posts, a crossbar and its signboard
  const arch = new Builder();
  for (const s of [-1, 1]) {
    arch.cyl('post', s * TALK_SIGN.half, 0, 0, 0.08, 2.75, 10);
    arch.sphere('gold', s * TALK_SIGN.half, 2.82, 0, 0.12);
  }
  arch.box('brand', 0, 2.55, 0, TALK_SIGN.half * 2 + 0.3, 0.62, 0.12);
  arch.box('gold', 0, 2.55, -0.01, TALK_SIGN.half * 2 + 0.42, 0.72, 0.08);
  const archGroup = new Group();
  for (const m of arch.meshes(material)) archGroup.add(m);
  archGroup.position.set(TALK_SIGN.x, groundHeight(TALK_SIGN.x, TALK_SIGN.z), TALK_SIGN.z);
  scene.add(archGroup);
  const talkMap = signTexture(
    Math.min(8, renderer.capabilities.getMaxAnisotropy()),
    getComputedStyle(host).getPropertyValue('--font-ui').trim() || 'sans-serif',
    'Phố giao tiếp',
  );
  const talkMat = new MeshBasicMaterial({ map: talkMap, transparent: true });
  const talkSign = new Mesh(new PlaneGeometry(TALK_SIGN.half * 2 + 0.1, 0.62), talkMat);
  talkSign.position.set(TALK_SIGN.x, archGroup.position.y + 2.55, TALK_SIGN.z + 0.08);
  talkSign.renderOrder = 1;
  scene.add(talkSign);
  // fountain droplets
  const dropMat = new MeshBasicMaterial({ color: P.water2, transparent: true, opacity: 0.85 });
  const drops: {
    mesh: Mesh;
    phase: number;
    angle: number;
    r0: number;
    r1: number;
    y0: number;
    y1: number;
  }[] = [];
  const dropGeo = new ConeGeometry(0.035, 0.12, 5);
  for (let i = 0; i < 24; i++) {
    const tier = i < 14 ? 0 : 1;
    const mesh = new Mesh(dropGeo, dropMat);
    scene.add(mesh);
    drops.push({
      mesh,
      phase: (i * 0.618) % 1,
      angle: (i / (tier ? 10 : 14)) * Math.PI * 2,
      r0: tier ? 0.3 : 0.6,
      r1: tier ? 0.62 : 1.18,
      y0: tier ? 1.72 : 1.2,
      y1: tier ? 1.22 : 0.43,
    });
  }

  // 022 V26-57: the places are drawn with their signs' fonts; their checklist features and tappable parts are kept for QA
  const uiFont = getComputedStyle(host).getPropertyValue('--font-ui').trim() || 'sans-serif';
  const hanFont = getComputedStyle(host).getPropertyValue('--font-han').trim() || uiFont;
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const features = new Map<ItemId, string[]>();
  const parts = new Map<ItemId, Record<string, Object3D>>();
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
  const extraMaterials: Material[] = [water, dropMat, glowMat, signMat, talkMat];
  for (const item of options.items) {
    const plan = ITEM_PLANS[item.id];
    const g = new Group();
    const b = new Builder();
    const art =
      buildPlace(item.id, b, plan.w, plan.d, seeded(item.id.length * 97 + plan.w * 13), {
        group: g,
        p: P,
        animated,
        material,
        hanFont,
        font: uiFont,
        anisotropy,
      }) ?? buildItem(item.id, b, g, P, animated);
    if (art.features) features.set(item.id, art.features);
    if (art.parts) parts.set(item.id, art.parts);
    for (const m of b.meshes(material)) g.add(m);
    g.position.set(plan.x, 0.075, plan.z);
    g.userData['id'] = item.id;
    const ring = new Mesh(new RingGeometry(0.92, 1.0, 48), glowMat);
    ring.rotation.x = -Math.PI / 2;
    ring.scale.set(plan.w / 2 + 0.45, plan.d / 2 + 0.45, 1);
    ring.position.y = 0.02;
    ring.visible = false;
    ring.renderOrder = 2;
    g.add(ring);
    rings.set(item.id, ring);
    groups.set(item.id, g);
    tops.set(item.id, art.top + 0.25);
    scene.add(g);
    g.traverse((o) => {
      if (o instanceof Mesh && o !== ring) {
        o.castShadow = true;
        o.receiveShadow = true;
        if (
          !extraMaterials.includes(o.material as Material) &&
          !materials.has(String(o.userData['batch']))
        )
          extraMaterials.push(o.material as Material);
      }
    });
  }

  /* ---------- the chibi, its ring, its marker, the target marker ---------- */
  const grid: WalkGrid = buildWalkGrid();
  const startPlan = options.start ? ITEM_PLANS[options.start] : null;
  const start = startPlan ? startPlan.door : SPAWN;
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
  const yard = (() => {
    for (const b of TOWN_BLOCKS) {
      if (b.kind !== 'houses' || b.r.x1 > CORE.x1 || b.r.x0 < CORE.x0) continue;
      if (b.r.z1 > CORE.z1 || b.r.z0 < CORE.z0) continue;
      const z = (b.r.z0 + b.r.z1) / 2;
      for (let x = b.r.x0 + 2.4; x < b.r.x1 - 2.4; x += 0.2)
        if (isWalkable(grid, x, z)) return { x, z };
    }
    return { x: SPAWN.x, z: SPAWN.z };
  })();
  const isItemId = (id: string): id is ItemId => options.items.some((i) => i.id === id);

  /* ---------- camera, zoom levels, limits (V26-48) ---------- */
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
  /** The whole map with 2 map metres of the forest belt on every side: what the smallest zoom shows (AC-5.2). */
  const shown = {
    x0: MAP.x0 - 2 * METRE,
    x1: MAP.x1 + 2 * METRE,
    z0: MAP.z0 - 2 * METRE,
    z1: MAP.z1 + 2 * METRE,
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
      h: Math.max(1, height - i.top - i.bottom),
    };
  };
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
    const oy = (options.insets().top - options.insets().bottom) / 2;
    // a panel docked on the left (020 on wide screens): the view centre moves to the middle of the free part
    const ox = (options.insets().left ?? 0) / 2;
    camera.left = -(width / 2 + ox) / scale;
    camera.right = (width / 2 - ox) / scale;
    camera.top = (height / 2 + oy) / scale;
    camera.bottom = -(height / 2 - oy) / scale;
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
  const groundUnder = (x: number, y: number): Vector3 | null => {
    ndc.set((x / width) * 2 - 1, -(y / height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = new Vector3();
    return raycaster.ray.intersectPlane(groundPlane, hit) ? hit : null;
  };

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

  /* ---------- walking ---------- */
  let path: { x: number; z: number }[] = [];
  let pathInfo: { length: number; grid: number } | null = null;
  let walking = false;
  let pending: ItemId | null = null;
  /** The destination chosen in "Chỉ đường" and its building (highlighted while walking, no action — AC-15.1, AC-15.3). */
  let guided: { id: DestinationId | ItemId; item: ItemId | null } | null = null;
  let goal: { x: number; z: number } | null = null;
  // 0 = towards the viewer (+z); at a door: facing the street, back to the building (024 AC-2.5, V26-67: the temple's gate
  // faces east onto "Đường lên chùa", so at its door the chibi faces east, its back to the gate)
  let facing = options.start === 'temple' ? Math.PI / 2 : 0;
  /** Turned to a building's door: north (−z) for every building, west (−x) for the temple's gate. */
  const doorFacing = (id: ItemId | null): number => (id === 'temple' ? -Math.PI / 2 : Math.PI);
  let hover: ItemId | null = null;
  let moving = options.moving;
  let dirty = true;
  player.rotation.y = facing;

  const showWalking = (on: boolean) => {
    walking = on;
    if (idleFig) idleFig.root.visible = !on;
    if (walkFig) walkFig.root.visible = on;
  };

  const updateHighlight = () => {
    const id = pending ?? guided?.item ?? hover;
    for (const [key, ring] of rings) ring.visible = key === id;
    dirty = true;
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
    dirty = true;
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
    const from = nearestWalkable(grid, player.position.x, player.position.z);
    const found = findPath(grid, from, to);
    goal = to;
    // 020 AC-2.1: the other HVs see this walk (the server finds the same path from its own position)
    options.onWalk?.(to);
    pathInfo = { length: found.length, grid: found.grid };
    targetMarker.position.set(to.x, 0.1, to.z);
    targetMarker.visible = !item;
    path = found.points.slice(1);
    if (!moving) {
      // reduced motion / slow device: at the target at once, no walking glide (AC-11.5)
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
    dirty = true;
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
  const screenOf = (x: number, y: number, z: number): Anchor => {
    const v = new Vector3(x, y, z).project(camera);
    return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height };
  };
  function followCamera(force = false) {
    if (!follow && !force) return;
    const s = screenOf(player.position.x, 0.6, player.position.z);
    const left = options.insets().left ?? 0;
    const mx = (width - left) * FOLLOW_MARGIN;
    const my = height * FOLLOW_MARGIN;
    const cx = Math.min(width - mx, Math.max(left + mx, s.x));
    const cy = Math.min(height - my, Math.max(my, s.y));
    if (Math.abs(cx - s.x) < 0.5 && Math.abs(cy - s.y) < 0.5) return;
    const a = groundUnder(s.x, s.y);
    const b = groundUnder(cx, cy);
    if (a && b && !atSmallest()) {
      target.add(a.sub(b));
      changed();
    }
  }

  /* ---------- render loop ---------- */
  let raf = 0;
  let last = performance.now();
  let frames = 0;
  let fpsValue = 0;
  let fpsAt = performance.now();
  let lowRes = false;
  const watchdog = createFrameWatchdog();
  const qaPoint = (x: number, z: number): [number, number] => {
    const s = screenOf(x, 0.1, z);
    return [Math.round(s.x), Math.round(s.y)];
  };

  const project = (): Record<ItemId, Anchor> => {
    const out = {} as Record<ItemId, Anchor>;
    for (const item of options.items) {
      const p = ITEM_PLANS[item.id];
      out[item.id] = screenOf(p.x, tops.get(item.id) ?? 3, p.z);
    }
    return out;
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
    dirty = true;
    viewMoved = true;
    options.onView(project(), viewState());
  }

  /* ---------- 020: the other HVs of the city (REQ-1, REQ-2) ---------- */
  interface Other {
    spec: OtherSpec;
    group: Group;
    /** The scaled holder of the figure (hidden while far figures are drawn as tokens). */
    body: Group;
    fig: ChibiFigureObject;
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
  const coloursOf = (fig: ChibiFigureObject): Other['colours'] => {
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

  const buildOther = (figure: DrawableFigure): ChibiFigureObject => {
    // one figure per HV: the run pose trots while walking and stands still at its neutral frame (t = 0)
    const fig = buildFigure(chibiPalette, ramp, figure, { pose: 'run', lowDetail: true });
    fig.tick(0);
    return fig;
  };

  const setOthers = (list: readonly OtherSpec[]) => {
    const keep = new Set(list.map((o) => o.id));
    for (const [id, o] of others)
      if (!keep.has(id)) {
        othersRoot.remove(o.group);
        disposeTree(o.fig.root, new Set([ramp]));
        others.delete(id);
      }
    for (const spec of list) {
      const key = JSON.stringify(spec.figure);
      let o = others.get(spec.id);
      if (!o) {
        const group = new Group();
        group.userData['otherId'] = spec.id;
        const shadow = new Mesh(otherBlobGeo, otherBlobMat);
        shadow.position.y = 0.012;
        shadow.renderOrder = 1;
        const body = new Group();
        body.scale.setScalar(FIGURE_SCALE);
        const fig = buildOther(spec.figure);
        body.add(fig.root);
        group.add(shadow, body);
        othersRoot.add(group);
        o = { spec, group, body, fig, key, walking: false, colours: coloursOf(fig) };
        others.set(spec.id, o);
      } else if (o.key !== key) {
        o.body.remove(o.fig.root);
        disposeTree(o.fig.root, new Set([ramp]));
        o.fig = buildOther(spec.figure);
        o.body.add(o.fig.root);
        o.colours = coloursOf(o.fig);
        o.key = key;
      }
      o.spec = spec;
    }
    dirty = true;
  };

  /** Moves every other HV along its path (at once under reduced motion, 020 AC-2.4) and reports their anchors. */
  const updateOthers = (now: number, t: number, dt: number) => {
    let anyWalking = false;
    const far = scale * METRE < FAR_PX;
    let k = 0;
    for (const o of others.values()) {
      const at = positionAt(o.spec.path, moving ? now - o.spec.startedAt : Number.MAX_SAFE_INTEGER);
      o.group.position.set(at.x, groundHeight(at.x, at.z), at.z);
      // the walking trot only for full figures in or near the window (NFR-3)
      const s = screenOf(at.x, 1, at.z);
      const near = s.x > -80 && s.x < width + 80 && s.y > -120 && s.y < height + 120;
      if (at.walking) {
        let d = at.heading - o.group.rotation.y;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        o.group.rotation.y += d * Math.min(1, dt * 14);
        if (!far && near) o.fig.tick(t * 1.7);
        anyWalking = true;
      } else if (o.walking) o.fig.tick(0);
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
    if (anyWalking) dirty = true;
    if (!options.onOthers || !(anyWalking || viewMoved || dirty)) return;
    const view: OthersView = {};
    for (const [id, o] of others) {
      const s = screenOf(o.group.position.x, 2.05, o.group.position.z);
      const b = screenOf(o.group.position.x, 0.75, o.group.position.z);
      view[id] = {
        x: s.x,
        y: s.y,
        bx: b.x,
        by: b.y,
        visible: s.x > -40 && s.x < width + 40 && s.y > -40 && s.y < height + 40,
      };
    }
    // the HV's own chibi too: its speech bubble in a private chat (AC-7.3)
    const me = screenOf(player.position.x, 2.05, player.position.z);
    view['@me'] = { x: me.x, y: me.y, bx: me.x, by: me.y, visible: true };
    othersShown = others.size > 0;
    viewMoved = false;
    options.onOthers(view);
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
  const iconSide = Math.ceil(2 * ICON_SHOWN * Math.max(1, window.devicePixelRatio || 1));
  const iconCam = new OrthographicCamera(-1, 1, 1, -1, 1, 300);
  const iconCanvas = document.createElement('canvas');
  iconCanvas.width = iconSide;
  iconCanvas.height = iconSide;
  const icons: Partial<Record<DestinationId, string>> = {};
  const iconSpan: Partial<Record<DestinationId, number>> = {};
  let iconQueue: DestinationId[] = [];
  let iconAzimuth = Number.NaN;
  let iconDelay = 3;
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
    const box = new Box3();
    groups.get(id)?.traverse((o) => {
      if (o instanceof Mesh && o !== rings.get(id)) box.expandByObject(o);
    });
    if (box.isEmpty()) return [];
    const { min, max } = box;
    return [0, 1, 2, 3, 4, 5, 6, 7].map(
      (i) => new Vector3(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z),
    );
  };
  /** Points outlining the place of a destination (§7 "Biểu tượng 3D"). */
  const iconPoints = (id: DestinationId): Vector3[] => {
    switch (id) {
      case 'store':
        return buildingCorners('store');
      case 'lucky':
        return buildingCorners('lucky');
      case 'temple':
        // 024 AC-3.1: the gate and the main hall's roof (the whole compound)
        return buildingCorners('temple');
      case 'airport':
      case 'station':
        // 022 AC-24.1: the terminal with the apron and its plane / the station with the platform and the train — the
        // whole item group holds those parts
        return buildingCorners(id);
      case 'talk':
        // the head of Phố giao tiếp: its arch and the two topic buildings either side of it
        return [
          ...[-1, 1].flatMap((s) => [
            new Vector3(TALK_SIGN.x + s * TALK_SIGN.half, 0, TALK_SIGN.z),
            new Vector3(TALK_SIGN.x + s * TALK_SIGN.half, 3, TALK_SIGN.z),
          ]),
          ...buildingCorners('conv4'),
          ...buildingCorners('conv5'),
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
  const drawIcon = (id: DestinationId) => {
    const span = fitIcon(id);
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
    // the picture's side in device pixels, rendered at that size (the viewport is in CSS pixels)
    const canvas = renderer.domElement;
    const side = Math.min(iconSide, canvas.width, canvas.height);
    const css = side / renderer.getPixelRatio();
    renderer.setScissorTest(true);
    renderer.setScissor(0, 0, css, css);
    renderer.setViewport(0, 0, css, css);
    renderer.render(scene, iconCam);
    // the drawing buffer is still there in this task: copy the corner 1 : 1 (WebGL rows start at the bottom)
    const g = iconCanvas.getContext('2d');
    if (g) {
      g.clearRect(0, 0, iconSide, iconSide);
      g.drawImage(canvas, 0, canvas.height - side, side, side, 0, 0, iconSide, iconSide);
    }
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, width, height);
    hidden.forEach((o, i) => (o.visible = shown[i] ?? true));
    if (!g) return;
    iconSpan[id] = span;
    icons[id] = iconCanvas.toDataURL('image/png');
    options.onIcons?.({ ...icons });
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    // real time (a slow device still walks at the stated speed, AC-12.7); a long pause is capped
    const dt = Math.min(0.5, (now - last) / 1000);
    last = now;
    const t = now / 1000;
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
      dirty = true;
    }
    if (others.size || othersShown) updateOthers(now, t, dt);
    if (moving) {
      for (const a of animated) animate(a, t);
      carousel.rotation.y = t * 0.45;
      water.color.copy(P.water).lerp(P.water2, (Math.sin(t * 1.3) + 1) / 5);
      for (const d of drops) {
        const k = (t * 0.9 + d.phase) % 1;
        const r = d.r0 + (d.r1 - d.r0) * k;
        d.mesh.visible = true;
        d.mesh.position.set(
          Math.cos(d.angle) * r,
          d.y0 + 0.25 * Math.sin(k * Math.PI) - (d.y0 - d.y1) * k * k,
          Math.sin(d.angle) * r,
        );
      }
      if (pending ?? guided?.item ?? hover) glowMat.opacity = 0.6 + 0.3 * Math.sin(t * 5);
      arrow.position.y = 2.15 + 0.08 * Math.sin(t * 3);
      tRing.scale.setScalar(1 + 0.12 * Math.sin(t * 6));
      if (walkFig?.root.visible) walkFig.tick(t * 1.7);
      if (idleFig?.root.visible) idleFig.tick(t);
      if (watchdog.sample(dt * 1000)) {
        watchdog.reset();
        if (!lowRes && ratio > 1) {
          // NFR-9: first draw the map at 1 × the window before stopping the motion
          lowRes = true;
          renderer.setPixelRatio(1);
          resize();
        } else {
          moving = false;
          options.onStall();
        }
      }
      dirty = true;
    }
    // V26-49: one icon of the "Chỉ đường" menu per frame once the map has shown (NFR-2, NFR-10)
    if (iconQueue.length && options.onIcons) {
      if (iconDelay > 0) iconDelay--;
      else {
        const id = iconQueue.shift();
        if (id) drawIcon(id);
        dirty = true;
      }
    }
    if (!dirty) return;
    dirty = false;
    renderer.render(scene, camera);
    frames++;
    if (now - fpsAt >= 1000) {
      fpsValue = Math.round((frames * 1000) / (now - fpsAt));
      frames = 0;
      fpsAt = now;
    }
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
    }
    scale = minScale + p * (maxScale - minScale);
    if (!opened) target.set(player.position.x, 0, player.position.z);
    opened = true;
    changed();
  }

  const stillPose = () => {
    for (const a of animated) rest(a);
    water.color.copy(P.water);
    for (const d of drops) d.mesh.visible = false;
    glowMat.opacity = 0.85;
    idleFig?.tick(0);
    if (walking && goal) {
      // stop the glide: jump to the end (AC-11.5)
      player.position.set(goal.x, groundHeight(goal.x, goal.z), goal.z);
      arrive();
    }
  };

  resize();
  if (!moving) stillPose();
  raf = requestAnimationFrame(frame);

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
    }
  }
  /** The pose of every animated part when nothing moves (reduced motion, low frame rate — 019 AC-11.5, AC-11.6). */
  function rest(a: Animated): void {
    a.obj.visible = true;
    a.obj.rotation.set(0, 0, 0);
  }
  const planePart = (): Object3D | null => parts.get('airport')?.['plane1'] ?? null;
  const screenSizeOf = (o: Object3D): number => {
    const box = new Box3().setFromObject(o);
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
    for (const [id, map] of parts) {
      partView[id] = {};
      boxes[id] = {};
      const g = groups.get(id);
      if (g) boxes[id]['building'] = screenSizeOf(g);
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
    const xc = (TRACKS.x0 + TRACKS.x1) / 2;
    const t0 = screenOf(xc, 0, BARRIER.z1);
    const t1 = screenOf(xc, 0, MAP.z1);
    return {
      features: Object.fromEntries(features),
      styles: Object.fromEntries(options.items.map((i) => [i.id, PLACE_STYLES[i.id] ?? []])),
      parts: partView,
      featureBoxes: boxes,
      plane: pl ? { x: Math.round(wp.x * 100) / 100, z: Math.round(wp.z * 100) / 100 } : null,
      motion: moving ? animated.length : 0,
      runwayPx: Math.round(Math.hypot(r1.x - r0.x, r1.y - r0.y)),
      tracksPx: Math.round(Math.hypot(t1.x - t0.x, t1.y - t0.y)),
      barrier: [BARRIER.x0, BARRIER.x1, BARRIER.z0, BARRIER.z1] as [number, number, number, number],
      outRoad: [OUT_ROAD_X, OUT_ROAD.z1] as [number, number],
    };
  };

  const pickItem = (x: number, y: number): ItemId | null => {
    ndc.set((x / width) * 2 - 1, -(y / height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects([...groups.values()], true);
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
        y: (height + options.insets().top - options.insets().bottom) / 2,
      };
      const before = groundUnder(p.x, p.y);
      const was = atSmallest();
      scale = Math.min(maxScale, Math.max(minScale, scale * factor));
      place();
      const after = groundUnder(p.x, p.y);
      if (before && after) target.add(before.sub(after));
      // leaving the smallest zoom: start from the chibi when following it, else from the whole map's centre
      if (was && !atSmallest() && follow) target.set(player.position.x, 0, player.position.z);
      changed();
      if (walking) followCamera();
    },
    panBy(dx, dy) {
      glide = null;
      follow = false;
      const a = groundUnder(width / 2, height / 2);
      const b = groundUnder(width / 2 + dx, height / 2 + dy);
      if (a && b && !atSmallest()) target.sub(b.sub(a));
      changed();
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
      setGoal(nearestWalkable(grid, at.x, at.z), null);
    },
    walkToItem(id) {
      const door = ITEM_PLANS[id].door;
      if (!walking && Math.hypot(player.position.x - door.x, player.position.z - door.z) < 0.3) {
        // already at the door: the action at once (AC-12.6)
        pending = id;
        arrive();
        return;
      }
      setGoal(nearestWalkable(grid, door.x, door.z), id);
    },
    stop: stopWalk,
    cancelPending() {
      if (pending) stopWalk();
    },
    guideTo(id) {
      const at = destinationPoint(grid, id);
      const to = nearestWalkable(grid, at.x, at.z);
      if (!walking && Math.hypot(player.position.x - to.x, player.position.z - to.z) < 0.3)
        return 'here';
      const item = isItemId(id) ? id : null;
      setGoal(to, null, { id, item });
      return 'walk';
    },
    guideToItem(id) {
      const door = ITEM_PLANS[id].door;
      const to = nearestWalkable(grid, door.x, door.z);
      if (!walking && Math.hypot(player.position.x - to.x, player.position.z - to.z) < 0.3)
        return 'here';
      setGoal(to, null, { id, item: id });
      return 'walk';
    },
    setOthers,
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
      setGoal(nearestWalkable(grid, x, z), null);
    },
    ownPosition() {
      return { x: player.position.x, z: player.position.z };
    },
    recenter() {
      follow = true;
      const s = screenOf(player.position.x, 0.6, player.position.z);
      const a = groundUnder(s.x, s.y);
      const b = groundUnder(width / 2 + (options.insets().left ?? 0) / 2, height / 2);
      if (!a || !b || atSmallest()) return;
      const to = target.clone().add(a.sub(b));
      to.x = Math.min(MAP.x1, Math.max(MAP.x0, to.x));
      to.z = Math.min(MAP.z1, Math.max(MAP.z0, to.z));
      if (moving) glide = { from: target.clone(), to, t0: performance.now() };
      else {
        target.copy(to);
        changed();
      }
    },
    setFigure(figure) {
      for (const f of [idleFig, walkFig]) {
        if (f) {
          body.remove(f.root);
          disposeTree(f.root, new Set([ramp]));
        }
      }
      idleFig = buildFigure(chibiPalette, ramp, figure, { pose: 'idle', lowDetail: true });
      walkFig = buildFigure(chibiPalette, ramp, figure, { pose: 'run', lowDetail: true });
      addGhost(idleFig.root);
      addGhost(walkFig.root);
      body.add(idleFig.root, walkFig.root);
      idleFig.root.visible = !walking;
      walkFig.root.visible = walking;
      dirty = true;
    },
    setMoving(on) {
      moving = on;
      watchdog.reset();
      if (!on) stillPose();
      dirty = true;
    },
    view: viewState,
    qa() {
      const s = screenOf(player.position.x, 0.6, player.position.z);
      const doors: CityQa['doors'] = {};
      for (const item of options.items) {
        const d = ITEM_PLANS[item.id].door;
        doors[item.id] = [d.x, d.z, ...qaPoint(d.x, d.z)];
      }
      const roof = info.roof;
      const rs = screenOf(roof.x, roof.y, roof.z);
      return {
        player: {
          x: Math.round(player.position.x * 100) / 100,
          z: Math.round(player.position.z * 100) / 100,
          sx: Math.round(s.x),
          sy: Math.round(s.y),
          walking,
          onWalk: isWalkable(grid, player.position.x, player.position.z),
          facing: Math.round(player.rotation.y * 100) / 100,
        },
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
          farSidewalk: qaPoint(12, -8.55),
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
          yard: qaPoint(yard.x, yard.z),
          meadow: qaPoint(MAP.x0 + 1.5, 4),
          forest: qaPoint(MAP.x0 - 3, 4),
          bed: qaPoint(TOWN_DECOR.beds[0]?.x ?? -4.4, TOWN_DECOR.beds[0]?.z ?? 4.4),
        },
      };
    },
    fps: () => fpsValue,
    dispose() {
      cancelAnimationFrame(raf);
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      scene.traverse((o) => {
        if (o instanceof Mesh) o.geometry.dispose();
      });
      for (const f of [idleFig, walkFig]) if (f) disposeTree(f.root, new Set([ramp]));
      for (const o of others.values()) disposeTree(o.fig.root, new Set([ramp]));
      otherBlobGeo.dispose();
      tokenBody.geometry.dispose();
      tokenHead.geometry.dispose();
      for (const m of materials.values()) m.dispose();
      for (const m of extraMaterials) m.dispose();
      for (const t of textures.all) t.dispose();
      signMap?.dispose();
      talkMap?.dispose();
      dropGeo.dispose();
      ramp.dispose();
      disposeTemplates();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
