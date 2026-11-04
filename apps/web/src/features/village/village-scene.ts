/**
 * The S26 village map (019 REQ-4, REQ-5, REQ-11): a chibi, low-poly, pastel village seen from above at an angle — grass
 * ground with raised grass tiles on brown soil, cream winding paths, a blue river with stone banks and bridges, pine /
 * round / autumn trees, small red-roof huts, pastel mountains far away — and the six buildings of §7 at fixed places, all
 * built from primitives (no model files, NFR-1). Orthographic camera: the HV pans (target clamped to the village; the
 * ground reaches far beyond, so no map edge ever shows — AC-5.1) and zooms between "every building in view" and 3 × that
 * (AC-5.2, AC-4.3). Phones in portrait turn the camera a quarter so the long side of the village runs down the screen; the
 * buildings keep their places (AC-4.2). After each change of view the page gets the screen anchor of every building for
 * its DOM name labels (the equivalent list, AC-11.1). Still on request (reduced motion, AC-11.5) and after 5 s under
 * 20 fps (AC-11.6); a lost WebGL context reports an error so the page switches to 2D (AC-11.3). Loaded lazily.
 */
import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DodecahedronGeometry,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  InstancedMesh,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  OrthographicCamera,
  Plane,
  Raycaster,
  RingGeometry,
  Scene,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { createFrameWatchdog } from '../game/frame-watchdog';
import type { ItemId, VillageItem } from './village-items';

export interface Anchor {
  x: number;
  y: number;
}

export interface VillageViewState {
  /** 1 = every building in view (smallest), up to 3 (AC-5.2). */
  zoom: number;
  minZoom: number;
  maxZoom: number;
  target: [number, number];
}

export interface VillageHandle {
  resize(): void;
  /** Zoom by a factor around a point of the host (px), or its centre. */
  zoomBy(factor: number, at?: { x: number; y: number }): void;
  /** Pan by a drag of the HV (px). */
  panBy(dx: number, dy: number): void;
  /** Bring a building fully into view (keyboard focus, AC-11.2). */
  reveal(id: ItemId): void;
  setHighlight(id: ItemId | null): void;
  /** The building under a point of the host (px), if any (AC-5.4). */
  pick(x: number, y: number): ItemId | null;
  setMoving(on: boolean): void;
  view(): VillageViewState;
  fps(): number;
  dispose(): void;
}

export interface VillageOptions {
  items: readonly VillageItem[];
  moving: boolean;
  /** Room taken by the page's bars over the map (px): the fitted village sits between them. */
  insets: { top: number; bottom: number };
  onView: (anchors: Record<ItemId, Anchor>, view: VillageViewState) => void;
  onStall: () => void;
  onError: () => void;
}

const MAX_ZOOM = 3;
const ELEVATION = (52 * Math.PI) / 180;
/** Room around a building kept in view by the fit (world units) and a label's footprint (px). */
const ITEM_RADIUS = 1.4;
const LABEL_W = 170;
const LABEL_H = 64;
const SIDE_PAD = 16;

/** Small seeded random numbers: the same village for everyone (AC-4.2). */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A flat ribbon along a smooth curve through `points` (x, z), lying at height `y`: paths and the river. */
function ribbon(points: [number, number][], width: number, y: number): BufferGeometry {
  const curve = new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, y, z)));
  const steps = points.length * 16;
  const pos: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = curve.getPointAt(t);
    const d = curve.getTangentAt(t);
    const nx = -d.z;
    const nz = d.x;
    const len = Math.hypot(nx, nz) || 1;
    const w = width / 2;
    pos.push(
      p.x + (nx / len) * w,
      y,
      p.z + (nz / len) * w,
      p.x - (nx / len) * w,
      y,
      p.z - (nz / len) * w,
    );
    if (i < steps) {
      const k = i * 2;
      index.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** Sample points along a curve (for keeping trees off paths and the river). */
function sampleCurve(points: [number, number][], n = 80): [number, number][] {
  const curve = new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, 0, z)));
  return curve.getSpacedPoints(n).map((p) => [p.x, p.z]);
}

/* Fixed layout of the village (world units, ground plane x / z): the buildings zig-zag on both banks of a river that
   runs along x, joined by one winding path with two bridges. */
const RIVER: [number, number][] = [
  [-32.5, 0.4],
  [-17.5, -0.3],
  [-11.25, 0.4],
  [-5, -0.3],
  [0.63, 0.3],
  [6.25, -0.3],
  [12.5, 0.3],
  [32.5, -0.2],
];
const PATHS: [number, number][][] = [
  [
    [-10, -2.4],
    [-8.25, -1.6],
    [-6, -1.4],
    [-3.5, -1.8],
    [-1.5, -2.6],
  ],
  [
    [-4.25, -1.6],
    [-4.5, 0.2],
    [-5.75, 2.5],
  ],
  [
    [-5.75, 2.5],
    [-2.5, 1.9],
    [0.25, 2.0],
    [2, 2.7],
  ],
  [
    [0.25, 2.0],
    [2.25, 0.3],
    [3.75, -1.3],
    [5.75, -2.4],
  ],
  [
    [5.75, -2.4],
    [7.75, -1.6],
    [8.25, 0.6],
    [10, 2.5],
  ],
];
const BRIDGES: [number, number, number][] = [
  // x, z, rotation (y)
  [-4.44, -0.15, 0.05],
  [2.31, 0.1, 0.55],
  [8.06, 0.05, -0.15],
];
const HUTS: [number, number, number][] = [
  [-13.25, 4.6, 0.4],
  [-8.5, 5.2, -0.3],
  [-2, 5.4, 0.2],
  [5, 5.0, -0.5],
  [13, 5.4, 0.1],
  [-14.25, -4.6, 0.6],
  [-5.5, -5.6, 0.3],
  [2.5, -5.4, -0.2],
  [13.25, -4.8, 0.5],
];

export function mountVillage(host: HTMLElement, options: VillageOptions): VillageHandle {
  const renderer = new WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);
  const lost = (e: Event) => {
    e.preventDefault();
    options.onError();
  };
  renderer.domElement.addEventListener('webglcontextlost', lost);

  const css = getComputedStyle(host);
  const tok = (name: string, fallback: string) =>
    new Color(css.getPropertyValue(name).trim() || fallback);
  const C = {
    sky: tok('--village-sky', '#c9def0'),
    grass: tok('--village-grass', '#8fcf6e'),
    grass2: tok('--village-grass-2', '#74b85a'),
    soil: tok('--village-soil', '#a8673f'),
    path: tok('--village-path', '#f3e6c4'),
    water: tok('--village-water', '#5fb7e6'),
    water2: tok('--village-water-2', '#8fd0f2'),
    stone: tok('--village-stone', '#a5a29c'),
    pine: tok('--village-pine', '#3f8f5a'),
    leaf: tok('--village-leaf', '#7cc46a'),
    autumn: tok('--village-autumn', '#f0943a'),
    trunk: tok('--village-trunk', '#8a5530'),
    roof: tok('--village-roof', '#d2553f'),
    wall: tok('--village-wall', '#f6ead6'),
    wood: tok('--village-wood', '#b5794a'),
    mountain: tok('--village-mountain', '#e3b8a8'),
    snow: tok('--village-snow', '#fbf3ee'),
    purple: tok('--village-purple', '#9b6ad6'),
    glow: tok('--village-glow', '#ffd84d'),
    navy: tok('--studio-blue', '#0d2a78'),
    cyan: tok('--studio-cyan', '#3fb6ec'),
    lamp: tok('--studio-lamp', '#e8f4ff'),
    board: tok('--studio-ring', '#5b2a86'),
    gold: tok('--medal-1', '#e9b949'),
    awning: tok('--shop-awning', '#d9473f'),
    awning2: tok('--shop-awning-2', '#fff7ec'),
    flag: tok('--brand', '#c0362c'),
    flag2: tok('--primary', '#263d7a'),
  };
  renderer.setClearColor(C.sky);

  const scene = new Scene();
  scene.add(new HemisphereLight(C.snow, C.grass2, 2.0));
  const sun = new DirectionalLight(C.snow, 1.4);
  sun.position.set(-6, 14, 8);
  scene.add(sun);

  const mats = new Map<string, MeshLambertMaterial>();
  const mat = (color: Color): MeshLambertMaterial => {
    const key = color.getHexString();
    let m = mats.get(key);
    if (!m) {
      m = new MeshLambertMaterial({ color, flatShading: true });
      mats.set(key, m);
    }
    return m;
  };
  const box = (w: number, h: number, d: number, color: Color) =>
    new Mesh(new BoxGeometry(w, h, d), mat(color));
  const cyl = (rt: number, rb: number, h: number, seg: number, color: Color) =>
    new Mesh(new CylinderGeometry(rt, rb, h, seg), mat(color));
  const cone = (r: number, h: number, seg: number, color: Color) =>
    new Mesh(new ConeGeometry(r, h, seg), mat(color));
  const at = <T extends Object3D>(o: T, x: number, y: number, z: number): T => {
    o.position.set(x, y, z);
    return o;
  };

  /* ---------- ground, tiles, river, paths ---------- */
  const ground = new Mesh(new CylinderGeometry(70, 70, 0.4, 48), [
    mat(C.soil),
    mat(C.grass),
    mat(C.soil),
  ]);
  ground.position.y = -0.2;
  scene.add(ground);

  /** A raised grass tile with brown soil sides (the "floating island" look), added to `parent`. */
  const tile = (parent: Object3D, x: number, z: number, r: number, h: number) => {
    const t = new Mesh(new CylinderGeometry(r, r * 1.02, h, 10), [
      mat(C.soil),
      mat(C.grass2),
      mat(C.soil),
    ]);
    t.position.set(x, h / 2, z);
    parent.add(t);
    return h;
  };

  const water = new MeshLambertMaterial({ color: C.water.clone(), flatShading: true });
  const river = new Mesh(ribbon(RIVER, 1.5, 0.02), water);
  scene.add(river);
  // stone banks
  const rand = seeded(1904);
  const stones = sampleCurve(RIVER, 140);
  const stoneMesh = new InstancedMesh(
    new DodecahedronGeometry(0.16, 0),
    mat(C.stone),
    stones.length * 2,
  );
  const dummy = new Object3D();
  let si = 0;
  for (let i = 0; i < stones.length; i++) {
    const [x, z] = stones[i] as [number, number];
    const next = stones[Math.min(i + 1, stones.length - 1)] as [number, number];
    const dx = next[0] - x;
    const dz = next[1] - z;
    const len = Math.hypot(dx, dz) || 1;
    for (const side of [-1, 1]) {
      const off = 0.82 + rand() * 0.1;
      dummy.position.set(x + (-dz / len) * off * side, 0.06, z + (dx / len) * off * side);
      dummy.rotation.set(rand() * 3, rand() * 3, rand() * 3);
      const s = 0.7 + rand() * 0.6;
      dummy.scale.set(s, s * 0.7, s);
      dummy.updateMatrix();
      stoneMesh.setMatrixAt(si++, dummy.matrix);
    }
  }
  scene.add(stoneMesh);
  for (const path of PATHS) scene.add(new Mesh(ribbon(path, 0.7, 0.03), mat(C.path)));
  for (const [x, z, ry] of BRIDGES) {
    const bridge = new Group();
    bridge.add(at(box(0.9, 0.08, 2.0, C.wood), 0, 0.12, 0));
    for (const s of [-1, 1]) bridge.add(at(box(0.06, 0.25, 2.0, C.trunk), s * 0.45, 0.24, 0));
    bridge.position.set(x, 0, z);
    bridge.rotation.y = ry;
    scene.add(bridge);
  }

  /* ---------- the six buildings of §7 ---------- */
  const groups = new Map<ItemId, Group>();
  const tops = new Map<ItemId, number>();
  const rings = new Map<ItemId, Mesh>();
  const animated: { obj: Object3D; kind: 'flag' | 'bulb'; phase: number }[] = [];
  const glowMat = new MeshBasicMaterial({ color: C.glow, transparent: true, opacity: 0.9 });

  const lock = (g: Group, y: number, z: number) => {
    g.add(at(box(0.32, 0.26, 0.1, C.gold), 0, y, z));
    const shackle = new Mesh(new TorusGeometry(0.1, 0.03, 6, 12, Math.PI), mat(C.gold));
    g.add(at(shackle, 0, y + 0.13, z));
  };

  const builders: Record<ItemId, (g: Group) => number> = {
    runner: (g) => {
      g.add(at(box(3.0, 0.06, 0.9, C.path), 0, 0.04, 0));
      for (let i = -1; i <= 1; i += 2) g.add(at(box(3.0, 0.07, 0.05, C.snow), 0, 0.05, i * 0.38));
      const arch = new Mesh(new TorusGeometry(0.75, 0.09, 8, 20, Math.PI), mat(C.flag));
      g.add(at(arch, 0.9, 0.05, 0));
      arch.rotation.y = Math.PI / 2;
      const stripe = new Mesh(new TorusGeometry(0.75, 0.095, 8, 20, Math.PI / 3), mat(C.snow));
      stripe.rotation.set(0, Math.PI / 2, Math.PI / 3);
      g.add(at(stripe, 0.9, 0.05, 0));
      for (const [x, z, color] of [
        [-1.3, -0.55, C.flag],
        [-0.3, 0.55, C.flag2],
        [0.9, -0.55, C.gold],
      ] as const) {
        g.add(at(cyl(0.03, 0.03, 1.3, 6, C.trunk), x, 0.65, z));
        const flag = new Group();
        flag.add(at(box(0.42, 0.26, 0.02, color), 0.21, 0, 0));
        g.add(at(flag, x, 1.15, z));
        animated.push({ obj: flag, kind: 'flag', phase: x });
      }
      return 1.5;
    },
    quiz: (g) => {
      g.add(at(box(1.8, 1.0, 1.3, C.navy), 0, 0.5, 0));
      g.add(at(box(1.95, 0.1, 1.45, C.cyan), 0, 1.05, 0));
      g.add(at(box(1.1, 0.42, 0.08, C.gold), 0, 1.35, 0));
      g.add(at(box(0.98, 0.32, 0.1, C.board), 0, 1.35, 0.01));
      g.add(at(box(0.5, 0.6, 0.05, C.lamp), 0, 0.3, 0.66));
      for (let i = 0; i < 5; i++) {
        const bulb = new Mesh(
          new SphereGeometry(0.07, 8, 6),
          new MeshBasicMaterial({ color: C.lamp }),
        );
        g.add(at(bulb, -0.7 + i * 0.35, 0.82, 0.67));
        animated.push({ obj: bulb, kind: 'bulb', phase: i });
      }
      return 1.6;
    },
    store: (g) => {
      g.add(at(box(1.7, 0.6, 0.8, C.wood), 0, 0.3, 0.1));
      g.add(at(box(1.8, 0.06, 0.9, C.trunk), 0, 0.62, 0.1));
      for (const [x, z] of [
        [-0.8, -0.3],
        [0.8, -0.3],
        [-0.8, 0.5],
        [0.8, 0.5],
      ] as const)
        g.add(at(cyl(0.04, 0.04, 1.4, 6, C.trunk), x, 0.7, z));
      for (let i = 0; i < 7; i++) {
        const s = box(0.27, 0.05, 1.1, i % 2 ? C.awning2 : C.awning);
        s.rotation.x = 0.35;
        g.add(at(s, -0.81 + i * 0.27, 1.42, 0.15));
      }
      g.add(at(cyl(0.03, 0.03, 0.6, 6, C.trunk), 1.05, 1.5, 0.5));
      const sign = cyl(0.22, 0.22, 0.05, 16, C.gold);
      sign.rotation.x = Math.PI / 2;
      g.add(at(sign, 1.05, 1.85, 0.5));
      return 1.8;
    },
    soon1: (g) => {
      g.add(at(cyl(0.55, 0.62, 1.6, 10, C.wall), 0, 0.8, 0));
      g.add(at(cone(0.8, 1.1, 10, C.purple), 0, 2.15, 0));
      g.add(at(box(0.32, 0.5, 0.05, C.trunk), 0, 0.25, 0.6));
      lock(g, 0.8, 0.62);
      return 2.8;
    },
    soon2: (g) => {
      const h = tile(g, 0, 0, 1.8, 0.5);
      g.add(at(box(1.1, 1.0, 0.9, C.wall), 0, h + 0.5, 0));
      for (let i = -1; i <= 1; i += 2) {
        g.add(at(cyl(0.28, 0.3, 1.5, 8, C.wall), i * 0.75, h + 0.75, 0.15));
        g.add(at(cone(0.38, 0.6, 8, C.cyan), i * 0.75, h + 1.8, 0.15));
      }
      g.add(at(cone(0.5, 0.7, 4, C.purple), 0, h + 1.35, 0));
      lock(g, h + 0.45, 0.48);
      return h + 2.2;
    },
    soon3: (g) => {
      const h = tile(g, 0, 0, 1.4, 1.0);
      g.add(at(box(0.9, 0.7, 0.8, C.wall), 0, h + 0.35, -0.1));
      const roof = cone(0.78, 0.6, 4, C.roof);
      roof.rotation.y = Math.PI / 4;
      g.add(at(roof, 0, h + 1.0, -0.1));
      // a ladder up the soil side
      const ladder = new Group();
      for (let i = -1; i <= 1; i += 2)
        ladder.add(at(box(0.05, 1.3, 0.05, C.wood), i * 0.2, 0.65, 0));
      for (let r = 0; r < 4; r++) ladder.add(at(box(0.4, 0.04, 0.05, C.wood), 0, 0.2 + r * 0.3, 0));
      ladder.rotation.x = -0.35;
      g.add(at(ladder, 0.7, 0, 1.45));
      lock(g, h + 0.35, 0.32);
      return h + 1.4;
    },
  };

  for (const item of options.items) {
    const g = new Group();
    const top = builders[item.id](g);
    g.position.set(item.at.x, 0, item.at.z);
    g.userData['id'] = item.id;
    const ring = new Mesh(new RingGeometry(1.35, 1.65, 40), glowMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = item.id === 'soon2' ? 0.52 : 0.06;
    ring.visible = false;
    g.add(ring);
    rings.set(item.id, ring);
    groups.set(item.id, g);
    tops.set(item.id, top + 0.25);
    scene.add(g);
  }

  /* ---------- trees, huts, mountains ---------- */
  const avoid: [number, number, number][] = [
    ...options.items.map((i) => [i.at.x, i.at.z, 2.1] as [number, number, number]),
    ...HUTS.map(([x, z]) => [x, z, 1.0] as [number, number, number]),
  ];
  const lines = [...sampleCurve(RIVER, 160), ...PATHS.flatMap((p) => sampleCurve(p, 40))];
  const free = (x: number, z: number) =>
    avoid.every(([ax, az, r]) => Math.hypot(x - ax, z - az) > r) &&
    lines.every(([lx, lz]) => Math.hypot(x - lx, z - lz) > 1.05);

  const trees: { x: number; z: number; kind: number; s: number }[] = [];
  const trand = seeded(4411);
  for (let n = 0; n < 900 && trees.length < 230; n++) {
    const r = n < 450 ? 4 + trand() * 10 : 12 + trand() * 26;
    const a = trand() * Math.PI * 2;
    const x = Math.cos(a) * r * 1.25;
    const z = Math.sin(a) * r;
    if (!free(x, z)) continue;
    if (trees.some((t) => Math.hypot(t.x - x, t.z - z) < 0.9)) continue;
    trees.push({ x, z, kind: Math.floor(trand() * 3), s: 0.75 + trand() * 0.6 });
  }
  const count = (k: number) => trees.filter((t) => t.kind === k).length;
  const trunks = new InstancedMesh(
    new CylinderGeometry(0.08, 0.12, 0.6, 6),
    mat(C.trunk),
    trees.length,
  );
  const pineLow = new InstancedMesh(new ConeGeometry(0.55, 0.9, 7), mat(C.pine), count(0));
  const pineHigh = new InstancedMesh(new ConeGeometry(0.4, 0.75, 7), mat(C.pine), count(0));
  const round = new InstancedMesh(new DodecahedronGeometry(0.55, 0), mat(C.leaf), count(1));
  const autumn = new InstancedMesh(new DodecahedronGeometry(0.5, 0), mat(C.autumn), count(2));
  const counters = [0, 0, 0];
  trees.forEach((t, i) => {
    dummy.rotation.set(0, t.x * 3.1, 0);
    dummy.scale.setScalar(t.s);
    dummy.position.set(t.x, 0.3 * t.s, t.z);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    const k = t.kind;
    const c = counters[k] ?? 0;
    counters[k] = c + 1;
    if (k === 0) {
      dummy.position.set(t.x, 0.85 * t.s, t.z);
      dummy.updateMatrix();
      pineLow.setMatrixAt(c, dummy.matrix);
      dummy.position.set(t.x, 1.3 * t.s, t.z);
      dummy.updateMatrix();
      pineHigh.setMatrixAt(c, dummy.matrix);
    } else {
      dummy.position.set(t.x, 0.95 * t.s, t.z);
      dummy.updateMatrix();
      (k === 1 ? round : autumn).setMatrixAt(c, dummy.matrix);
    }
  });
  scene.add(trunks, pineLow, pineHigh, round, autumn);

  for (const [x, z, ry] of HUTS) {
    const hut = new Group();
    hut.add(at(box(0.8, 0.55, 0.7, C.wall), 0, 0.28, 0));
    hut.add(at(box(0.22, 0.32, 0.03, C.trunk), 0, 0.16, 0.36));
    const roof = cone(0.68, 0.5, 4, C.roof);
    roof.rotation.y = Math.PI / 4;
    hut.add(at(roof, 0, 0.8, 0));
    hut.position.set(x, 0, z);
    hut.rotation.y = ry;
    scene.add(hut);
  }
  // small decorative grass tiles
  tile(scene, -10.5, 4.0, 1.3, 0.35);
  tile(scene, 15.0, -2.6, 1.2, 0.3);

  const mrand = seeded(77);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + mrand() * 0.2;
    const r = 30 + mrand() * 8;
    const h = 5 + mrand() * 5;
    const m = cone(2.6 + mrand() * 2, h, 6, C.mountain);
    m.position.set(Math.cos(a) * r * 1.2, h / 2, Math.sin(a) * r);
    scene.add(m);
    const snow = cone(0.9 + mrand() * 0.4, h * 0.3, 6, C.snow);
    snow.position.set(m.position.x, h * 0.86, m.position.z);
    scene.add(snow);
  }

  /* ---------- camera, fit, limits ---------- */
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  const bounds = (() => {
    const xs = options.items.map((i) => i.at.x);
    const zs = options.items.map((i) => i.at.z);
    return {
      minX: Math.min(...xs),
      maxX: Math.max(...xs),
      minZ: Math.min(...zs),
      maxZ: Math.max(...zs),
    };
  })();
  const center = new Vector3((bounds.minX + bounds.maxX) / 2, 0, (bounds.minZ + bounds.maxZ) / 2);
  const target = center.clone();
  let width = 1;
  let height = 1;
  let scale = 30; // px per world unit
  let minScale = 30;
  let azimuth = 0;

  const place = () => {
    const dir = new Vector3(
      Math.sin(azimuth) * Math.cos(ELEVATION),
      Math.sin(ELEVATION),
      Math.cos(azimuth) * Math.cos(ELEVATION),
    );
    camera.position.copy(target).addScaledVector(dir, 60);
    camera.up.set(0, 1, 0);
    camera.lookAt(target);
    // the fitted village sits between the page's bars: shift the view centre by half their difference
    const oy = (options.insets.top - options.insets.bottom) / 2;
    camera.left = -width / 2 / scale;
    camera.right = width / 2 / scale;
    camera.top = (height / 2 + oy) / scale;
    camera.bottom = -(height / 2 - oy) / scale;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };

  /** Fit: every building with its label inside the window (AC-4.3) — the smallest zoom (AC-5.2). */
  const fit = () => {
    azimuth = height > width * 1.1 ? Math.PI / 2 : 0;
    target.copy(center);
    scale = 1;
    place();
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    const v = new Vector3();
    for (const item of options.items) {
      const top = tops.get(item.id) ?? 2;
      for (const [dx, dy, dz] of [
        [-ITEM_RADIUS, 0, -ITEM_RADIUS],
        [ITEM_RADIUS, 0, -ITEM_RADIUS],
        [-ITEM_RADIUS, 0, ITEM_RADIUS],
        [ITEM_RADIUS, 0, ITEM_RADIUS],
        [0, top, 0],
      ] as const) {
        v.set(item.at.x + dx, dy, item.at.z + dz).applyMatrix4(camera.matrixWorldInverse);
        minX = Math.min(minX, v.x);
        maxX = Math.max(maxX, v.x);
        minY = Math.min(minY, v.y);
        maxY = Math.max(maxY, v.y);
      }
    }
    const availW = width - 2 * SIDE_PAD - LABEL_W;
    const availH = height - options.insets.top - options.insets.bottom - LABEL_H;
    minScale = Math.max(4, Math.min(availW / (maxX - minX), availH / (maxY - minY)));
    scale = minScale;
    // centre the box of the village (in camera space) on the view
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2 + LABEL_H / 2 / scale;
    const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const up = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    const shift = right.multiplyScalar(cx).add(up.multiplyScalar(cy));
    // move along the ground: project the camera-space shift onto the ground plane through the view direction
    const groundShift = groundAt(shift);
    target.add(groundShift);
    fitCenter.copy(target);
    place();
  };

  const fitCenter = center.clone();
  const raycaster = new Raycaster();
  const groundPlane = new Plane(new Vector3(0, 1, 0), 0);
  /** Where a camera-space offset from the view centre lands on the ground. */
  function groundAt(offset: Vector3): Vector3 {
    const forward = new Vector3();
    camera.getWorldDirection(forward);
    const from = target.clone().add(offset).addScaledVector(forward, -30);
    const hit = new Vector3();
    raycaster.set(from, forward);
    raycaster.ray.intersectPlane(groundPlane, hit);
    return hit.sub(target);
  }

  /** The ground point under a pixel of the host. */
  const groundUnder = (x: number, y: number): Vector3 | null => {
    raycaster.setFromCamera(new Vector2((x / width) * 2 - 1, -(y / height) * 2 + 1), camera);
    const hit = new Vector3();
    return raycaster.ray.intersectPlane(groundPlane, hit) ? hit : null;
  };

  /** Keep the view's centre over the village (AC-5.1): the ground reaches far beyond it, so no edge shows. */
  const clamp = () => {
    const slack = 2;
    target.x = Math.min(bounds.maxX + slack, Math.max(bounds.minX - slack, target.x));
    target.z = Math.min(bounds.maxZ + slack, Math.max(bounds.minZ - slack, target.z));
    if (scale <= minScale * 1.0001) target.copy(fitCenter);
  };

  /* ---------- render loop ---------- */
  let moving = options.moving;
  let dirty = true;
  let raf = 0;
  let last = performance.now();
  let frames = 0;
  let fpsValue = 0;
  let fpsAt = performance.now();
  let highlight: ItemId | null = null;
  const watchdog = createFrameWatchdog();

  const project = (): Record<ItemId, Anchor> => {
    const out = {} as Record<ItemId, Anchor>;
    const v = new Vector3();
    for (const item of options.items) {
      v.set(item.at.x, tops.get(item.id) ?? 2, item.at.z).project(camera);
      out[item.id] = { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height };
    }
    return out;
  };
  const viewState = (): VillageViewState => ({
    zoom: Math.round((scale / minScale) * 100) / 100,
    minZoom: 1,
    maxZoom: MAX_ZOOM,
    target: [Math.round(target.x * 100) / 100, Math.round(target.z * 100) / 100],
  });

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = now - last;
    last = now;
    if (moving) {
      const t = now / 1000;
      for (const a of animated) {
        if (a.kind === 'flag') a.obj.rotation.y = Math.sin(t * 3 + a.phase) * 0.35;
        else a.obj.visible = Math.sin(t * 4 + a.phase) > -0.6;
      }
      water.color.copy(C.water).lerp(C.water2, (Math.sin(t * 1.4) + 1) / 4);
      const ring = highlight ? rings.get(highlight) : null;
      if (ring) ring.scale.setScalar(1 + Math.sin(t * 5) * 0.05);
      if (watchdog.sample(dt)) {
        moving = false;
        watchdog.reset();
        options.onStall();
      }
      dirty = true;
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

  const changed = () => {
    clamp();
    place();
    dirty = true;
    options.onView(project(), viewState());
  };

  const resize = () => {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    const zoom = scale / minScale;
    fit();
    scale = Math.min(MAX_ZOOM, Math.max(1, zoom)) * minScale;
    changed();
  };
  resize();
  raf = requestAnimationFrame(frame);

  return {
    resize,
    zoomBy(factor, point) {
      const p = point ?? {
        x: width / 2,
        y: (height + options.insets.top - options.insets.bottom) / 2,
      };
      const before = groundUnder(p.x, p.y);
      scale = Math.min(minScale * MAX_ZOOM, Math.max(minScale, scale * factor));
      place();
      const after = groundUnder(p.x, p.y);
      if (before && after) target.add(before.sub(after));
      changed();
    },
    panBy(dx, dy) {
      const a = groundUnder(width / 2, height / 2);
      const b = groundUnder(width / 2 + dx, height / 2 + dy);
      if (a && b && scale > minScale * 1.0001) target.sub(b.sub(a));
      changed();
    },
    reveal(id) {
      const item = options.items.find((i) => i.id === id);
      if (!item) return;
      const anchor = project()[id];
      if (!anchor) return;
      const inside =
        anchor.x > LABEL_W / 2 &&
        anchor.x < width - LABEL_W / 2 &&
        anchor.y > options.insets.top + LABEL_H &&
        anchor.y < height - options.insets.bottom - 40;
      if (inside) return;
      target.set(item.at.x, 0, item.at.z);
      changed();
    },
    setHighlight(id) {
      if (highlight === id) return;
      if (highlight) rings.get(highlight)?.scale.setScalar(1);
      for (const [key, ring] of rings) ring.visible = key === id;
      highlight = id;
      dirty = true;
    },
    pick(x, y) {
      raycaster.setFromCamera(new Vector2((x / width) * 2 - 1, -(y / height) * 2 + 1), camera);
      const hits = raycaster.intersectObjects([...groups.values()], true);
      for (const h of hits) {
        let o: Object3D | null = h.object;
        while (o && !o.userData['id']) o = o.parent;
        if (o?.userData['id']) return o.userData['id'] as ItemId;
      }
      return null;
    },
    setMoving(on) {
      moving = on;
      watchdog.reset();
      if (!on) {
        for (const a of animated) {
          if (a.kind === 'flag') a.obj.rotation.y = 0;
          else a.obj.visible = true;
        }
        water.color.copy(C.water);
        for (const ring of rings.values()) ring.scale.setScalar(1);
      }
      dirty = true;
    },
    view: viewState,
    fps: () => fpsValue,
    dispose() {
      cancelAnimationFrame(raf);
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      scene.traverse((o) => {
        if (o instanceof Mesh || o instanceof InstancedMesh) o.geometry.dispose();
      });
      for (const m of mats.values()) m.dispose();
      const extra: Material[] = [water, glowMat];
      for (const m of extra) m.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
