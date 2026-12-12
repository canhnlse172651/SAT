/**
 * 022 S31 — the 3D place of a topic story (lazy `three` chunk; REQ-15, REQ-16, AC-21.4, AC-21.5; V26-55 restaurant,
 * V26-61 every story topic through its `PlaceArt`): the place, the HV's own chibi (ring, "Bạn" by the page), the
 * companion who follows, the staff and the background people; walking on the
 * free floor along `roomPath`, the scripted moves of the story (§7 "Đoạn nối"), an automatic camera (whole room from
 * 1024 px, following the HV below), taps on the floor or a character (≤ 10 px drag), and the projected anchors the page
 * puts its bubble, names and marker on. Under reduced motion everything stands still and walks jump; a slow device keeps
 * every motion and only draws with less detail (V26-99 P2-6 adaptive quality). The place and the figures are merged into
 * a few meshes (P2-1) and built in slices that give the main thread back (P2-1, long tasks).
 */
import {
  type ConvTopicId,
  FIGURE_SCALE,
  type RoomDisc,
  type RoomGrid,
  type RoomPoint,
  type RoomSpot,
  type RoomState,
  type DrawableFigure,
  areaOf,
  buildGrid,
  nearestRoomPoint,
  roomPath,
} from '@sat/shared';
import {
  DirectionalLight,
  Group,
  HemisphereLight,
  type Material,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PCFShadowMap,
  Plane,
  Raycaster,
  RingGeometry,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import {
  type ChibiFigureObject,
  buildFigure,
  disposeTree,
  readChibiPalette,
  toonRamp,
} from '../chibi/figure';
import { createAdaptiveQuality, qualityLevels } from '../chibi/adaptive-quality';
import {
  DECOR_SHADOW_MS,
  afterPaint,
  cappedRatio,
  createSlicer,
  releaseSharedLut,
  freezeStatic,
  wantsAntialias,
} from '../chibi/scene-perf';
import { guardContext } from '../chibi/context-guard';
import { qaHooksEnabled } from '../../lib/qa-hooks';
import {
  Builder,
  disposeTemplates,
  makeTextures,
  materialFor,
  readPalette,
} from '../village/city-art';
import { HOTEL_ART } from './hotel-place';
import { TOPIC_ARTS } from './topic-places';
import { RESTAURANT_ART } from './restaurant-place';
import type { PlaceArt } from './story-place';
import {
  type MergeCache,
  batchFigure,
  disposeSkeletons,
  mergeChildren,
  mergeStatic,
} from './merge-static';

/** The 3D places of the story topics (V26-61: added one topic at a time). */
const PLACES: Readonly<Partial<Record<ConvTopicId, PlaceArt>>> = {
  'nha-hang': RESTAURANT_ART,
  'khach-san': HOTEL_ART,
  ...TOPIC_ARTS,
};

export interface Anchor {
  /** Feet, px from the host's top-left. */
  x: number;
  y: number;
  /** Top of the head, px. */
  head: number;
  /** Inside the view. */
  on: boolean;
}
/** A character id, or `meet:<id>` for a meet point. */
export type AnchorId = string;
export type Anchors = Partial<Record<AnchorId, Anchor>>;

export interface StorySceneOptions {
  topic: ConvTopicId;
  figure: DrawableFigure;
  /** Reduced motion from the start (AC-21.4). */
  still: boolean;
  onFrame: (a: Anchors, px: number) => void;
  onTapFloor: (p: RoomPoint) => void;
  onTapCharacter: (who: string) => void;
  /**
   * The context was lost and not restored within 3 s (V26-99 P3-1): the page shows its 3D error screen (V26-96). A
   * context that comes back in time only redraws the room — stage, turn and places are kept.
   */
  onError: () => void;
  /**
   * The adaptive quality reached its lowest step (V26-99 P2-6, replacing the AC-21.5 "still" mode): only logged — every
   * motion keeps running.
   */
  onLowFps: () => void;
  /** Aborts a build still in progress (the page left before the place was ready). */
  signal?: AbortSignal;
}

export interface StorySceneHandle {
  setState: (s: RoomState) => void;
  /** The HV walks to `to` (a meet point: sits at a seat / faces the speaker); the companion follows. */
  walkYou: (to: RoomPoint, meet: string | null, onArrive: () => void) => void;
  /** The HV stops where it stands (a floor walk); the companion comes beside it (AC-16.5). */
  stopYou: () => void;
  isAt: (meet: string) => boolean;
  faceTo: (who: string) => void;
  runMove: (move: string, onDone: () => void) => void;
  /** The speaker the narrow camera keeps in view with the HV (AC-15.5). */
  setFocus: (who: string | null, bubble: boolean) => void;
  setStill: (still: boolean) => void;
  dispose: () => void;
}

const ELEVATION = (54 * Math.PI) / 180;
/** Height of a standing chibi's head top, scene units. */
const HEAD = 2.32 * FIGURE_SCALE;
const TAP_PX = 10;
const FOLLOW_DELAY = 0.3;
/** Shadow map size at the best quality step (× `shadowScale` below it). */
const SHADOW_MAP = 1024;
/** The floor grid's cell and the chibi's radius on it — as `buildGrid` of @sat/shared conversation/place.ts. */
const GRID_CELL = 0.1;
const GRID_RADIUS = 0.25;
/** Frame interval of the idle motion at `fps` (a little under, so the rAF jitter never skips two frames). */
const DECOR_MS_AT = (fps: number) => 1000 / fps - 3.3;

interface Walk {
  path: RoomPoint[];
  t0: number;
  length: number;
  done: () => void;
}
interface Actor {
  who: string;
  group: Group;
  idle: ChibiFigureObject;
  run: ChibiFigureObject | null;
  sit: ChibiFigureObject | null;
  pose: 'stand' | 'sit' | 'cook';
  heading: number;
  walk: Walk | null;
  phase: number;
  held?: Readonly<Record<string, Group>>;
  pan?: Group;
  /** The place / turn its matrix was last computed for (V26-99 P0-2: the group's matrix is updated only on a move). */
  at: { x: number; z: number; ry: number };
}

/**
 * V26-99 P0-2: a character's group is recomputed only when it moved or turned, and the pose figures not shown (run / sit
 * while standing…) are skipped by the per-frame matrix pass; the shown figure animates as before.
 */
function syncActor(a: { group: Group; at: { x: number; z: number; ry: number } }): void {
  const g = a.group;
  if (g.position.x === a.at.x && g.position.z === a.at.z && g.rotation.y === a.at.ry) return;
  a.at.x = g.position.x;
  a.at.z = g.position.z;
  a.at.ry = g.rotation.y;
  g.updateMatrix();
}

/** Thrown by `mountStory` when its `signal` aborted the build (nothing is left behind). */
export class StoryBuildAborted extends Error {
  constructor() {
    super('S31: the 3D place build was aborted');
    this.name = 'StoryBuildAborted';
  }
}

export async function mountStory(
  host: HTMLElement,
  o: StorySceneOptions,
): Promise<StorySceneHandle> {
  const art = PLACES[o.topic];
  if (!art) throw new Error(`no 3D place for ${o.topic}`);
  const R = art.room;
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
  renderer.domElement.className = 'story-canvas';
  /**
   * P2-1 / round 2: the build runs in time-budgeted steps — the main thread is given back, and a frame painted, whenever
   * a frame's budget is spent (opening a place was one task of 0,6 – 1 s on phones; then frames of 100 – 250 ms).
   */
  const slice = createSlicer({ signal: o.signal, aborted: () => new StoryBuildAborted() });
  // the context is created in a task of its own (the textures below are drawn on the CPU)
  await afterPaint();
  if (o.signal?.aborted) {
    renderer.dispose();
    renderer.forceContextLoss();
    throw new StoryBuildAborted();
  }

  const P = readPalette(host);
  renderer.setClearColor(P.roof5); // the ground around the place (never visible past it)
  const textures = makeTextures(Math.min(8, renderer.capabilities.getMaxAnisotropy()));
  await afterPaint();
  if (o.signal?.aborted) {
    for (const t of textures.all) t.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    throw new StoryBuildAborted();
  }
  const scene = new Scene();
  // V26-99 P0-2: the scene root and the place never move — only the characters, the target ring and the sun do
  scene.matrixAutoUpdate = false;
  const hemi = new HemisphereLight(P.wall5, P.wood, 1.6);
  scene.add(hemi);
  const sun = new DirectionalLight(P.lamp, 1.5);
  sun.position.set(5, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(SHADOW_MAP, SHADOW_MAP);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  const sc = sun.shadow.camera;
  sc.left = -11;
  sc.right = 11;
  sc.top = 11;
  sc.bottom = -11;
  sc.near = 1;
  sc.far = 40;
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
  /** P2-1: the materials of the merged meshes, shared by the place and every figure. */
  const merged: MergeCache = new Map();
  const ramp = toonRamp();
  const chibi = readChibiPalette(host);
  const ringMat = new MeshBasicMaterial({ color: P.ring, transparent: true, opacity: 0.9 });
  const targetMat = new MeshBasicMaterial({ color: P.marker, transparent: true, opacity: 0.85 });
  const ringGeo = new RingGeometry(0.34, 0.46, 32).rotateX(-Math.PI / 2);
  const actors = new Map<string, Actor>();
  const waiting: { group: Group; fig: ChibiFigureObject; phase: number }[] = [];
  let signs: { meshes: Mesh[]; dispose: () => void } | null = null;
  /** The place's own meshes (round 2: left out of the first-frame passes that only upload a figure). */
  const statics: Mesh[] = [];
  /** Props of the place shown while the story state lists them. */
  let shown: Record<string, Group> = {};

  /** Frees everything built so far (a finished place, or one whose build stopped half-way). */
  const release = () => {
    releaseSharedLut(renderer, scene); // V26-99 round 2: the disposed renderer is no longer kept by three's shared LUT
    const keep = new Set([ramp]);
    for (const a of actors.values()) {
      disposeSkeletons(a.group);
      disposeTree(a.group, keep);
    }
    for (const w of waiting) {
      disposeSkeletons(w.group);
      disposeTree(w.group, keep);
    }
    scene.traverse((obj) => {
      if (obj instanceof Mesh) obj.geometry.dispose();
    });
    signs?.dispose();
    ringGeo.dispose();
    ringMat.dispose();
    targetMat.dispose();
    ramp.dispose();
    for (const m of materials.values()) m.dispose();
    for (const m of merged.values()) m.dispose();
    for (const t of textures.all) t.dispose();
    disposeTemplates();
    renderer.dispose();
    // V26-99 P3-4: give the GPU context back at once (iOS keeps only a few alive)
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };

  try {
    await slice();
    const room = new Builder();
    art.build(room);
    await slice();
    const batches = room.meshes(material);
    await slice();
    for (const m of mergeStatic(batches, merged)) {
      // the merged place spans the whole view: never culled
      m.frustumCulled = false;
      freezeStatic(m);
      scene.add(m);
      statics.push(m);
    }
    await slice();
    const font = getComputedStyle(host).getPropertyValue('--font-han').trim() || 'sans-serif';
    signs = art.signs(font);
    for (const m of signs.meshes) {
      freezeStatic(m);
      scene.add(m);
      statics.push(m);
    }
    await slice();
    shown = art.propGroups(material);
    for (const g of Object.values(shown)) {
      mergeChildren(g, merged);
      g.visible = false;
      freezeStatic(g);
      scene.add(g);
    }
    freezeStatic(hemi);

    /* ---------- characters ---------- */
    for (const who of R.characters) {
      await slice();
      const fig = who === 'you' ? o.figure : (art.figures[who] ?? o.figure);
      const crowd = art.crowd.includes(who);
      const group = new Group();
      const body = new Group();
      body.scale.setScalar(FIGURE_SCALE);
      group.add(body);
      const phase = R.characters.indexOf(who) * 0.7;
      const hidden = art.hidden.includes(who);
      /** A figure merged into a few skinned meshes (P2-1); its `tick` animates it as before. */
      const make = (pose: 'idle' | 'run' | 'sit', lowDetail: boolean) => {
        const f = buildFigure(chibi, ramp, fig, { pose, lowDetail, phase });
        batchFigure(f, merged);
        return f;
      };
      const idle: ChibiFigureObject = hidden
        ? { root: new Group(), tick: () => undefined, setMood: () => undefined }
        : make('idle', crowd);
      body.add(idle.root);
      // one figure per slice
      if (art.walkers.includes(who)) await slice();
      const run = art.walkers.includes(who) ? make('run', true) : null;
      if (run) {
        run.root.visible = false;
        body.add(run.root);
      }
      if (art.sitters.includes(who)) await slice();
      const sit = art.sitters.includes(who) ? make('sit', crowd) : null;
      if (sit) {
        sit.root.visible = false;
        body.add(sit.root);
      }
      const props = hidden ? { group: new Group() } : art.characterProps(who, material);
      mergeChildren(props.group, merged);
      for (const g of Object.values(props.held ?? {})) mergeChildren(g, merged);
      if (props.pan) mergeChildren(props.pan, merged);
      body.add(props.group);
      if (who === 'you') {
        const ring = new Mesh(ringGeo, ringMat);
        freezeStatic(ring);
        group.add(ring);
      }
      body.updateMatrix();
      body.matrixAutoUpdate = false;
      group.matrixAutoUpdate = false;
      for (const f of [run, sit]) if (f) f.root.matrixWorldAutoUpdate = false;
      scene.add(group);
      actors.set(who, {
        at: { x: NaN, z: NaN, ry: NaN },
        who,
        group,
        idle,
        run,
        sit,
        pose: 'stand',
        heading: 0,
        walk: null,
        phase,
        held: props.held,
        pan: props.pan,
      });
    }
    // decorative people outside the story (never obstacles, never spoken to)
    for (const [i, w] of art.extras.entries()) {
      await slice();
      const group = new Group();
      const body = new Group();
      body.scale.setScalar(FIGURE_SCALE);
      group.add(body);
      const phase = 3 + i * 1.3;
      const fig = buildFigure(chibi, ramp, w.figure, { pose: 'idle', lowDetail: true, phase });
      batchFigure(fig, merged);
      body.add(fig.root);
      group.position.set(w.x, 0, w.z);
      group.rotation.y = w.heading;
      // they never leave their place: only the figure inside sways
      for (const x of [group, body]) {
        x.updateMatrix();
        x.matrixAutoUpdate = false;
      }
      scene.add(group);
      waiting.push({ group, fig, phase });
    }
    await slice();
  } catch (err) {
    release();
    throw err;
  }
  const actor = (who: string) => actors.get(who) as Actor;
  const target = new Mesh(ringGeo, targetMat);
  target.visible = false;
  target.position.y = 0.02;
  scene.add(target);

  let state: RoomState | null = null;
  let still = o.still;
  let focus: string | null = null;
  let roomForBubble = false;
  /** A lift ride / time jump: the lights dim and come back over `ms` (PlaceArt.timing fade). */
  let fade: { t0: number; ms: number } | null = null;
  /** The area the sun (and its shadow box) is centred on. */
  let sunArea: unknown = null;
  /**
   * V26-99 P0-1: something changed that the next frame must draw (a pose, a prop, a placement, the size); the shadow map
   * is redrawn with it.
   */
  let dirty = true;

  const showPose = (a: Actor) => {
    dirty = true;
    const walking = !!a.walk;
    a.idle.root.visible = !walking && (a.pose !== 'sit' || !a.sit);
    if (a.run) a.run.root.visible = walking;
    if (a.sit) a.sit.root.visible = !walking && a.pose === 'sit';
    // a hidden pose figure is not kept up to date (it catches up the frame it shows again)
    for (const f of [a.idle, a.run, a.sit]) if (f) f.root.matrixWorldAutoUpdate = f.root.visible;
  };
  const place = (a: Actor, s: RoomSpot, pose: Actor['pose']) => {
    a.walk = null;
    a.group.position.set(s.x, 0, s.z);
    a.heading = s.heading;
    a.group.rotation.y = s.heading;
    a.pose = pose;
    showPose(a);
  };
  const applyProps = (s: RoomState) => {
    dirty = true;
    for (const [k, g] of Object.entries(shown)) g.visible = s.props.includes(k);
    for (const a of actors.values())
      for (const [k, g] of Object.entries(a.held ?? {})) g.visible = s.props.includes(k);
  };

  const pair = (who: string) => who === 'you' || who === art.companion;

  /**
   * Round 2: the walkable floor of the place is computed once (every walk rebuilt it, 60 ms of a tap on a slow phone);
   * a walk stamps the other characters on a copy — the same cells `buildGrid(R, others)` leaves out.
   */
  let floorGrid: RoomGrid | null = null;
  const gridWith = (others: readonly RoomDisc[]): RoomGrid => {
    floorGrid ??= buildGrid(R);
    const g: RoomGrid = { ...floorGrid, ok: floorGrid.ok.slice() };
    const { inner, nx, nz } = g;
    for (const d of others) {
      const reach = d.r + GRID_RADIUS;
      const i0 = Math.max(0, Math.floor((d.x - reach - inner.x0) / GRID_CELL - 0.5));
      const i1 = Math.min(nx - 1, Math.ceil((d.x + reach - inner.x0) / GRID_CELL - 0.5));
      const j0 = Math.max(0, Math.floor((d.z - reach - inner.z0) / GRID_CELL - 0.5));
      const j1 = Math.min(nz - 1, Math.ceil((d.z + reach - inner.z0) / GRID_CELL - 0.5));
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const x = inner.x0 + (i + 0.5) * GRID_CELL;
          const z = inner.z0 + (j + 0.5) * GRID_CELL;
          if (Math.hypot(x - d.x, z - d.z) < reach) g.ok[j * nx + i] = 0;
        }
    }
    return g;
  };

  /** A walk along the free floor; the other standing characters are obstacles (AC-16.4). */
  const walkTo = (a: Actor, to: RoomPoint, done: () => void, delay = 0) => {
    const others = [...actors.values()]
      .filter((x) => x !== a && x.pose !== 'sit' && !x.walk && !art.fixed.includes(x.who))
      // the HV and the companion never block each other
      .filter((x) => !(pair(a.who) && pair(x.who)))
      .map((x) => ({ x: x.group.position.x, z: x.group.position.z, r: 0.22 }));
    const grid = gridWith(others);
    const from = nearestRoomPoint(grid, { x: a.group.position.x, z: a.group.position.z });
    const end = nearestRoomPoint(grid, to);
    if (a.pose === 'sit') a.pose = 'stand';
    if (still) {
      a.group.position.set(end.x, 0, end.z);
      a.walk = null;
      showPose(a);
      window.setTimeout(done, 0);
      return;
    }
    const p = roomPath(grid, from, end);
    a.walk = { path: p.points, t0: performance.now() / 1000 + delay, length: p.length, done };
    showPose(a);
  };

  /** The HV or the companion sits at the seat of meet `meet`. */
  const seat = (who: string, meet: string) => {
    const sp = art.seats[meet];
    const at = who === 'you' ? sp?.you : sp?.friend;
    if (at) place(actor(who), at, 'sit');
  };
  /** The meet point whose seat the HV sits on now (null when standing). */
  const seatedAt = (): string | null => {
    const you = actor('you');
    if (you.pose !== 'sit') return null;
    for (const [m, sp] of Object.entries(art.seats))
      if (Math.hypot(sp.you.x - you.group.position.x, sp.you.z - you.group.position.z) < 0.3)
        return m;
    return null;
  };
  const faceTowards = (a: Actor, p: RoomPoint) => {
    a.heading = Math.atan2(p.x - a.group.position.x, p.z - a.group.position.z);
    if (still) {
      a.group.rotation.y = a.heading;
      dirty = true;
    }
  };

  /* ---------- camera ---------- */
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  let width = 1;
  let height = 1;
  const look = new Vector3(0, 0, 0);
  let scale = 40;
  let first = true;
  const SIN_E = Math.sin(ELEVATION);
  const COS_E = Math.cos(ELEVATION);
  /** The HV's floor point (reused every frame, V26-99 P0-7). */
  const youAt = { x: 0, z: 0 };
  const want = { x: 0, z: 0, s: 40 };
  /** Where the camera wants to be now (written into `want`, no allocation per frame). */
  const desired = (): typeof want => {
    const sinE = SIN_E;
    const cosE = COS_E;
    const you = actor('you').group.position;
    const sp = focus ? actor(focus).group.position : null;
    const minX = sp ? Math.min(you.x, sp.x) : you.x;
    const maxX = sp ? Math.max(you.x, sp.x) : you.x;
    const feet = (sp ? Math.max(you.z, sp.z) : you.z) * sinE;
    const heads = (sp ? Math.min(you.z, sp.z) : you.z) * sinE - HEAD * cosE;
    // owner 2026-11-27: the stage fills the window and shows the whole room (the sidewalk and streets around it fill the rest);
    // phones keep the chibis readable and follow the HV and the speaker. Screen y below the centre = (dz·sin − dy·cos)·s.
    // the area the HV is in (the hotel: lobby or room 816 — one at a time)
    youAt.x = you.x;
    youAt.z = you.z;
    const A = areaOf(R, youAt).box;
    const x0 = A.x0 - 0.35;
    const x1 = A.x1 + 0.35;
    const top = A.z0 * sinE - art.wallH * cosE - 0.25; // just above the back wall
    const bottom = A.z1 * sinE + 0.6; // the low front wall and a strip of the sidewalk
    const fit = Math.min(width / (x1 - x0), height / (bottom - top));
    const sc = width < 600 ? Math.max(fit, 40) : fit;
    const axis = (want: number, lo: number, hi: number, half: number) =>
      hi - lo <= half * 2 ? (lo + hi) / 2 : Math.min(Math.max(want, lo + half), hi - half);
    const y = (feet + heads) / 2 - (roomForBubble ? 0.6 : 0); // a little lower while a bubble needs room (AC-17.3)
    want.x = axis((minX + maxX) / 2, x0, x1, width / sc / 2);
    want.z = axis(y, top, bottom, height / sc / 2) / sinE;
    want.s = sc;
    return want;
  };
  const camDir = new Vector3(0, SIN_E, COS_E);
  const placeCamera = () => {
    camera.position.copy(look).addScaledVector(camDir, 40);
    camera.up.set(0, 1, 0);
    camera.lookAt(look);
    camera.left = -width / 2 / scale;
    camera.right = width / 2 / scale;
    camera.top = height / 2 / scale;
    camera.bottom = -height / 2 / scale;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  let running = false;
  let sized = false;
  /** The pixel ratio this size allows: at most ~2.4 M drawn pixels, at most 2× (owner 2026-11-27: no lag). */
  const sizeRatio = () =>
    Math.min(window.devicePixelRatio || 1, cappedRatio(host.clientWidth, host.clientHeight));
  /**
   * V26-99 P2-6: adaptive quality instead of the old "still" mode — a slow device keeps walking and idle motion and only
   * loses render resolution, then shadow detail, then the idle motion's frame rate; it steps back up when smooth.
   */
  let decorMs = DECOR_MS_AT(30);
  let lowest = false;
  const levels = qualityLevels(sizeRatio());
  const quality = createAdaptiveQuality({
    levels,
    onChange: (level, index) => {
      decorMs = DECOR_MS_AT(level.decorFps);
      const size = Math.round(SHADOW_MAP * level.shadowScale);
      if (sun.shadow.mapSize.x !== size) {
        sun.shadow.mapSize.set(size, size);
        sun.shadow.map?.dispose();
        sun.shadow.map = null;
      }
      resize();
      if (index === levels.length - 1 && !lowest) {
        lowest = true;
        o.onLowFps();
      }
    },
  });
  const resize = () => {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setPixelRatio(Math.min(sizeRatio(), quality.level.pixelRatio));
    renderer.shadowMap.needsUpdate = true;
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    if (!sized) first = true; // later sizes (the bottom panel growing / shrinking) glide, never jump
    sized = true;
    dirty = true;
    // a resized canvas is blank until drawn: draw it now, before the browser paints (no white flash)
    if (running) {
      placeCamera();
      for (const a of actors.values()) syncActor(a);
      renderer.render(scene, camera);
      o.onFrame(anchors(), scale);
    }
  };
  resize();
  // P2-1: the shaders are compiled before the first frame — in parallel where the browser can
  // (KHR_parallel_shader_compile) — so opening the place no longer stalls on them; the canvas shows once it can draw
  placeCamera();
  try {
    // round 2: the programs are created object by object (one call for the whole place was a task of ~0,3 s on a slow
    // phone), then the parallel compile is awaited once
    for (const child of [...scene.children]) {
      await slice();
      renderer.compile(child, camera, scene);
    }
    await slice();
    await renderer.compileAsync(scene, camera);
    await slice();
  } catch {
    // compiled by the first frame instead
  }
  // the first frame's work in slices before the canvas shows (one first frame was a task of 0,5 s on a slow phone): the
  // place's textures and buffers, then the people one by one — every pose figure shown once, so that a first walk or sit
  // uploads nothing either —, then the shadow pass with its own programs
  const people = [
    ...[...actors.values()].map((a) => ({
      group: a.group,
      poses: [a.idle, a.run, a.sit],
      held: Object.values(a.held ?? {}),
    })),
    ...waiting.map((w) => ({ group: w.group, poses: [w.fig], held: [] as Group[] })),
  ];
  try {
    for (const p of people) p.group.visible = false;
    // the place's textures one per slice, then its buffers
    for (const t of textures.all) {
      await slice();
      renderer.initTexture(t);
    }
    await slice();
    renderer.render(scene, camera);
    // round 2: one pose figure per step, drawn without the place (already drawn above) — only its buffers are new
    for (const m of statics) m.visible = false;
    for (const p of people) {
      p.group.visible = true;
      const was = p.poses.map((f) => f?.root.visible ?? false);
      for (const f of p.poses) if (f) f.root.visible = false;
      for (const f of p.poses) {
        if (!f) continue;
        await slice();
        f.root.visible = true;
        renderer.render(scene, camera);
        f.root.visible = false;
      }
      // what the character holds later (a tray, a dish, a card): uploaded now, not the frame it first shows
      for (const g of p.held) {
        if (g.visible) continue;
        await slice();
        g.visible = true;
        renderer.render(scene, camera);
        g.visible = false;
      }
      p.poses.forEach((f, i) => {
        if (f) f.root.visible = was[i] ?? false;
      });
    }
    // the place's props shown later in the story (dishes, a bill…), one per step, drawn alone
    for (const p of people) p.group.visible = false;
    for (const g of Object.values(shown)) {
      if (g.visible) continue;
      await slice();
      g.visible = true;
      renderer.render(scene, camera);
      g.visible = false;
    }
    for (const p of people) p.group.visible = true;
    for (const m of statics) m.visible = true;
    // the walkable floor of the place, before the first walk needs it
    await slice();
    gridWith([]);
    await slice();
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    await slice();
  } catch (err) {
    release();
    throw err;
  }
  host.appendChild(renderer.domElement);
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
  // the anchors are one object updated in place (the page keeps the latest one)
  const out: Anchors = {};
  const slot = (id: string): Anchor => {
    let s = out[id];
    if (!s) {
      s = { x: 0, y: 0, head: 0, on: false };
      out[id] = s;
    }
    return s;
  };
  const meetIds = Object.keys(R.meets).map((id) => [id, `meet:${id}`] as const);
  const anchors = (): Anchors => {
    for (const a of actors.values()) {
      const p = a.group.position;
      const s = slot(a.who);
      s.head = project(p.x, HEAD, p.z).y;
      const f = project(p.x, 0, p.z);
      s.x = f.x;
      s.y = f.y;
      s.on = s.x >= 0 && s.x <= width && s.head >= 0 && s.y <= height;
    }
    for (const [id, key] of meetIds) {
      const m = R.meets[id];
      if (!m) continue;
      const s = slot(key);
      const f = project(m.x, 0, m.z);
      s.x = f.x;
      s.y = f.y;
      s.head = f.y;
      s.on = s.x >= 0 && s.x <= width && s.y >= 0 && s.y <= height;
    }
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
    // a character under the pointer: the front-most one whose figure covers the point
    const a = anchors();
    let hit: string | null = null;
    let hitY = -Infinity;
    for (const who of R.characters) {
      const an = a[who];
      if (!an) continue;
      const half = Math.max(22, 0.42 * scale);
      if (Math.abs(px - an.x) <= half && py >= an.head - 6 && py <= an.y + 8 && an.y > hitY) {
        hit = who;
        hitY = an.y;
      }
    }
    if (hit) {
      o.onTapCharacter(hit);
      return;
    }
    ray.setFromCamera(new Vector2((px / width) * 2 - 1, -(py / height) * 2 + 1), camera);
    const point = new Vector3();
    if (!ray.ray.intersectPlane(floor, point)) return;
    if (
      point.x < R.inner.x0 ||
      point.x > R.inner.x1 ||
      point.z < R.inner.z0 ||
      point.z > R.inner.z1
    )
      return;
    o.onTapFloor({ x: point.x, z: point.z });
  };
  renderer.domElement.addEventListener('pointerdown', onDown);
  renderer.domElement.addEventListener('pointerup', onUp);

  /* ---------- frame loop ---------- */
  // V26-99 P0-1: drawn on demand — every frame while something moves (a walk, a turn, the camera gliding, a fade), the
  // idle breathing / the chef's pan at about 30 fps, nothing at all while the room is still
  let raf = 0;
  /** The previous rAF callback (P2-6: the adaptive quality is fed the real gap between frames). */
  let rafAt = -1;
  let decorAt = -Infinity;
  let shadowAt = -Infinity;
  const qa = qaHooksEnabled();
  let qaAt = 0;
  let qaDue = false;
  /** Under this a turn / the camera glide is finished (invisible). */
  const EPS = 1e-4;
  const housekeeping = (nowMs: number) => {
    // QA hook (P0-3): the rounded anchors, at most every 250 ms, only under automation / ?qa=1
    if (qa && qaDue && nowMs - qaAt > 250) {
      qaAt = nowMs;
      qaDue = false;
      const round: Record<string, { x: number; y: number; head: number }> = {};
      for (const [k, val] of Object.entries(out))
        if (val)
          round[k] = { x: Math.round(val.x), y: Math.round(val.y), head: Math.round(val.head) };
      host.setAttribute('data-anchors', JSON.stringify(round));
    }
    // V26-99 P2-6 (replaces AC-21.5's "still"): every gap between two frames — drawn or skipped — tells how busy the
    // device is; a long gap (hidden tab) is ignored by the quality itself
    if (rafAt >= 0) quality.frame(nowMs - rafAt);
    rafAt = nowMs;
  };
  const frame = () => {
    raf = requestAnimationFrame(frame);
    const nowMs = performance.now();
    const t = nowMs / 1000;
    /** Something moves in this frame: draw it (and the shadows) now. */
    let moving = false;
    for (const a of actors.values()) {
      if (a.walk) {
        moving = true;
        const w = a.walk;
        const elapsed = t - w.t0;
        if (elapsed >= 0) {
          let left = elapsed * R.speed;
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
            showPose(a);
            w.done();
          } else a.run?.tick(t * 1.5 + a.phase);
        }
      }
      // turn smoothly towards the heading
      let d = a.heading - a.group.rotation.y;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(d) > EPS) {
        a.group.rotation.y += still ? d : d * 0.2;
        moving = true;
      } else if (d !== 0) a.group.rotation.y += d;
    }
    const wanted = desired();
    if (first || still) {
      if (look.x !== wanted.x || look.z !== wanted.z || scale !== wanted.s) moving = true;
      look.set(wanted.x, 0, wanted.z);
      scale = wanted.s;
      first = false;
    } else {
      const dx = wanted.x - look.x;
      const dz = wanted.z - look.z;
      const ds = wanted.s - scale;
      if (Math.abs(dx) > EPS || Math.abs(dz) > EPS || Math.abs(ds) > EPS * 10) {
        look.x += dx * 0.1;
        look.z += dz * 0.1;
        scale += ds * 0.1;
        moving = true;
      } else if (dx !== 0 || dz !== 0 || ds !== 0) {
        look.x = wanted.x;
        look.z = wanted.z;
        scale = wanted.s;
        moving = true;
      }
    }
    youAt.x = actor('you').group.position.x;
    youAt.z = actor('you').group.position.z;
    const area = areaOf(R, youAt).box;
    if (area !== sunArea) {
      sunArea = area;
      const cx = (area.x0 + area.x1) / 2;
      const cz = (area.z0 + area.z1) / 2;
      sun.position.set(cx + 5, 14, cz + 9);
      sun.target.position.set(cx, 0, cz);
      sun.target.updateMatrixWorld();
      dirty = true;
    }
    if (fade) {
      const k = Math.min(1, (nowMs - fade.t0) / fade.ms);
      const dim = 1 - 0.85 * Math.sin(Math.PI * k);
      hemi.intensity = 1.6 * dim;
      sun.intensity = 1.5 * dim;
      if (k >= 1) fade = null;
      moving = true;
    }
    const decor = !still && nowMs - decorAt >= decorMs;
    if (!moving && !dirty && !decor) {
      housekeeping(nowMs);
      return;
    }
    decorAt = nowMs;
    const changed = moving || dirty;
    dirty = false;
    // idle breathing (standing / sitting / cooking) and the chef's pan
    for (const a of actors.values()) {
      if (!a.walk) {
        const fig = a.pose === 'sit' && a.sit ? a.sit : a.idle;
        fig.tick(still ? 0 : t + a.phase);
      }
      if (a.pan) a.pan.position.y = still ? 0 : Math.max(0, Math.sin(t * 7)) * 0.08;
    }
    for (const w of waiting) w.fig.tick(still ? 0 : t + w.phase);
    // P0-5: the shadows follow every walk / turn / change, and the idle sway at about 15 fps
    if (changed || nowMs - shadowAt >= DECOR_SHADOW_MS) {
      renderer.shadowMap.needsUpdate = true;
      shadowAt = nowMs;
    }
    placeCamera();
    for (const a of actors.values()) syncActor(a);
    renderer.render(scene, camera);
    // the anchors move only with the characters' places and the camera
    if (changed) {
      o.onFrame(anchors(), scale);
      qaDue = true;
    }
    housekeeping(nowMs);
  };
  running = true;
  raf = requestAnimationFrame(frame);
  // V26-99 P3-1: the frame loop keeps the walks going while the context is away (three draws nothing then); once it is
  // back three uploads the room again and the next frame draws everything where it is now
  const unguard = guardContext(renderer, {
    restored: () => {
      dirty = true;
      renderer.shadowMap.needsUpdate = true;
    },
    failed: () => o.onError(),
  });

  const walkers = (who: string) => actor(who);
  const companion = art.companion ? actor(art.companion) : null;

  return {
    setState(s) {
      state = s;
      for (const who of R.characters) {
        const p = s.at[who];
        if (p) place(actor(who), p, p.pose);
      }
      applyProps(s);
      target.visible = false;
      first = true;
    },

    walkYou(to, meet, onArrive) {
      const you = walkers('you');
      const sat = seatedAt();
      if (sat) {
        // stand up beside the seat first
        const stand = R.meets[sat];
        if (stand) place(you, stand, 'stand');
        const near = art.friendNear[sat];
        if (companion && companion.pose === 'sit' && near) place(companion, near, 'stand');
      }
      const m = meet ? R.meets[meet] : undefined;
      const dest = m ?? to;
      target.visible = !meet;
      target.position.set(dest.x, 0.02, dest.z);
      walkTo(you, dest, () => {
        target.visible = false;
        if (meet && art.seats[meet]) seat('you', meet);
        else if (m)
          faceTowards(you, { x: dest.x + Math.sin(m.heading), z: dest.z + Math.cos(m.heading) });
        onArrive();
      });
      if (!companion) return;
      // the companion follows: beside the meet point, or a step behind a floor target (AC-15.4)
      const dx = you.group.position.x - dest.x;
      const dz = you.group.position.z - dest.z;
      const len = Math.hypot(dx, dz) || 1;
      const near = (meet ? art.friendNear[meet] : undefined) ?? {
        x: dest.x + (dx / len) * 0.9,
        z: dest.z + (dz / len) * 0.9,
      };
      walkTo(
        companion,
        near,
        () => {
          if (meet && art.seats[meet]?.friend && art.companion) seat(art.companion, meet);
          else faceTowards(companion, dest);
        },
        FOLLOW_DELAY,
      );
    },

    stopYou() {
      const you = walkers('you');
      if (!you.walk) return;
      you.walk = null;
      showPose(you);
      target.visible = false;
      if (!companion?.walk) return;
      // the companion stops a step from the HV instead of at the old target (AC-15.4)
      const at = { x: you.group.position.x, z: you.group.position.z };
      const dx = companion.group.position.x - at.x;
      const dz = companion.group.position.z - at.z;
      const len = Math.hypot(dx, dz) || 1;
      walkTo(
        companion,
        len <= 0.9
          ? { x: companion.group.position.x, z: companion.group.position.z }
          : { x: at.x + (dx / len) * 0.9, z: at.z + (dz / len) * 0.9 },
        () => faceTowards(companion, at),
      );
    },

    isAt(meet) {
      const you = walkers('you');
      if (art.seats[meet]) return seatedAt() === meet;
      const m = R.meets[meet];
      if (!m) return false;
      return !you.walk && Math.hypot(you.group.position.x - m.x, you.group.position.z - m.z) < 0.3;
    },

    faceTo(who) {
      faceTowards(walkers('you'), actor(who).group.position);
    },

    runMove(move, onDone) {
      const before = state;
      const after = before ? R.applyMove(before, move) : null;
      // only the characters this move places somewhere else are put there: the others stay where they walked to
      // (a move that only swaps props never sends the HV back to an old place)
      const moved = (who: string): boolean =>
        !!before && !!after && JSON.stringify(before.at[who]) !== JSON.stringify(after.at[who]);
      const finish = () => {
        if (after) {
          state = after;
          applyProps(after);
          for (const who of art.movers) {
            const a = actor(who);
            const p = after.at[who];
            if (a && p && !a.walk && moved(who)) {
              const far = Math.hypot(a.group.position.x - p.x, a.group.position.z - p.z) > 0.5;
              if (p.pose === 'sit' || far) place(a, p, p.pose);
              else a.heading = p.heading;
            }
          }
        }
        onDone();
      };
      const walks = R.moveWalks(move);
      const tm = art.timing(move, null);
      const wait = tm.wait;
      if (wait !== undefined) {
        if (tm.fade && !still) {
          fade = { t0: performance.now(), ms: wait };
          // while the place is darkest: the HV changes area (lift ride), the props swap, the camera jumps
          window.setTimeout(() => {
            if (!after) return;
            applyProps(after);
            for (const who of art.movers) {
              const a = actor(who);
              const p = after.at[who];
              if (
                a &&
                p &&
                moved(who) &&
                Math.hypot(a.group.position.x - p.x, a.group.position.z - p.z) > 0.5
              )
                place(a, p, p.pose);
            }
            first = true;
          }, wait / 2);
        }
        window.setTimeout(finish, still ? 0 : wait);
        return;
      }
      if (!walks.length) {
        window.setTimeout(finish, still ? 0 : 450);
        return;
      }
      let left = walks.length;
      for (const w of walks) {
        const a = actor(w.who);
        const delay = art.timing(move, w.who).delay ?? 0;
        walkTo(
          a,
          w.to,
          () => {
            a.heading = w.to.heading;
            left--;
            if (left === 0) finish();
          },
          delay,
        );
      }
    },

    setFocus(who, bubble) {
      focus = who;
      roomForBubble = bubble;
    },

    setStill(s) {
      still = s || still;
      dirty = true;
    },

    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
      unguard();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      release();
    },
  };
}
