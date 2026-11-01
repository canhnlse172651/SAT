/**
 * The 3D stage of S09 "Xếp hạng" (V26-12, V26-14, V26-16 … V26-19): every HV counted in N as their own chibi figure (011
 * "Nhân vật của tôi", else the default) — the first three rows on podium blocks 2–1–3 (rank 1 holds a gold cup and jumps,
 * ranks 2 and 3 wear a medal and clap), everyone else standing around and behind the podium in class-join order (AC-7.8 …
 * AC-7.12). Drawn on a transparent canvas over the page tone; depth from layered shadows; the words 祝贺 · 恭喜 · 光荣 ·
 * 荣誉 float in an arch over the podium. Decorative only: names, avatars, scores and medals are HTML labels that `Podium`
 * places from the anchors this module reports. Crowd figures are each baked into one mesh (one draw call, 008 NFR-9); a
 * watchdog stops the animation after 3 s under 20 fps (AC-7.14). Loaded lazily (NFR-2). Colours come from tokens.
 */
import type { DrawableFigure } from '@sat/shared';
import {
  BoxGeometry,
  type BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  type Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  ShadowMaterial,
  Scene,
  type Texture,
  VSMShadowMap,
  Vector3,
  WebGLRenderer,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  type ChibiFigureObject,
  type ChibiPalette,
  buildFigure,
  readChibiPalette,
  toonRamp,
} from '../chibi/figure';

/** A podium column: the rank shown (ties keep the same rank, AC-7.4) and the HV's figure. */
export interface PodiumColumn {
  rank: number;
  figure: DrawableFigure;
}
/** A classmate around the podium: only the figure and whether it is the viewer (NFR-7). */
export interface CrowdMember {
  figure: DrawableFigure;
  me: boolean;
}
/** Where a label goes: the point just above a figure's head (at the top of its jump), in canvas CSS pixels. */
export interface Anchor {
  x: number;
  y: number;
}
export interface StageAnchors {
  podium: (Anchor | null)[];
  /** The viewer's own figure in the crowd ("Bạn", AC-7.12), when not on the podium. */
  me: Anchor | null;
}
export interface PodiumHandle {
  setPlaying(on: boolean): void;
  dispose(): void;
}

const TAU = Math.PI * 2;
/** Podium columns left → right: 2nd, 1st, 3rd. */
const BLOCK_H = [0.8, 1.15, 0.55] as const;
const DEFAULT_RANK = [2, 1, 3] as const;
/** Visible height at the podium plane (world units); the width follows the canvas. */
const VIEW_H = 7.4;
/** The arch of words: its depth (radius and height follow the podium width and the labels). */
const ARCH_Z = -1.2;
/** How much the arch curves: height from the end words to the middle words (world units, before fitting). */
const ARCH_RISE = 1.05;
const ARCH_BOB = 0.08;
/** Height of a label over a head incl. its tip, plus a small gap (px). */
const LABEL_PX = 92;
const FOV = 30;
const MAX_SPACING = 3.4;
const JUMP = 0.55;
const FIGURE_TOP = 2.3;
/** AC-7.14: below this frame rate for this long the animation stops. */
const MIN_FPS = 20;
const STALL_MS = 3000;
/** The first frames after (re)starting are slow anyway (shaders, baking): the watchdog starts after this. */
const WARMUP_MS = 2000;

type Palette = ChibiPalette;

/** Gold, silver, bronze for ranks 1, 2, 3 (bronze below, never shown). */
const medalColor = (p: Palette, rank: number): Color =>
  rank <= 1 ? p.medal[0] : rank === 2 ? p.medal[1] : p.medal[2];

function mesh(geometry: Mesh['geometry'], material: Material | Material[], shadow = true): Mesh {
  const m = new Mesh(geometry, material);
  m.castShadow = shadow;
  return m;
}

/** A canvas-drawn texture, redrawn once the web fonts are ready. */
function canvasTexture(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const draw = () => {
    const g = canvas.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, w, h);
    paint(g);
    texture.needsUpdate = true;
  };
  draw();
  void document.fonts?.ready.then(draw);
  return texture;
}

const css = (c: Color) => `#${c.getHexString()}`;

/**
 * One crowd figure as a single mesh: every part's geometry, moved to the figure's space and coloured by its material,
 * merged into one vertex-coloured geometry (one draw call). Built once per distinct figure and shared.
 */
function bakeFigure(p: Palette, ramp: Texture, f: DrawableFigure): BufferGeometry | null {
  const fig = buildFigure(p, ramp, f, { pose: 'idle', lowDetail: true });
  fig.root.updateMatrixWorld(true);
  const parts: BufferGeometry[] = [];
  const inv = new Matrix4().copy(fig.root.matrixWorld).invert();
  fig.root.traverse((o) => {
    if (!(o instanceof Mesh) || Array.isArray(o.material)) return;
    const mat = o.material as Material & { color?: Color };
    const color = mat.color ?? new Color(1, 1, 1);
    let g = (o.geometry as BufferGeometry).clone();
    g.applyMatrix4(new Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (g.index) g = g.toNonIndexed();
    for (const name of Object.keys(g.attributes))
      if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
    const n = g.getAttribute('position').count;
    const colors = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 1) {
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    g.setAttribute('color', new Float32BufferAttribute(colors, 3));
    parts.push(g);
  });
  disposeObject(fig.root, ramp);
  const merged = parts.length ? mergeGeometries(parts) : null;
  for (const g of parts) g.dispose();
  return merged;
}

function disposeObject(root: Object3D, keep?: Texture): void {
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    o.geometry.dispose();
    const mats: Material[] = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if ('map' in m && m.map && m.map !== keep) (m.map as Texture).dispose();
      m.dispose();
    }
  });
}

/**
 * Crowd places around and behind the podium (AC-7.10): half-ellipse rows behind it, nearest first, the first slots of each
 * row at the sides. `spacing` is the podium column distance.
 */
function crowdSlots(count: number, spacing: number): { x: number; z: number }[] {
  const out: { x: number; z: number }[] = [];
  const gap = 1.05;
  for (let row = 0; out.length < count; row += 1) {
    const rx = spacing * 1.85 + row * 1.15;
    const rz = 2.4 + row * 1.1;
    // arc length of the half-ellipse ≈ π · √((rx² + rz²) / 2)
    const n = Math.max(3, Math.floor((Math.PI * Math.sqrt((rx * rx + rz * rz) / 2)) / gap));
    const row0: { x: number; z: number; d: number }[] = [];
    for (let i = 0; i < n; i += 1) {
      const a = Math.PI * (0.04 + (0.92 * i) / (n - 1));
      row0.push({ x: rx * Math.cos(a), z: -0.6 - rz * Math.sin(a), d: Math.abs(Math.cos(a)) });
    }
    // sides first, then towards the middle (the middle of a row hides behind the podium)
    row0.sort((a, b) => b.d - a.d || a.x - b.x);
    for (const s of row0) if (out.length < count) out.push({ x: s.x, z: s.z });
  }
  return out;
}

/** sRGB "r, g, b" of a token colour, for canvas paint. */
const rgbOf = (c: Color) => {
  const hex = c.getHex();
  return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255].join(', ');
};

/** A soft round shadow (radial gradient) lying on the floor; scale it to the footprint. */
function shadowBlob(c: Color, alpha: number) {
  const mat = new MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: canvasTexture(256, 256, (g) => {
      const grad = g.createRadialGradient(128, 128, 8, 128, 128, 128);
      grad.addColorStop(0, `rgba(${rgbOf(c)}, ${alpha})`);
      grad.addColorStop(0.55, `rgba(${rgbOf(c)}, ${alpha * 0.45})`);
      grad.addColorStop(1, `rgba(${rgbOf(c)}, 0)`);
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 256);
    }),
  });
  const blob = new Mesh(new PlaneGeometry(1, 1), mat);
  blob.rotation.x = -Math.PI / 2;
  return blob;
}

/**
 * The space around the podium: an invisible floor that only shows shadows, a wide soft shadow under the podium, and the
 * floating words 祝贺 · 恭喜 (chúc mừng) · 光荣 · 荣誉 (vinh danh) in an arch spanning the three podium blocks, each with its own drop shadow and its
 * shadow on the floor.
 */
function makeSpace(p: Palette) {
  const group = new Group();
  const floor = new Mesh(
    new PlaneGeometry(80, 60),
    new ShadowMaterial({ color: p.ink, opacity: 0.16, transparent: true }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const honour = shadowBlob(p.ink, 0.2);
  honour.position.y = 0.002;
  group.add(honour);

  // the four words, left to right along an arch spanning the podium
  const specs = [
    ['祝贺', p.brand, p.brandStrong],
    ['恭喜', p.medal[0], p.medalInk],
    ['光荣', p.brand, p.brandStrong],
    ['荣誉', p.medal[0], p.medalInk],
  ] as const;
  const arch = new Group();
  arch.position.z = ARCH_Z;
  group.add(arch);
  const words = specs.map(([text, face, depth], i) => {
    const word = new Mesh(
      new PlaneGeometry(1.7, 0.85),
      new MeshBasicMaterial({
        transparent: true,
        alphaTest: 0.05,
        side: DoubleSide,
        map: canvasTexture(512, 256, (g) => {
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.font = `700 168px ${p.fontHan}`;
          // soft drop shadow, then offset layers for thickness, then the face and a light sheen
          g.shadowColor = `rgba(${rgbOf(p.ink)}, 0.22)`;
          g.shadowBlur = 18;
          g.shadowOffsetY = 10;
          g.fillStyle = css(depth);
          for (let d = 7; d >= 1; d -= 1) {
            g.fillText(text, 256 + d * 0.6, 136 + d);
            g.shadowColor = 'transparent';
          }
          g.fillStyle = css(face);
          g.fillText(text, 256, 136);
          g.globalAlpha = 0.35;
          g.fillStyle = css(p.paper);
          g.fillText(text, 254, 133);
          g.globalAlpha = 1;
          g.fillStyle = css(face);
          g.fillText(text, 256, 137);
        }),
      }),
    );
    // the word's own drop shadow: a blurred ink copy just behind it, offset down and right
    const cast = new Mesh(
      new PlaneGeometry(1.7, 0.85),
      new MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        map: canvasTexture(512, 256, (g) => {
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.font = `700 168px ${p.fontHan}`;
          g.filter = 'blur(9px)';
          g.fillStyle = `rgba(${rgbOf(p.ink)}, 0.34)`;
          g.fillText(text, 256, 140);
        }),
      }),
    );
    cast.position.set(0.09, -0.14, -0.35);
    cast.scale.setScalar(1.04);
    word.add(cast);
    arch.add(word);
    const shadow = shadowBlob(p.ink, 0.24);
    group.add(shadow);
    return { word, shadow, i, ph: i * 0.9 };
  });

  let radius = 6;
  let wordScale = 1;
  let centreY = 0;
  /**
   * Place the podium shadow and the arch. The arch spans the three podium blocks: the first and last words line up with
   * the outer edges of blocks 2 and 3 (`podiumHalf` = half the podium width at z = 0), the four words evenly spaced in
   * angle. All words stay between `room.bottom` (just above the highest label) and `room.top` (the top edge), in world
   * y at the arch's depth. `halfAt(z)` = visible half-width at z.
   */
  const layout = (
    spacing: number,
    podiumHalf: number,
    halfAt: (z: number) => number,
    room: { bottom: number; top: number },
  ) => {
    honour.scale.set(spacing * 3.7, 4.2, 1);
    honour.position.z = 0.2;
    const depth = halfAt(ARCH_Z) / halfAt(0); // things further back look smaller: widen to match on screen
    const half = halfAt(ARCH_Z);
    wordScale = half < 5 ? 0.72 : 1;
    const wordHalfH = 0.43 * wordScale + ARCH_BOB;
    const wordHalfW = 0.85 * wordScale;
    const endX = Math.min(podiumHalf * depth - wordHalfW, half - wordHalfW - 0.15);
    const low = room.bottom + wordHalfH;
    const high = room.top - wordHalfH;
    const rise = Math.max(Math.min(ARCH_RISE * wordScale, high - low), 0.25);
    // radius and angle step so that the end words sit at ±endX and the middle words `rise` higher
    const riseFor = (r: number) => {
      const st = Math.asin(Math.min(endX / r, 1)) / 1.5;
      return { st, h: r * (Math.cos(0.5 * st) - Math.cos(1.5 * st)) };
    };
    let lo = endX;
    let hi = 200;
    for (let k = 0; k < 50; k += 1) {
      const mid = (lo + hi) / 2;
      if (riseFor(mid).h > rise) lo = mid;
      else hi = mid;
    }
    radius = (lo + hi) / 2;
    const step = riseFor(radius).st;
    const end = Math.PI / 2 - 1.5 * step;
    centreY = low - radius * Math.sin(end);
    arch.position.y = centreY;
    for (const w of words) {
      const angle = Math.PI / 2 + (1.5 - w.i) * step;
      const x = radius * Math.cos(angle);
      w.word.position.set(x, radius * Math.sin(angle), 0);
      w.word.rotation.z = angle - Math.PI / 2;
      w.word.scale.setScalar(wordScale);
      w.shadow.position.set(x, 0.003, ARCH_Z + 0.3);
    }
  };

  const tick = (t: number) => {
    // the arch floats as one piece; each word pulses a little
    const lift = ARCH_BOB * Math.sin(t * 0.8);
    arch.position.y = centreY + lift;
    arch.rotation.z = 0.012 * Math.sin(t * 0.5);
    for (const w of words) {
      w.word.scale.setScalar(wordScale * (1 + 0.04 * Math.sin(t * 2 + w.ph)));
      const k = 1 - lift * 1.5;
      w.shadow.scale.set(1.6 * k * wordScale, 0.6 * k, 1);
      (w.shadow.material as MeshBasicMaterial).opacity = 0.55 * k;
    }
  };
  tick(0);
  return { group, layout, tick };
}

interface Confetto {
  m: Mesh;
  v: number;
  spin: number;
}

/**
 * Draws the stage into `host`: podium columns 2nd–1st–3rd (`columns[i]`, null for an empty column), the crowd in class-join
 * order around them, the arch of words and confetti. `onAnchors` receives the label points after every layout; `onStall`
 * is called when the animation stopped itself for running too slowly (AC-7.14).
 */
export function mountPodium(
  host: HTMLElement,
  columns: readonly (PodiumColumn | null)[],
  crowd: readonly CrowdMember[],
  options: {
    playing: boolean;
    onAnchors: (anchors: StageAnchors) => void;
    onStall?: () => void;
  },
): PodiumHandle {
  const p = readChibiPalette(host);
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = VSMShadowMap;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  const dist = VIEW_H / (2 * Math.tan(((FOV / 2) * Math.PI) / 180));
  const LOOK_Y = 3.05;
  camera.position.set(0, 4, dist);
  camera.lookAt(0, LOOK_Y, 0);

  scene.add(new HemisphereLight(p.paper, p.paperSide, 1.6));
  const sun = new DirectionalLight(p.paper, 1.7);
  sun.position.set(-4, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -14;
  sun.shadow.camera.right = 14;
  sun.shadow.camera.top = 10;
  sun.shadow.camera.bottom = -12;
  sun.shadow.camera.far = 40;
  sun.shadow.bias = -0.0006;
  sun.shadow.radius = 14;
  sun.shadow.blurSamples = 20;
  scene.add(sun);

  const ramp = toonRamp();
  const space = makeSpace(p);
  scene.add(space.group);

  const toon = (color: Color) => new MeshToonMaterial({ color, gradientMap: ramp });
  const side = toon(p.paperSide);
  const front = toon(p.paper);

  // one column = block + number + figure
  const cols = BLOCK_H.map((h, i) => {
    const c = columns[i] ?? null;
    const label = c?.rank ?? DEFAULT_RANK[i] ?? i + 1;
    const col = new Group();
    const block = mesh(new BoxGeometry(1, 1, 1), [
      side,
      side,
      toon(medalColor(p, label)),
      side,
      front,
      side,
    ]);
    block.receiveShadow = true;
    const number = new Mesh(
      new PlaneGeometry(0.62, 0.62),
      new MeshBasicMaterial({
        transparent: true,
        map: canvasTexture(256, 256, (g) => {
          g.fillStyle = css(p.ink);
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.font = `600 196px ${p.font}`;
          g.fillText(String(label), 128, 140);
        }),
      }),
    );
    // contact shadow, darker under the honour block
    const contact = shadowBlob(p.ink, c?.rank === 1 ? 0.42 : 0.34);
    contact.position.y = 0.005;
    col.add(contact, block, number);
    let figure: ChibiFigureObject | null = null;
    if (c) {
      figure = buildFigure(p, ramp, c.figure, {
        pose: c.rank === 1 ? 'champion' : 'clap',
        medal: c.rank === 1 ? null : c.rank === 2 ? 2 : 3,
        phase: i * 0.37,
      });
      figure.root.rotation.y = i === 0 ? 0.28 : i === 2 ? -0.28 : 0;
      col.add(figure.root);
    }
    scene.add(col);
    return { h, col, block, contact, number, figure, rank: c?.rank ?? null, scale: 1 };
  });

  // the crowd: one baked mesh per distinct figure, shared by everyone wearing it
  const crowdMat = new MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
  const baked = new Map<string, BufferGeometry | null>();
  const keyOf = (f: DrawableFigure) => Object.values(f).join('|');
  const people = crowd.map((m, i) => {
    const key = keyOf(m.figure);
    if (!baked.has(key)) baked.set(key, bakeFigure(p, ramp, m.figure));
    const geo = baked.get(key);
    // No shadow-map pass for the crowd (cheaper on phones, NFR-9): a soft blob under each figure instead.
    const body = geo ? new Mesh(geo, crowdMat) : new Group();
    const blob = shadowBlob(p.ink, 0.3);
    blob.position.y = 0.004;
    scene.add(body, blob);
    return { body, blob, me: m.me, ph: (i * 0.73) % TAU, x: 0, z: 0, scale: 1 };
  });

  // confetti over the podium
  const confetti: Confetto[] = [];
  const bit = new PlaneGeometry(0.07, 0.13);
  const bitMats = p.confetti.map((c) => new MeshBasicMaterial({ color: c, side: DoubleSide }));
  let spread = 4;
  for (let i = 0; i < 80; i += 1) {
    const m = new Mesh(bit, bitMats[i % bitMats.length]);
    m.position.set(
      (Math.random() - 0.5) * 2 * spread,
      Math.random() * 6,
      Math.random() * 2.2 - 0.8,
    );
    m.rotation.set(Math.random() * TAU, Math.random() * TAU, 0);
    scene.add(m);
    confetti.push({ m, v: 0.55 + Math.random() * 0.6, spin: 1 + Math.random() * 3 });
  }

  const point = new Vector3();
  const layout = (w: number, h: number) => {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const viewW = VIEW_H * camera.aspect;
    const spacing = Math.min(viewW / 3, MAX_SPACING);
    const blockW = Math.min(spacing * 0.92, 3.1);
    const figScale = Math.min(Math.max(spacing / 2.8, 0.78), 1);
    spread = spacing * 1.5;
    cols.forEach((c, i) => {
      c.col.position.x = (i - 1) * spacing;
      c.block.scale.set(blockW, c.h, 1.5);
      c.contact.scale.set(blockW * 1.35, 2.5, 1);
      c.contact.position.set(0.18, 0.005, 0.1);
      c.block.position.y = c.h / 2;
      c.number.position.set(0, Math.max(c.h - 0.38, c.h / 2), 0.751);
      c.scale = figScale;
      if (c.figure) {
        c.figure.root.position.y = c.h;
        c.figure.root.scale.setScalar(figScale);
      }
    });
    const slots = crowdSlots(people.length, spacing);
    people.forEach((m, i) => {
      const s = slots[i] ?? { x: 0, z: -4 };
      m.x = s.x;
      m.z = s.z;
      m.scale = figScale * 0.78;
      m.body.position.set(s.x, 0, s.z);
      m.body.scale.setScalar(m.scale);
      // face the camera, turned a little towards the podium
      m.body.rotation.y = Math.atan2(-s.x, dist - s.z) * 0.8;
      m.blob.position.set(s.x + 0.1, 0.004, s.z + 0.05);
      m.blob.scale.set(1.3 * m.scale, 0.7 * m.scale, 1);
    });
    for (const c of confetti) c.m.position.x = Math.max(-spread, Math.min(spread, c.m.position.x));
    camera.updateMatrixWorld();
    const project = (x: number, y: number, z: number): Anchor => {
      point.set(x, y, z).project(camera);
      return { x: ((point.x + 1) / 2) * w, y: ((1 - point.y) / 2) * h };
    };
    const podium = cols.map((c) =>
      c.figure
        ? project(c.col.position.x, c.h + (FIGURE_TOP + (c.rank === 1 ? JUMP : 0.05)) * c.scale, 0)
        : null,
    );
    const mine = people.find((m) => m.me);
    const me = mine ? project(mine.x, (FIGURE_TOP + 0.08) * mine.scale, mine.z) : null;
    /** World y at the arch's depth (x = 0) that lands on screen row `sy` (px). */
    const worldYAt = (sy: number) => {
      let lo = -10;
      let hi = 30;
      for (let i = 0; i < 40; i += 1) {
        const mid = (lo + hi) / 2;
        point.set(0, mid, ARCH_Z).project(camera);
        if (((1 - point.y) / 2) * h > sy) lo = mid;
        else hi = mid;
      }
      return (lo + hi) / 2;
    };
    const ys = podium.flatMap((a) => (a ? [a.y] : []));
    const labelTop = (ys.length ? Math.min(...ys) : h * 0.45) - LABEL_PX;
    space.layout(spacing, spacing + blockW / 2, (z) => ((viewW / 2) * (dist - z)) / dist, {
      bottom: worldYAt(labelTop),
      top: worldYAt(6),
    });
    options.onAnchors({ podium, me });
  };

  const render = () => renderer.render(scene, camera);
  let playing = options.playing;
  let visible = true;
  let raf = 0;
  let last = 0;
  let slowSince = 0;
  let startedAt = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const t = now / 1000;
    const rawDt = last ? t - last : 0;
    const dt = Math.min(rawDt, 0.05);
    last = t;
    // AC-7.14: 3 s in a row under 20 fps → stop, keep a still frame, let the HV start it again.
    if (!startedAt) startedAt = now;
    if (now - startedAt < WARMUP_MS) slowSince = 0;
    else if (rawDt > 1 / MIN_FPS) {
      if (!slowSince) slowSince = now;
      else if (now - slowSince >= STALL_MS) {
        slowSince = 0;
        playing = false;
        sync();
        options.onStall?.();
        return;
      }
    } else slowSince = 0;
    for (const c of cols) c.figure?.tick(t);
    for (const m of people) {
      const b = Math.sin(t * 2 + m.ph);
      m.body.position.y = 0.04 * Math.max(0, b);
      m.body.rotation.z = 0.04 * Math.sin(t * 1.3 + m.ph);
    }
    space.tick(t);
    for (const c of confetti) {
      c.m.position.y -= c.v * dt;
      c.m.rotation.x += c.spin * dt;
      c.m.rotation.y += c.spin * 0.7 * dt;
      if (c.m.position.y < 0.2) {
        c.m.position.y = 6;
        c.m.position.x = (Math.random() - 0.5) * 2 * spread;
      }
    }
    render();
  };
  /** A still frame: champion in the air, hands apart. */
  const still = () => {
    for (const c of cols) c.figure?.tick(0.62);
    for (const m of people) m.body.position.y = 0;
    space.tick(0);
    render();
  };
  const sync = () => {
    if (playing && visible) {
      if (!raf) {
        last = 0;
        slowSince = 0;
        startedAt = 0;
        raf = requestAnimationFrame(frame);
      }
    } else {
      cancelAnimationFrame(raf);
      raf = 0;
      if (!playing) still();
    }
  };

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    layout(w, h);
    if (!playing) still();
  };
  const sizes = new ResizeObserver(resize);
  sizes.observe(host);
  resize();

  // pause off-screen
  const seen = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    sync();
  });
  seen.observe(host);
  sync();

  return {
    setPlaying(on: boolean) {
      playing = on;
      sync();
    },
    dispose() {
      playing = false;
      cancelAnimationFrame(raf);
      raf = 0;
      sizes.disconnect();
      seen.disconnect();
      const textures = new Set<Texture>([ramp]);
      scene.traverse((o: Object3D) => {
        if (!(o instanceof Mesh)) return;
        o.geometry.dispose();
        const mats: Material[] = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          if ('map' in m && m.map) textures.add(m.map as Texture);
          m.dispose();
        }
      });
      for (const t of textures) t.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
