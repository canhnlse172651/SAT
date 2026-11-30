/**
 * 024 S32 — the 3D temple (lazy `three` chunk; REQ-4 – REQ-6, REQ-11, AC-15.4, AC-15.5): the courtyard and the main hall
 * (`temple-art.ts`), the HV's own chibi (ring underneath), the chibis of the other HVs in the same area (walking, kneeling,
 * bowing), walking on the free floor (`@sat/shared` temple plan + 022's room grid), an automatic camera (the whole area
 * from 1024 px, following the HV below at ≥ 40 px per metre), taps on the floor / a cushion / the hall's door and a fade
 * between the areas. Under reduced motion or a slow device everything stands still: walks jump, no fade, no bow motion.
 */
import {
  COURT_HALL,
  CUSHIONS,
  type DrawableFigure,
  FIGURE_SCALE,
  HALL_X,
  type RoomGrid,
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
  DirectionalLight,
  Group,
  HemisphereLight,
  type Material,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PCFSoftShadowMap,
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
  type ChibiPose,
  buildFigure,
  disposeTree,
  readChibiPalette,
  toonRamp,
} from '../chibi/figure';
import {
  Builder,
  disposeTemplates,
  makeTextures,
  materialFor,
  readPalette,
} from '../village/city-art';
import {
  COURT_BACK_H,
  HALL_WALL_H,
  buildCourt,
  buildHall,
  disposeTempleShapes,
  templeMotion,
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
  onError: () => void;
  onLowFps: () => void;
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

const ELEVATION = (54 * Math.PI) / 180;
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
  heading: number;
  walk: Walk | null;
  seat: number | null;
  bow: { t0: number; times: number; done: (() => void) | null } | null;
  phase: number;
  /** Other HVs: the walk the stream reported (to redo it only when it changes). */
  key?: string;
  area: TempleArea;
}

export function mountTemple(host: HTMLElement, o: TempleSceneOptions): TempleSceneHandle {
  const renderer = new WebGLRenderer({ antialias: true, alpha: false });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.className = 'temple-canvas';
  host.appendChild(renderer.domElement);
  const lost = (e: Event) => {
    e.preventDefault();
    o.onError();
  };
  renderer.domElement.addEventListener('webglcontextlost', lost);
  const veil = document.createElement('div');
  veil.className = 'temple-veil';
  veil.setAttribute('aria-hidden', 'true');
  host.appendChild(veil);

  const P = readPalette(host);
  renderer.setClearColor(P.pine);
  const textures = makeTextures(Math.min(8, renderer.capabilities.getMaxAnisotropy()));
  const scene = new Scene();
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
  const art = new Builder();
  buildCourt(art);
  buildHall(art);
  for (const m of art.meshes(material)) {
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
  }
  const font = getComputedStyle(host).getPropertyValue('--font-han').trim() || 'serif';
  const signs = templeSigns(font);
  for (const m of signs.meshes) scene.add(m);
  const motion = templeMotion(material);
  scene.add(motion.group);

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
    for (const pose of ['stand', 'run', 'kneel', 'pray'] as const) {
      const f = buildFigure(chibi, ramp, fig, {
        pose: pose as ChibiPose,
        lowDetail: low || pose === 'run',
        phase,
      });
      f.root.visible = pose === 'stand';
      body.add(f.root);
      figs[pose] = f;
    }
    scene.add(group);
    return {
      id,
      group,
      lean,
      figs,
      heading: Math.PI,
      walk: null,
      seat: null,
      bow: null,
      phase,
      area: 'court',
    };
  };

  const you = makeActor('you', o.figure, false, 0);
  you.group.add(new Mesh(ringGeo, ringMat));
  const target = new Mesh(ringGeo, targetMat);
  target.visible = false;
  target.position.y = 0.02;
  scene.add(target);
  const others = new Map<string, Actor>();

  let still = o.still;
  const grid: RoomGrid = templeGrid();
  const place = (a: Actor, s: RoomPoint, heading: number) => {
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
    const p = pose(a);
    for (const [k, f] of Object.entries(a.figs)) if (f) f.root.visible = k === p;
  };
  show(you);

  const pathOf = (from: RoomPoint, to: RoomPoint): RoomPoint[] => {
    const a = nearestRoomPoint(grid, from);
    const b = nearestRoomPoint(grid, to);
    return roomPath(grid, a, b).points;
  };

  /* ---------- camera ---------- */
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  let width = 1;
  let height = 1;
  const look = new Vector3();
  let scale = 40;
  let first = true;
  const desired = () => {
    const sinE = Math.sin(ELEVATION);
    const cosE = Math.cos(ELEVATION);
    const p = you.group.position;
    const box = you.area === 'hall' ? TEMPLE_HALL : TEMPLE_COURT;
    const wallH = you.area === 'hall' ? HALL_WALL_H : COURT_BACK_H;
    const x0 = box.x0 - 0.3;
    const x1 = box.x1 + 0.3;
    const top = box.z0 * sinE - wallH * cosE - 0.2;
    const bottom = box.z1 * sinE + 0.5;
    const fit = Math.min(width / (x1 - x0), height / (bottom - top));
    // AC-4.6: the whole area from 1024 px; narrower ≥ 40 px per metre, following the HV
    const s = width < 1024 ? Math.max(fit, 40) : fit;
    const axis = (want: number, lo: number, hi: number, half: number) =>
      hi - lo <= half * 2 ? (lo + hi) / 2 : Math.min(Math.max(want, lo + half), hi - half);
    const y = p.z * sinE - (HEAD * cosE) / 2;
    return {
      x: axis(p.x, x0, x1, width / s / 2),
      z: axis(y, top, bottom, height / s / 2) / sinE,
      s,
    };
  };
  const placeCamera = () => {
    const dir = new Vector3(0, Math.sin(ELEVATION), Math.cos(ELEVATION));
    camera.position.copy(look).addScaledVector(dir, 50);
    camera.lookAt(look);
    camera.left = -width / 2 / scale;
    camera.right = width / 2 / scale;
    camera.top = height / 2 / scale;
    camera.bottom = -height / 2 / scale;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  const resize = () => {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    const dpr = window.devicePixelRatio || 1;
    renderer.setPixelRatio(Math.min(dpr, 2, Math.max(1, Math.sqrt(2_400_000 / (width * height)))));
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    first = true;
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  /* ---------- anchors ---------- */
  const v = new Vector3();
  const project = (x: number, y: number, z: number) => {
    v.set(x, y, z).project(camera);
    return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height };
  };
  const anchors = (): Anchors => {
    const out: Anchors = {};
    const list: Actor[] = [you, ...others.values()];
    for (const a of list) {
      if (a !== you && a.area !== you.area) continue;
      const p = a.group.position;
      const f = project(p.x, 0, p.z);
      const h = project(p.x, a.seat !== null ? HEAD * 0.82 : HEAD, p.z);
      out[a.id] = {
        x: f.x,
        y: f.y,
        head: h.y,
        on: f.x >= 0 && f.x <= width && h.y >= 0 && f.y <= height,
      };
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
    ray.setFromCamera(new Vector2((px / width) * 2 - 1, -(py / height) * 2 + 1), camera);
    const pt = new Vector3();
    if (!ray.ray.intersectPlane(floor, pt)) return;
    const p = { x: pt.x, z: pt.z };
    if (you.area === 'court') {
      // the hall's door or its steps (AC-4.3)
      if (Math.abs(p.x) < 2.4 && p.z < COURT_HALL.z1 + 0.7 && p.z > COURT_HALL.z1 - 2.2) {
        o.onTap({ kind: 'hallDoor' });
        return;
      }
    } else {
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

  let raf = 0;
  let frames = 0;
  let fpsAt = performance.now();
  let slow = 0;
  let anchorsAt = 0;
  const frame = () => {
    raf = requestAnimationFrame(frame);
    const nowMs = performance.now();
    const t = nowMs / 1000;
    for (const a of [you, ...others.values()]) {
      walkStep(a, t);
      bowStep(a, t);
      let d = a.heading - a.group.rotation.y;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      a.group.rotation.y += still ? d : d * 0.2;
      a.group.visible = a === you || a.area === you.area;
      const f = a.figs[pose(a)];
      if (f) f.tick(still ? 0 : t * (a.walk ? 1.5 : 1) + a.phase);
    }
    motion.group.visible = true;
    motion.tick(still ? 0 : t);
    const want = desired();
    if (first || still) {
      look.set(want.x, 0, want.z);
      scale = want.s;
      first = false;
    } else {
      look.x += (want.x - look.x) * 0.12;
      look.z += (want.z - look.z) * 0.12;
      scale += (want.s - scale) * 0.12;
    }
    const box = you.area === 'hall' ? TEMPLE_HALL : TEMPLE_COURT;
    const cx = (box.x0 + box.x1) / 2;
    sun.position.set(cx + 6, 16, 10);
    sun.target.position.set(cx, 0, 0);
    sun.target.updateMatrixWorld();
    placeCamera();
    renderer.render(scene, camera);
    const an = anchors();
    o.onFrame(an);
    if (nowMs - anchorsAt > 250) {
      anchorsAt = nowMs;
      host.setAttribute('data-area', you.area);
      const p = you.group.position;
      host.setAttribute('data-you', `${p.x.toFixed(2)},${p.z.toFixed(2)},${pose(you)}`);
    }
    // AC-15.5: under 20 fps for 5 s in a row → still for the rest of the visit
    frames++;
    if (nowMs - fpsAt >= 1000) {
      const fps = (frames * 1000) / (nowMs - fpsAt);
      frames = 0;
      fpsAt = nowMs;
      const forced = (window as { __templeFps?: number }).__templeFps;
      slow = (forced ?? fps) < 20 ? slow + 1 : 0;
      if (slow >= 5 && !still) {
        still = true;
        o.onLowFps();
      }
    }
  };
  raf = requestAnimationFrame(frame);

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
      const arrive = () => {
        target.visible = false;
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
          disposeTree(a.group);
          scene.remove(a.group);
          others.delete(id);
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
      if (still) {
        veil.style.transition = 'none';
        veil.style.opacity = '0';
      }
    },

    dispose() {
      cancelAnimationFrame(raf);
      observer.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      for (const a of [you, ...others.values()]) disposeTree(a.group);
      scene.traverse((obj) => {
        if (obj instanceof Mesh) obj.geometry.dispose();
      });
      motion.dispose();
      signs.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      targetMat.dispose();
      ramp.dispose();
      for (const m of materials.values()) m.dispose();
      for (const tx of textures.all) tx.dispose();
      disposeTemplates();
      disposeTempleShapes();
      renderer.dispose();
      renderer.domElement.remove();
      veil.remove();
    },
  };
}
