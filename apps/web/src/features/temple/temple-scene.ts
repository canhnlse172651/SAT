/**
 * 024 S32 — the 3D temple (lazy `three` chunk; REQ-4 – REQ-6, REQ-11, AC-15.4, AC-15.5): the courtyard and the main hall
 * (`temple-art.ts`), the HV's own chibi (ring underneath), the chibis of the other HVs in the same area (walking, kneeling,
 * bowing), walking on the free floor (`@sat/shared` temple plan + 022's room grid), an automatic camera (the whole area
 * from 1024 px, following the HV below at ≥ 40 px per metre), taps on the floor / a cushion / the hall's door and a fade
 * between the areas. Under reduced motion (the HV's own setting) everything stands still: walks jump, no fade, no bow
 * motion. A slow device keeps every motion and lowers only its render resolution, shadow detail and decoration frame rate
 * (V26-99 P2-6, `createAdaptiveQuality`). The temple is built in slices that give the main thread back (P2-2).
 */
import {
  COURT_HALL,
  CUSHIONS,
  HALL_ALTAR,
  HALL_COLUMNS,
  HALL_MERIT_BOX,
  type DrawableFigure,
  FIGURE_SCALE,
  HALL_X,
  type RoomGrid,
  type RoomBox,
  type RoomPoint,
  type RoomSpot,
  TEMPLE_COURT,
  TEMPLE_HALL,
  TEMPLE_POINTS,
  type TempleArea,
  cushionApproach,
  cushionAt,
  drawableOf,
  nearestRoomPoint,
  roomPath,
  templeAreaAt,
  templeGrid,
} from '@sat/shared';
import {
  Box3,
  DirectionalLight,
  Group,
  HemisphereLight,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PerspectiveCamera,
  PCFShadowMap,
  Plane,
  Ray,
  Raycaster,
  RingGeometry,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import {
  type ChibiFigureObject,
  type ChibiPose,
  buildFigure,
  disposeTree,
  readChibiPalette,
  toonRamp,
} from '../chibi/figure';
import {
  DECOR_FRAME_MS,
  DECOR_SHADOW_MS,
  cappedRatio,
  freezeStatic,
  releaseSharedLut,
  wantsAntialias,
} from '../chibi/scene-perf';
import { guardContext } from '../chibi/context-guard';
import { createAdaptiveQuality, qualityLevels } from '../chibi/adaptive-quality';
import { yieldToMain } from '../../lib/yield-to-main';
import { qaHooksEnabled } from '../../lib/qa-hooks';
import {
  Builder,
  disposeTemplates,
  makeTextures,
  materialFor,
  readPalette,
} from '../village/city-art';
import {
  COURT_BACK_H,
  COURT_GATE,
  COURT_HALL_DOOR,
  HALL_WALL_H,
  courtSteps,
  disposeTempleShapes,
  hallSteps,
  templeMotionSteps,
  type TempleMotion,
  templeSigns,
} from './temple-art';

export interface Anchor {
  x: number;
  y: number;
  head: number;
  on: boolean;
}
export type Anchors = Record<string, Anchor>;

export type TempleTap =
  | { kind: 'floor'; p: RoomPoint }
  | { kind: 'cushion'; id: number }
  | { kind: 'hallDoor' }
  | { kind: 'exitDoor' };

/** Another HV as the live hall reports them (AC-11.1). */
export interface OtherView {
  id: string;
  figure: string | null;
  area: TempleArea;
  from: RoomPoint;
  to: RoomPoint;
  /** Device time the walk started. */
  at: number;
  seat: number | null;
}

export interface TempleSceneOptions {
  figure: DrawableFigure;
  still: boolean;
  onFrame: (a: Anchors) => void;
  onTap: (t: TempleTap) => void;
  /** The context was lost and not restored within 3 s (V26-99 P3-1): the page shows its 3D error screen. */
  onError: () => void;
}

export interface TempleSceneHandle {
  position(): RoomPoint;
  area(): TempleArea;
  /** Walks the HV to the walkable point nearest `p` (AC-4.2); returns where the walk goes. */
  walkTo(p: RoomPoint, onArrive: () => void): RoomPoint;
  /** Fades out, puts the HV at `spot` of the other area, fades in (≤ 1 s, AC-4.3, AC-4.4). */
  changeArea(spot: RoomSpot, onDone: () => void): void;
  /** Kneels on cushion `seat` facing the Buddha (AC-6.1). */
  kneel(seat: number): void;
  /** Stands up beside the cushion (AC-6.3). */
  standUp(): void;
  /** Joins the palms and bows `times` times (AC-6.2: 3 bows in 4 – 8 s). */
  bow(times: 1 | 3, onDone: () => void): void;
  setOthers(list: readonly OtherView[]): void;
  otherBow(id: string, times: 1 | 3): void;
  setStill(still: boolean): void;
  dispose(): void;
}

/** The hall's camera: orthographic, looking down at 54°. */
const ELEVATION = (54 * Math.PI) / 180;
/**
 * The court's camera (owner 2026-12-04, TC-020): a perspective camera, low and further back — beyond the gate, to its
 * right — so the main hall's whole facade (the red gable, the round windows, the plaque 大雄宝殿 under the lower roof, the
 * round door), the gate with its 福 and the HV just inside it are seen together. From this eye the ray to the plaque runs
 * under the lower roof's eave, the gate stays left of the HV, and the hall's +x gable faces the camera.
 */
const COURT_EYE = new Vector3(14, 8, 18);
/**
 * Narrower than 1024 px (AC-4.6: ≥ 40 px per metre where the HV stands) the gate, the facade and the HV cannot all be seen
 * at once, so the eye comes in, just inside the gate's line on its right: the HV and the whole facade, the gate beside.
 */
const COURT_EYE_NARROW = new Vector3(7.4, 6.2, 11.6);
/**
 * Once the HV walks (or comes back from the hall) the eye rises and moves in front of the court's middle, so the HV is
 * seen over the gate and the court's walls wherever it walks (the opening's low eye stands behind the right wall).
 */
const COURT_EYE_FOLLOW = new Vector3(3, 15, 13);
const COURT_EYE_FOLLOW_NARROW = new Vector3(3, 14, 12.5);
/** What the court's camera keeps in view (x, y, z): the gate, the hall's facade and roofs, the court's floor corners. */
const COURT_GATE_PTS: readonly [number, number, number][] = [
  [-4.9, 0.3, COURT_GATE.z],
  [4.9, 0.3, COURT_GATE.z],
  [-4.9, 4.4, COURT_GATE.z],
  [4.9, 4.4, COURT_GATE.z],
  [0, 6.7, COURT_GATE.z],
  [0, 0, COURT_GATE.z + 1.8],
];
const COURT_HALL_PTS: readonly [number, number, number][] = [
  [-6.6, 0, COURT_HALL.z1],
  [6.6, 0, COURT_HALL.z1],
  [-6.9, 3.6, COURT_HALL.z1 - 0.8],
  [6.9, 3.6, COURT_HALL.z1 - 0.8],
  [-5.1, COURT_BACK_H - 0.2, COURT_HALL.z0 - 0.5],
  [5.1, COURT_BACK_H - 0.2, COURT_HALL.z0 - 0.5],
];
const COURT_FLOOR_PTS: readonly [number, number, number][] = [
  [TEMPLE_COURT.x0, 0, TEMPLE_COURT.z0],
  [TEMPLE_COURT.x1, 0, TEMPLE_COURT.z0],
  [TEMPLE_COURT.x0, 0, TEMPLE_COURT.z1],
  [TEMPLE_COURT.x1, 0, TEMPLE_COURT.z1],
];
interface Aim {
  /** Turn from −z towards +x and tilt above the horizon of the view's centre, radians. */
  yaw: number;
  pitch: number;
  /** tan(vertical field of view / 2). */
  tan: number;
  /** Where the camera stands. */
  eye: Vector3;
}
function aimBasis(a: Aim) {
  const cp = Math.cos(a.pitch);
  const f = new Vector3(Math.sin(a.yaw) * cp, Math.sin(a.pitch), -Math.cos(a.yaw) * cp);
  const r = new Vector3(Math.cos(a.yaw), 0, Math.sin(a.yaw));
  const u = new Vector3().crossVectors(r, f);
  return { f, r, u };
}
/** Points seen from `eye` with the view centred by `a`: tangent-plane coordinates (x right, y up). */
function tangents(eye: Vector3, a: Aim, pts: readonly (readonly [number, number, number])[]) {
  const { f, r, u } = aimBasis(a);
  const d = new Vector3();
  return pts.map(([x, y, z]) => {
    d.set(x - eye.x, y - eye.y, z - eye.z);
    const k = Math.max(0.01, d.dot(f));
    return { x: d.dot(r) / k, y: d.dot(u) / k };
  });
}
/** Turns the view's centre to tangent-plane point (`x`, `y`). */
function recentre(a: Aim, x: number, y: number): Aim {
  const { f, r, u } = aimBasis(a);
  const dir = f.addScaledVector(r, x).addScaledVector(u, y).normalize();
  return { yaw: Math.atan2(dir.x, -dir.z), pitch: Math.asin(dir.y), tan: a.tan, eye: a.eye };
}
const span = (v: readonly number[]) => ({ lo: Math.min(...v), hi: Math.max(...v) });
/**
 * The court's view from `courtEye`. From 1024 px wide: everything (gate, hall, the whole court) in view, the camera
 * still (AC-4.6). Narrower: ≥ 40 px per metre where the HV stands, the HV wholly in view (AC-4.6) — on opening the view
 * shows as much of the hall's facade as it can with the HV at its side; once the HV walks it turns to keep the HV in the
 * middle (it follows the HV), the hall's roofs kept at the top when they fit.
 */
function courtEye(width: number, opening: boolean): Vector3 {
  if (width >= 1024) return opening ? COURT_EYE : COURT_EYE_FOLLOW;
  return opening ? COURT_EYE_NARROW : COURT_EYE_FOLLOW_NARROW;
}
function courtAim(width: number, height: number, me: Vector3, opening: boolean): Aim {
  const eye = courtEye(width, opening);
  const aspect = width / height;
  const head = me.y + HEAD + 0.15;
  const mePts: [number, number, number][] = [
    [me.x - 0.4, 0, me.z],
    [me.x + 0.4, head, me.z],
    [me.x - 0.4, head, me.z],
    [me.x + 0.4, 0, me.z],
  ];
  const pts = [
    ...COURT_HALL_PTS,
    ...mePts,
    ...(width >= 1024 ? COURT_FLOOR_PTS : []),
    ...(width >= 1024 && opening ? COURT_GATE_PTS : []),
  ];
  let a: Aim = { yaw: 0, pitch: 0, tan: 1, eye };
  a = recentre(a, (me.x - eye.x) / (eye.z - me.z), (1 - eye.y) / (eye.z - me.z));
  for (let i = 0; i < 4; i++) {
    const t = tangents(eye, a, pts);
    const x = span(t.map((p) => p.x));
    const y = span(t.map((p) => p.y));
    a = recentre(a, (x.lo + x.hi) / 2, (y.lo + y.hi) / 2);
    a.tan = Math.max((y.hi - y.lo) / 2, (x.hi - x.lo) / 2 / aspect) * 1.06;
  }
  if (width < 1024) {
    // AC-4.6: ≥ 40 px per metre where the HV stands and the HV wholly in view; the hall's roofs at the top
    a.tan = Math.min(a.tan, height / (2 * 40 * Math.max(1, me.distanceTo(eye))));
    const t = tangents(eye, a, pts);
    const x = span(t.map((p) => p.x));
    const y = span(t.map((p) => p.y));
    const m = tangents(eye, a, mePts);
    const mx = span(m.map((p) => p.x));
    const my = span(m.map((p) => p.y));
    const hw = a.tan * aspect * 0.94;
    const hh = a.tan * 0.94;
    const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
    const cx = opening ? clamp((x.lo + x.hi) / 2, mx.hi - hw, mx.lo + hw) : (mx.lo + mx.hi) / 2;
    a = recentre(a, cx, clamp(y.hi - hh, my.hi - hh, my.lo + hh));
  }
  return a;
}
const HEAD = 2.32 * FIGURE_SCALE;
const TAP_PX = 10;
/** Walking speed in the temple, metres per second (the 022 rooms' pace). */
const SPEED = 2.6;
/** One bow: down and up, seconds. */
const BOW_S = 1.5;
const BOW_GAP_S = 0.25;
const FADE_MS = 360;

interface Walk {
  path: RoomPoint[];
  t0: number;
  done: (() => void) | null;
}
interface Actor {
  id: string;
  group: Group;
  lean: Group;
  figs: Partial<Record<'stand' | 'run' | 'kneel' | 'pray', ChibiFigureObject>>;
  /** Builds a pose figure the first time it is shown (V26-99 P3-4: another HV usually only stands, walks and kneels). */
  build: (pose: 'stand' | 'run' | 'kneel' | 'pray') => ChibiFigureObject;
  heading: number;
  walk: Walk | null;
  seat: number | null;
  bow: { t0: number; times: number; done: (() => void) | null } | null;
  phase: number;
  /** Other HVs: the walk the stream reported (to redo it only when it changes). */
  key?: string;
  area: TempleArea;
  /** The place / turn / bow its matrices were last computed for (V26-99 P0-2: updated only on a move). */
  at: { x: number; z: number; ry: number; lean: number };
}

/**
 * V26-99 P0-2: a character's group (and its bow pivot) is recomputed only when it moved, turned or bowed, and the pose
 * figures not shown are skipped by the per-frame matrix pass; the shown figure animates as before.
 */
function syncActor(a: Actor): void {
  const g = a.group;
  if (g.position.x !== a.at.x || g.position.z !== a.at.z || g.rotation.y !== a.at.ry) {
    a.at.x = g.position.x;
    a.at.z = g.position.z;
    a.at.ry = g.rotation.y;
    g.updateMatrix();
  }
  if (a.lean.rotation.x !== a.at.lean) {
    a.at.lean = a.lean.rotation.x;
    a.lean.updateMatrix();
  }
}

/** The hall's obstacles as solids (§7 "Chánh điện": statue + lotus + altar, merit box, columns) with their height. */
const HALL_SOLIDS: readonly { box: Box3; plan: RoomBox; altar: boolean }[] = [
  { plan: HALL_ALTAR, h: HALL_WALL_H, altar: true },
  { plan: HALL_MERIT_BOX, h: 1.2, altar: false },
  ...HALL_COLUMNS.map((c) => ({
    plan: { x0: c.x - 0.32, x1: c.x + 0.32, z0: c.z - 0.32, z1: c.z + 0.32 },
    h: HALL_WALL_H,
    altar: false,
  })),
].map(({ plan, h, altar }) => ({
  plan,
  altar,
  box: new Box3(new Vector3(plan.x0, 0, plan.z0), new Vector3(plan.x1, h, plan.z1)),
}));

/**
 * AC-5.2: the floor point in front of the first obstacle a tap's ray meets before the floor (`floorAt` = the ray's distance
 * to its floor point), or null. In front of the altar the merit box stands in the middle, so the point is beside it.
 */
function obstacleFront(origin: Vector3, dir: Vector3, floorAt: number): RoomPoint | null {
  const ray = new Ray(origin, dir);
  const hit = new Vector3();
  let best: { d: number; x: number; s: (typeof HALL_SOLIDS)[number] } | null = null;
  for (const s of HALL_SOLIDS) {
    if (!ray.intersectBox(s.box, hit)) continue;
    const d = hit.distanceTo(origin);
    if (d < floorAt && (!best || d < best.d)) best = { d, x: hit.x, s };
  }
  if (!best) return null;
  const { plan, altar } = best.s;
  let x = Math.min(Math.max(best.x, plan.x0 + 0.3), plan.x1 - 0.3);
  if (altar) {
    const m = HALL_MERIT_BOX;
    const mid = (m.x0 + m.x1) / 2;
    const clear = (m.x1 - m.x0) / 2 + 0.32;
    if (Math.abs(x - mid) < clear) x = mid + (x < mid ? -clear : clear);
  }
  return { x, z: plan.z1 + 0.3 };
}

export function mountTemple(host: HTMLElement, o: TempleSceneOptions): TempleSceneHandle {
  const renderer = new WebGLRenderer({
    antialias: wantsAntialias(cappedRatio(host.clientWidth, host.clientHeight)),
    alpha: false,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  // V26-99 P0-5: the shadow map is redrawn only when a shadow caster moved (see the frame loop)
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.className = 'temple-canvas';
  host.appendChild(renderer.domElement);
  const veil = document.createElement('div');
  veil.className = 'temple-veil';
  veil.setAttribute('aria-hidden', 'true');
  host.appendChild(veil);

  const P = readPalette(host);
  renderer.setClearColor(P.pine);
  const textures = makeTextures(Math.min(8, renderer.capabilities.getMaxAnisotropy()));
  const scene = new Scene();
  // V26-99 P0-2: the root, the buildings and the signs never move (the characters, the sun and the motion group do)
  scene.matrixAutoUpdate = false;
  // warm light (§7 "Chánh điện" #6)
  const hemi = new HemisphereLight(P.lamp, P.wood, 1.7);
  scene.add(hemi);
  const sun = new DirectionalLight(P.lamp, 1.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  const sc = sun.shadow.camera;
  sc.left = -12;
  sc.right = 12;
  sc.top = 12;
  sc.bottom = -12;
  sc.near = 1;
  sc.far = 50;
  scene.add(sun, sun.target);

  const materials = new Map<string, Material>();
  const material = (key: string): Material => {
    let m = materials.get(key);
    if (!m) {
      m = materialFor(key, P, textures);
      materials.set(key, m);
    }
    return m;
  };
  freezeStatic(hemi);
  // V26-99 P2-2: each area's buildings in their own group — only the HV's area is drawn (the other one stands 40 m away,
  // off screen); built in slices by `buildArt` below
  const courtGroup = new Group();
  const hallGroup = new Group();
  scene.add(courtGroup, hallGroup);
  const areaGroup = (x: number) => (x < HALL_X / 2 ? courtGroup : hallGroup);
  let signs: ReturnType<typeof templeSigns> | null = null;
  let motion: TempleMotion | null = null;
  let gone = false;

  /* ---------- characters ---------- */
  const ramp = toonRamp();
  const chibi = readChibiPalette(host);
  const ringGeo = new RingGeometry(0.34, 0.46, 32).rotateX(-Math.PI / 2);
  const ringMat = new MeshBasicMaterial({ color: P.ring, transparent: true, opacity: 0.9 });
  const targetMat = new MeshBasicMaterial({ color: P.marker, transparent: true, opacity: 0.85 });

  const makeActor = (id: string, fig: DrawableFigure, low: boolean, phase: number): Actor => {
    const group = new Group();
    const lean = new Group();
    // the bow pivots at the hips
    lean.position.y = 0.42 * FIGURE_SCALE;
    group.add(lean);
    const body = new Group();
    body.scale.setScalar(FIGURE_SCALE);
    body.position.y = -0.42 * FIGURE_SCALE;
    lean.add(body);
    const figs: Actor['figs'] = {};
    const build = (pose: 'stand' | 'run' | 'kneel' | 'pray') => {
      const f = buildFigure(chibi, ramp, fig, {
        pose: pose as ChibiPose,
        lowDetail: low || pose === 'run',
        phase,
      });
      f.root.visible = false;
      f.root.matrixWorldAutoUpdate = false;
      body.add(f.root);
      figs[pose] = f;
      return f;
    };
    // the HV's own figure has every pose at once (its first bow / walk never waits); another HV's on first use
    const stand = build('stand');
    stand.root.visible = true;
    stand.root.matrixWorldAutoUpdate = true;
    // the HV's own other poses are built ahead (`buildArt`: its first bow / walk never waits); another HV's on first use
    body.updateMatrix();
    body.matrixAutoUpdate = false;
    group.matrixAutoUpdate = false;
    lean.matrixAutoUpdate = false;
    scene.add(group);
    return {
      at: { x: NaN, z: NaN, ry: NaN, lean: NaN },
      id,
      group,
      lean,
      figs,
      build,
      heading: Math.PI,
      walk: null,
      seat: null,
      bow: null,
      phase,
      area: 'court',
    };
  };

  const you = makeActor('you', o.figure, false, 0);
  const ring = new Mesh(ringGeo, ringMat);
  freezeStatic(ring);
  you.group.add(ring);
  const target = new Mesh(ringGeo, targetMat);
  target.visible = false;
  target.position.y = 0.02;
  scene.add(target);
  const others = new Map<string, Actor>();

  let still = o.still;
  /**
   * V26-99 P0-1: something changed that the next frame must draw (a pose, a placement, an area, the size, another HV);
   * the shadow map is redrawn with it.
   */
  let dirty = true;
  const grid: RoomGrid = templeGrid();
  const place = (a: Actor, s: RoomPoint, heading: number) => {
    dirty = true;
    a.walk = null;
    a.group.position.set(s.x, 0, s.z);
    a.heading = heading;
    a.group.rotation.y = heading;
    a.area = templeAreaAt(s);
  };
  place(you, TEMPLE_POINTS.gate, TEMPLE_POINTS.gate.heading);
  const pose = (a: Actor): 'stand' | 'run' | 'kneel' | 'pray' => {
    if (a.walk) return 'run';
    if (a.seat !== null) return 'kneel';
    if (a.bow) return 'pray';
    return 'stand';
  };
  const show = (a: Actor) => {
    dirty = true;
    const p = pose(a);
    if (!a.figs[p]) a.build(p);
    for (const [k, f] of Object.entries(a.figs))
      if (f) {
        f.root.visible = k === p;
        // a hidden pose figure is not kept up to date (it catches up the frame it shows again)
        f.root.matrixWorldAutoUpdate = f.root.visible;
      }
  };
  show(you);

  const pathOf = (from: RoomPoint, to: RoomPoint): RoomPoint[] => {
    const a = nearestRoomPoint(grid, from);
    const b = nearestRoomPoint(grid, to);
    return roomPath(grid, a, b).points;
  };

  /* ---------- camera ---------- */
  // the hall: orthographic from above; the court: perspective from `COURT_EYE` (see there)
  const ortho = new OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  const persp = new PerspectiveCamera(40, 1, 0.5, 200);
  let camera: OrthographicCamera | PerspectiveCamera = ortho;
  let width = 1;
  let height = 1;
  const look = new Vector3();
  let scale = 40;
  /** The court camera's eye now (its own vector: the `COURT_EYE*` constants are never moved). */
  const eyeNow = COURT_EYE.clone();
  const aim: Aim = { yaw: 0, pitch: 0, tan: 1, eye: eyeNow };
  const ahead = new Vector3();
  /** The court view the HV's place asks for — computed again only when the place, the size or `opening` change. */
  let courtWant: Aim = aim;
  const courtKey = { x: NaN, z: NaN, w: -1, h: -1, opening: true };
  const hallWant = { x: 0, z: 0, s: 40 };
  let first = true;
  /** The court's view as S32 opened (narrow screens: the facade first), until the HV first walks or leaves. */
  let opening = true;
  const desired = () => {
    const sinE = Math.sin(ELEVATION);
    const cosE = Math.cos(ELEVATION);
    const p = you.group.position;
    const box = TEMPLE_HALL;
    const x0 = box.x0 - 0.3;
    const x1 = box.x1 + 0.3;
    const top = box.z0 * sinE - HALL_WALL_H * cosE - 0.2;
    const bottom = box.z1 * sinE + 0.5;
    const fit = Math.min(width / (x1 - x0), height / (bottom - top));
    // AC-4.6: the whole area from 1024 px; narrower ≥ 40 px per metre, following the HV
    const s = width < 1024 ? Math.max(fit, 40) : fit;
    const axis = (want: number, lo: number, hi: number, half: number) =>
      hi - lo <= half * 2 ? (lo + hi) / 2 : Math.min(Math.max(want, lo + half), hi - half);
    const y = p.z * sinE - (HEAD * cosE) / 2;
    hallWant.x = axis(p.x, x0, x1, width / s / 2);
    hallWant.z = axis(y, top, bottom, height / s / 2) / sinE;
    hallWant.s = s;
    return hallWant;
  };
  const camDir = new Vector3(0, Math.sin(ELEVATION), Math.cos(ELEVATION));
  const placeCamera = () => {
    if (you.area === 'court') {
      camera = persp;
      // the view's forward direction (aimBasis' f), without allocating (V26-99 P0-7)
      const cp = Math.cos(aim.pitch);
      persp.position.copy(aim.eye);
      persp.lookAt(
        ahead.set(
          aim.eye.x + Math.sin(aim.yaw) * cp,
          aim.eye.y + Math.sin(aim.pitch),
          aim.eye.z - Math.cos(aim.yaw) * cp,
        ),
      );
      persp.fov = (2 * Math.atan(aim.tan) * 180) / Math.PI;
      persp.aspect = width / height;
      persp.updateProjectionMatrix();
      persp.updateMatrixWorld();
      return;
    }
    camera = ortho;
    ortho.position.copy(look).addScaledVector(camDir, 50);
    ortho.lookAt(look);
    ortho.left = -width / 2 / scale;
    ortho.right = width / 2 / scale;
    ortho.top = height / 2 / scale;
    ortho.bottom = -height / 2 / scale;
    ortho.updateProjectionMatrix();
    ortho.updateMatrixWorld();
  };
  /* ---------- adaptive quality (V26-99 P2-6: replaces the old low-FPS "still" mode) ---------- */
  let decorMs = DECOR_FRAME_MS;
  let shadowSize = 1024;
  const quality = createAdaptiveQuality({
    levels: qualityLevels(2),
    onChange: (level) => {
      decorMs = level.decorFps >= 30 ? DECOR_FRAME_MS : 1000 / level.decorFps - 3;
      const size = 1024 * level.shadowScale;
      if (size !== shadowSize) {
        shadowSize = size;
        sun.shadow.mapSize.set(size, size);
        sun.shadow.map?.dispose();
        sun.shadow.map = null;
      }
      resize();
    },
  });
  const resize = () => {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    const dpr = window.devicePixelRatio || 1;
    renderer.setPixelRatio(
      Math.min(dpr, quality.level.pixelRatio, Math.max(1, Math.sqrt(2_400_000 / (width * height)))),
    );
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    first = true;
    dirty = true;
    courtKey.w = -1;
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  /* ---------- anchors ---------- */
  const v = new Vector3();
  /** Screen point of (x, y, z) into `v` (x, y in px; V26-99 P0-7: no object per call). */
  const project = (x: number, y: number, z: number) => {
    v.set(x, y, z).project(camera);
    v.set(((v.x + 1) / 2) * width, ((1 - v.y) / 2) * height, 0);
    return v;
  };
  const anchorOf = (a: Actor): Anchor => {
    const p = a.group.position;
    const head = project(p.x, a.seat !== null ? HEAD * 0.82 : HEAD, p.z).y;
    const f = project(p.x, 0, p.z);
    return { x: f.x, y: f.y, head, on: f.x >= 0 && f.x <= width && head >= 0 && f.y <= height };
  };
  const anchors = (): Anchors => {
    const out: Anchors = { you: anchorOf(you) };
    for (const a of others.values()) if (a.area === you.area) out[a.id] = anchorOf(a);
    return out;
  };

  /* ---------- taps ---------- */
  let down: { x: number; y: number } | null = null;
  const onDown = (e: PointerEvent) => {
    down = { x: e.clientX, y: e.clientY };
  };
  const ray = new Raycaster();
  const floor = new Plane(new Vector3(0, 1, 0), 0);
  const onUp = (e: PointerEvent) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    down = null;
    if (moved > TAP_PX) return;
    const r = host.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    ray.setFromCamera(new Vector2((px / width) * 2 - 1, -(py / height) * 2 + 1), camera);
    const pt = new Vector3();
    if (!ray.ray.intersectPlane(floor, pt)) return;
    const p = { x: pt.x, z: pt.z };
    if (you.area === 'court') {
      // the hall's round door (AC-4.3): where the ray crosses the front wall's plane, not where it meets the ground
      const o0 = ray.ray.origin;
      const dir = ray.ray.direction;
      const k = dir.z !== 0 ? (COURT_HALL_DOOR.z - o0.z) / dir.z : -1;
      const dy = o0.y + dir.y * k - COURT_HALL_DOOR.y;
      if (k > 0 && Math.hypot(o0.x + dir.x * k, dy) <= COURT_HALL_DOOR.r + 0.12) {
        o.onTap({ kind: 'hallDoor' });
        return;
      }
      // its steps
      if (Math.abs(p.x) < 2.4 && p.z < COURT_HALL.z1 + 0.7 && p.z > COURT_HALL.z1 - 2.2) {
        o.onTap({ kind: 'hallDoor' });
        return;
      }
    } else {
      // AC-5.2: the statue on its altar, the merit box and the columns stand up from the floor — a tap on one of them
      // walks to the floor just in front of it, never behind it or beside the statue
      const front = obstacleFront(ray.ray.origin, ray.ray.direction, ray.ray.origin.distanceTo(pt));
      if (front) {
        o.onTap({ kind: 'floor', p: front });
        return;
      }
      // V26-85: the temple grounds outside the hall's side walls are scenery only — no walk there
      if (p.x < TEMPLE_HALL.x0 || p.x > TEMPLE_HALL.x1 || p.z > TEMPLE_HALL.z1 + 1) return;
      // a cushion (AC-6.1, AC-6.6), the door back to the court (AC-4.4)
      const c = cushionAt(p, 0.2);
      if (c !== null) {
        o.onTap({ kind: 'cushion', id: c });
        return;
      }
      if (p.z > TEMPLE_HALL.z1 - 0.9 && Math.abs(p.x - HALL_X) < 1.4) {
        o.onTap({ kind: 'exitDoor' });
        return;
      }
    }
    o.onTap({ kind: 'floor', p });
  };
  renderer.domElement.addEventListener('pointerdown', onDown);
  renderer.domElement.addEventListener('pointerup', onUp);

  /* ---------- frame loop ---------- */
  const walkStep = (a: Actor, t: number) => {
    const w = a.walk;
    if (!w) return;
    let left = Math.max(0, t - w.t0) * SPEED;
    let x = w.path[0]?.x ?? a.group.position.x;
    let z = w.path[0]?.z ?? a.group.position.z;
    let arrived = true;
    for (let i = 1; i < w.path.length; i++) {
      const p0 = w.path[i - 1] as RoomPoint;
      const p1 = w.path[i] as RoomPoint;
      const len = Math.hypot(p1.x - p0.x, p1.z - p0.z);
      if (len < 1e-6) continue;
      a.heading = Math.atan2(p1.x - p0.x, p1.z - p0.z);
      if (left < len) {
        x = p0.x + ((p1.x - p0.x) * left) / len;
        z = p0.z + ((p1.z - p0.z) * left) / len;
        arrived = false;
        break;
      }
      left -= len;
      x = p1.x;
      z = p1.z;
    }
    a.group.position.set(x, 0, z);
    if (arrived) {
      a.walk = null;
      show(a);
      const done = w.done;
      if (done) done();
    }
  };
  const bowStep = (a: Actor, t: number) => {
    const b = a.bow;
    if (!b) {
      a.lean.rotation.x = 0;
      return;
    }
    const each = BOW_S + BOW_GAP_S;
    const k = (t - b.t0) / each;
    if (k >= b.times || still) {
      a.bow = null;
      a.lean.rotation.x = 0;
      show(a);
      const done = b.done;
      if (done) done();
      return;
    }
    const inOne = ((t - b.t0) % each) / BOW_S;
    // kneeling bows go deeper (forehead towards the cushion)
    const depth = a.seat !== null ? 1.05 : 0.75;
    a.lean.rotation.x = inOne < 1 ? depth * Math.sin(Math.PI * inOne) : 0;
  };

  // V26-99 P0-1: drawn on demand — every frame while something moves (a walk, a bow, a turn, the camera gliding), the
  // idle breathing and the temple's motion (smoke, lanterns, bamboo, flames) at about 30 fps, nothing while all is still
  let raf = 0;
  let decorAt = -Infinity;
  /** The last drawn frame, and whether it drew motion (only back-to-back motion frames feed the quality, P2-6). */
  let drawnAt = 0;
  let drewMotion = false;
  let shadowAt = -Infinity;
  /** Under this a turn / the camera glide is finished (invisible). */
  const EPS = 1e-4;
  const qa = qaHooksEnabled();
  let qaAt = 0;
  let qaDue = false;
  const viewProj = new Matrix4();
  /** The court / hall the sun (and its shadow box) is centred on. */
  let sunBox: RoomBox | null = null;
  const actorList: Actor[] = [];
  const housekeeping = (nowMs: number) => {
    // QA hooks (P0-3): only under automation / ?qa=1, at most every 250 ms, after a frame that moved something
    if (qa && qaDue && nowMs - qaAt > 250) {
      qaAt = nowMs;
      qaDue = false;
      host.setAttribute('data-area', you.area);
      const p = you.group.position;
      host.setAttribute('data-you', `${p.x.toFixed(2)},${p.z.toFixed(2)},${pose(you)}`);
      // for scripts that turn world points into screen points: the camera's projection × view matrix (column-major,
      // NDC −1 … 1 over the host's box) and its kind
      host.setAttribute(
        'data-camera',
        JSON.stringify({
          kind: camera === persp ? 'perspective' : 'orthographic',
          m: viewProj
            .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
            .elements.map((n) => Number(n.toFixed(6))),
        }),
      );
      // P2-6: the adaptive quality step (0 = best)
      host.setAttribute('data-quality', String(quality.index));
    }
    // QA: a forced frame rate (window.__templeFps) drives the adaptive quality as if every frame took that long
    const forced = qa ? (window as { __templeFps?: number }).__templeFps : undefined;
    if (forced !== undefined && forced > 0) quality.frame(1000 / forced);
  };
  const frame = () => {
    raf = requestAnimationFrame(frame);
    const nowMs = performance.now();
    const t = nowMs / 1000;
    /** Something moves in this frame: draw it (and the shadows) now. */
    let moving = false;
    actorList.length = 0;
    actorList.push(you);
    for (const a of others.values()) actorList.push(a);
    for (const a of actorList) {
      if (a.walk || a.bow) moving = true;
      walkStep(a, t);
      bowStep(a, t);
      let d = a.heading - a.group.rotation.y;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(d) > EPS) {
        a.group.rotation.y += still ? d : d * 0.2;
        moving = true;
      } else if (d !== 0) a.group.rotation.y += d;
      const vis = a === you || a.area === you.area;
      if (a.group.visible !== vis) {
        a.group.visible = vis;
        dirty = true;
      }
    }
    if (you.walk || you.area !== 'court') opening = false;
    if (you.area === 'court') {
      const p = you.group.position;
      if (
        courtKey.x !== p.x ||
        courtKey.z !== p.z ||
        courtKey.w !== width ||
        courtKey.h !== height ||
        courtKey.opening !== opening
      ) {
        courtKey.x = p.x;
        courtKey.z = p.z;
        courtKey.w = width;
        courtKey.h = height;
        courtKey.opening = opening;
        courtWant = courtAim(width, height, p, opening);
      }
      const want = courtWant;
      const dyaw = want.yaw - aim.yaw;
      const dpitch = want.pitch - aim.pitch;
      const dtan = want.tan - aim.tan;
      const deye = eyeNow.distanceTo(want.eye);
      const off = dyaw !== 0 || dpitch !== 0 || dtan !== 0 || deye !== 0;
      const near = Math.max(Math.abs(dyaw), Math.abs(dpitch), Math.abs(dtan), deye) <= EPS;
      if (first || still || (off && near)) {
        if (off) moving = true;
        aim.yaw = want.yaw;
        aim.pitch = want.pitch;
        aim.tan = want.tan;
        eyeNow.copy(want.eye);
        first = false;
      } else if (off) {
        aim.yaw += dyaw * 0.12;
        aim.pitch += dpitch * 0.12;
        aim.tan += dtan * 0.12;
        eyeNow.lerp(want.eye, 0.12);
        moving = true;
      }
    } else {
      const want = desired();
      const dx = want.x - look.x;
      const dz = want.z - look.z;
      const ds = want.s - scale;
      const off = dx !== 0 || dz !== 0 || ds !== 0;
      const near = Math.abs(dx) <= EPS && Math.abs(dz) <= EPS && Math.abs(ds) <= EPS * 10;
      if (first || still || (off && near)) {
        if (off) moving = true;
        look.set(want.x, 0, want.z);
        scale = want.s;
        first = false;
      } else if (off) {
        look.x += dx * 0.12;
        look.z += dz * 0.12;
        scale += ds * 0.12;
        moving = true;
      }
    }
    const box = you.area === 'hall' ? TEMPLE_HALL : TEMPLE_COURT;
    if (box !== sunBox) {
      sunBox = box;
      // only the HV's area is drawn (P2-2)
      const inHall = box === TEMPLE_HALL;
      courtGroup.visible = !inHall;
      hallGroup.visible = inHall;
      if (motion) {
        motion.court.visible = !inHall;
        motion.hall.visible = inHall;
      }
      const cx = (box.x0 + box.x1) / 2;
      sun.position.set(cx + 6, 16, 10);
      sun.target.position.set(cx, 0, 0);
      sun.target.updateMatrixWorld();
      dirty = true;
    }
    const decor = !still && nowMs - decorAt >= decorMs;
    if (!moving && !dirty && !decor) {
      drewMotion = false;
      housekeeping(nowMs);
      return;
    }
    decorAt = nowMs;
    // P2-6: the real gap between two drawn motion frames (idle / decoration-only frames say nothing about the device)
    if (moving && drewMotion) quality.frame(nowMs - drawnAt);
    drewMotion = moving;
    drawnAt = nowMs;
    const changed = moving || dirty;
    dirty = false;
    for (const a of actorList) {
      const f = a.figs[pose(a)];
      if (f) f.tick(still ? 0 : t * (a.walk ? 1.5 : 1) + a.phase);
    }
    if (motion) motion.tick(still ? 0 : t);
    // P0-5: the shadows follow every walk / bow / turn / change, and the swaying bamboo / idle chibis at about 15 fps
    if (changed || nowMs - shadowAt >= DECOR_SHADOW_MS) {
      renderer.shadowMap.needsUpdate = true;
      shadowAt = nowMs;
    }
    placeCamera();
    for (const a of actorList) syncActor(a);
    renderer.render(scene, camera);
    // the names move only with the characters' places and the camera
    if (changed) {
      o.onFrame(anchors());
      qaDue = true;
    }
    housekeeping(nowMs);
  };
  /**
   * P2-2: the temple is built in slices (court, hall, signs and motion, the HV's poses), giving the main thread back
   * between them, then every shader is compiled off the frame; the first frame (and the QA hooks) follow.
   */
  const buildArt = async () => {
    /** Gives the main thread back once a slice ran ~10 ms (always with `force`); true when the page went meanwhile. */
    let sliceAt = performance.now();
    const cut = async (force = false) => {
      if (!force && performance.now() - sliceAt < 10) return gone;
      await yieldToMain();
      sliceAt = performance.now();
      return gone;
    };
    const run = async <T>(steps: Generator<void, T>): Promise<{ value: T } | null> => {
      for (;;) {
        const s = steps.next();
        if (s.done) return { value: s.value };
        if (await cut()) return null;
      }
    };
    const addArt = (b: Builder, g: Group) => {
      for (const m of b.meshes(material)) {
        m.castShadow = true;
        m.receiveShadow = true;
        freezeStatic(m);
        g.add(m);
      }
    };
    const court = new Builder();
    if (!(await run(courtSteps(court))) || (await cut(true))) return;
    addArt(court, courtGroup);
    if (await cut(true)) return;
    const hall = new Builder();
    if (!(await run(hallSteps(hall))) || (await cut(true))) return;
    addArt(hall, hallGroup);
    if (await cut(true)) return;
    const font = getComputedStyle(host).getPropertyValue('--font-han').trim() || 'serif';
    signs = templeSigns(font);
    for (const m of signs.meshes) {
      freezeStatic(m);
      areaGroup(m.position.x).add(m);
    }
    if (await cut(true)) return;
    const moved = await run(templeMotionSteps(material));
    if (!moved) return;
    motion = moved.value;
    scene.add(motion.group);
    for (const p of ['run', 'kneel', 'pray'] as const) {
      if (await cut(true)) return;
      if (!you.figs[p]) you.build(p);
    }
    // both areas visible while the programs compile, then only the HV's (the first frame picks it)
    courtGroup.visible = true;
    hallGroup.visible = true;
    placeCamera();
    try {
      await Promise.race([
        renderer.compileAsync(scene, camera),
        new Promise((resolve) => window.setTimeout(resolve, 4000)),
      ]);
    } catch {
      // the first frame compiles what is left
    }
    if (gone) return;
    sunBox = null;
    dirty = true;
    raf = requestAnimationFrame(frame);
  };
  void buildArt();
  // V26-99 P3-1: walks, bows and the others go on while the context is away (three draws nothing then); once it is
  // back three uploads the temple again and the next frame draws area, cushion and everyone where they are now
  const unguard = guardContext(renderer, {
    restored: () => {
      dirty = true;
      renderer.shadowMap.needsUpdate = true;
    },
    failed: () => o.onError(),
  });

  const spotOf = (seat: number): RoomSpot => {
    const c = CUSHIONS[seat];
    return c ? { x: c.x, z: c.z, heading: Math.PI } : { x: HALL_X, z: 0, heading: Math.PI };
  };

  return {
    position: () => ({ x: you.group.position.x, z: you.group.position.z }),
    area: () => you.area,

    walkTo(p, onArrive) {
      you.seat = null;
      you.bow = null;
      const path = pathOf({ x: you.group.position.x, z: you.group.position.z }, p);
      const end = path[path.length - 1] ?? p;
      target.position.set(end.x, 0.02, end.z);
      target.visible = true;
      dirty = true;
      const arrive = () => {
        target.visible = false;
        dirty = true;
        onArrive();
      };
      if (still || path.length < 2) {
        you.group.position.set(end.x, 0, end.z);
        you.walk = null;
        show(you);
        window.setTimeout(arrive, 0);
        return end;
      }
      you.walk = { path, t0: performance.now() / 1000, done: arrive };
      show(you);
      return end;
    },

    changeArea(spot, onDone) {
      you.seat = null;
      you.bow = null;
      target.visible = false;
      dirty = true;
      const swap = () => {
        place(you, spot, spot.heading);
        show(you);
        first = true;
      };
      if (still) {
        swap();
        window.setTimeout(onDone, 0);
        return;
      }
      veil.style.transition = `opacity ${FADE_MS}ms ease`;
      veil.style.opacity = '1';
      window.setTimeout(() => {
        swap();
        veil.style.opacity = '0';
        window.setTimeout(onDone, FADE_MS);
      }, FADE_MS);
    },

    kneel(seat) {
      const s = spotOf(seat);
      place(you, s, s.heading);
      you.seat = seat;
      show(you);
    },

    standUp() {
      const seat = you.seat;
      if (seat === null) return;
      you.seat = null;
      const a = cushionApproach(seat);
      place(you, a, Math.PI);
      show(you);
    },

    bow(times, onDone) {
      if (still) {
        window.setTimeout(onDone, 0);
        return;
      }
      you.bow = { t0: performance.now() / 1000, times, done: onDone };
      show(you);
    },

    setOthers(list) {
      const seen = new Set<string>();
      const now = Date.now();
      for (const v2 of list) {
        seen.add(v2.id);
        let a = others.get(v2.id);
        if (!a) {
          a = makeActor(v2.id, drawableOf(v2.figure), true, 1 + others.size * 0.9);
          others.set(v2.id, a);
        }
        const key = `${v2.area}|${v2.seat}|${v2.from.x},${v2.from.z}|${v2.to.x},${v2.to.z}|${v2.at}`;
        if (a.key === key) continue;
        a.key = key;
        if (v2.seat !== null) {
          const s = spotOf(v2.seat);
          place(a, s, s.heading);
          a.seat = v2.seat;
        } else {
          a.seat = null;
          const path = pathOf(v2.from, v2.to);
          const elapsed = Math.max(0, (now - v2.at) / 1000);
          const len = path.reduce(
            (n, p, i) =>
              i ? n + Math.hypot(p.x - (path[i - 1]?.x ?? p.x), p.z - (path[i - 1]?.z ?? p.z)) : n,
            0,
          );
          if (still || path.length < 2 || elapsed * SPEED >= len) {
            const end = path[path.length - 1] ?? v2.to;
            place(a, end, a.heading);
          } else {
            a.area = v2.area;
            a.walk = { path, t0: performance.now() / 1000 - elapsed, done: null };
          }
          a.area = v2.area;
        }
        show(a);
      }
      for (const [id, a] of others)
        if (!seen.has(id)) {
          // the toon ramp is shared by every figure of the temple (V26-99 P3-4)
          disposeTree(a.group, new Set([ramp]));
          scene.remove(a.group);
          others.delete(id);
          dirty = true;
        }
    },

    otherBow(id, times) {
      const a = others.get(id);
      if (!a || still) return;
      a.bow = { t0: performance.now() / 1000, times, done: null };
      show(a);
    },

    setStill(s) {
      still = s || still;
      dirty = true;
      if (still) {
        veil.style.transition = 'none';
        veil.style.opacity = '0';
      }
    },

    dispose() {
      gone = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      unguard();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      releaseSharedLut(renderer, scene); // V26-99 round 2: the disposed renderer is no longer kept by three's shared LUT
      for (const a of [you, ...others.values()]) disposeTree(a.group, new Set([ramp]));
      scene.traverse((obj) => {
        if (obj instanceof Mesh) obj.geometry.dispose();
      });
      motion?.dispose();
      signs?.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      targetMat.dispose();
      ramp.dispose();
      for (const m of materials.values()) m.dispose();
      for (const tx of textures.all) tx.dispose();
      disposeTemplates();
      disposeTempleShapes();
      renderer.dispose();
      // V26-99 P3-4: give the GPU context back at once (iOS keeps only a few alive)
      renderer.forceContextLoss();
      renderer.domElement.remove();
      veil.remove();
    },
  };
}
