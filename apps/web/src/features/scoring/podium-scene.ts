/**
 * The 3D stage of S09 "Xếp hạng" (V26-12 … V26-20): a community of chibi figures — every HV counted in N as their own
 * figure (011 "Nhân vật của tôi", else the default) — celebrating the top 3. The first three rows stand on podium blocks
 * 2–1–3 (rank 1 holds a gold cup and jumps, ranks 2 and 3 wear a medal and clap); everyone else stands in rings all around
 * the podium, facing it and cheering (AC-7.8 … AC-7.12). The camera turns around the podium ("đa góc"): slowly by itself
 * while playing, by dragging, and zooms with the wheel / a pinch. Drawn on a transparent canvas over the page tone; depth
 * from layered shadows; the words 祝贺 · 恭喜 · 光荣 · 荣誉 float in an arch over the podium, turned to the camera.
 * Decorative only: names, avatars, scores and medals are HTML labels this module keeps over the heads. Crowd figures are
 * baked into one mesh per frame of animation (one draw call, 008 NFR-9); a watchdog stops the animation after 3 s under
 * 20 fps (AC-7.14). Loaded lazily (NFR-2). Colours come from tokens.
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
  type ChibiPose,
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
/** The arch of words: its depth (radius and height follow the podium width and the labels). */
const ARCH_Z = -1.2;
/** How much the arch curves: height from the end words to the middle words (world units, before fitting). */
const ARCH_RISE = 1.05;
const ARCH_BOB = 0.08;
const FOV = 30;
/** Distance between podium columns (world units). */
const SPACING = 2.7;
/** Crowd figures are a little smaller than the honoured three. */
const CROWD_SCALE = 0.78;
/** Height of the lowest word of the arch over the floor. */
const ARCH_LOW = 4.85;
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
function bakeFigure(
  p: Palette,
  ramp: Texture,
  f: DrawableFigure,
  pose: ChibiPose = 'idle',
): BufferGeometry | null {
  const fig = buildFigure(p, ramp, f, { pose, lowDetail: true });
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
  // the arch and the words' floor shadows turn together to face the camera (`face`)
  const pivot = new Group();
  group.add(pivot);
  const arch = new Group();
  arch.position.z = ARCH_Z;
  pivot.add(arch);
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
    pivot.add(shadow);
    return { word, shadow, i, ph: i * 0.9 };
  });

  let radius = 6;
  const wordScale = 1;
  let centreY = 0;
  /**
   * Place the podium shadow and the arch over the podium: the first and last words line up with the outer edges of blocks
   * 2 and 3 (`podiumHalf`), the four words evenly spaced along a gentle curve whose lowest words sit at ARCH_LOW.
   */
  const layout = (spacing: number, podiumHalf: number) => {
    honour.scale.set(spacing * 4.6, 6.4, 1);
    honour.position.z = 0.2;
    const wordHalfW = 0.85 * wordScale;
    const endX = podiumHalf - wordHalfW;
    const rise = ARCH_RISE * wordScale;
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
    centreY = ARCH_LOW - radius * Math.sin(end);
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
  /** Turns the arch to the camera at azimuth `az` around the podium. */
  const face = (az: number) => {
    pivot.rotation.y = az;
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
  return { group, layout, tick, face };
}

interface Confetto {
  m: Mesh;
  v: number;
  spin: number;
}

/**
 * Crowd places in rings around the podium (V26-20, "đa góc"): nearest ring first, evenly spaced, leaving an aisle in
 * front of the podium; each figure faces the podium. Order = class-join order (AC-7.11).
 */
function crowdSlots(count: number): { x: number; z: number; ry: number }[] {
  const out: { x: number; z: number; ry: number }[] = [];
  const gap = 1.05;
  const aisle = 0.36; // half-angle (rad) kept free in front of the podium
  for (let ring = 0; out.length < count; ring += 1) {
    const r = 4.7 + ring * 1.2;
    const usable = TAU - 2 * aisle;
    const n = Math.max(4, Math.floor((usable * r) / gap));
    const shift = (ring % 2) * 0.5;
    for (let i = 0; i < n && out.length < count; i += 1) {
      const a = aisle + (usable * (i + 0.5 + shift)) / n; // angle from +z (the front)
      const x = r * Math.sin(a);
      const z = r * Math.cos(a) * 0.82; // a slightly flattened ring reads better from the elevated camera
      out.push({ x, z, ry: Math.atan2(-x, -z) });
    }
  }
  return out;
}

/**
 * Draws the stage into `host`: podium columns 2nd–1st–3rd (`columns[i]`, null for an empty column), the community of
 * every other HV in rings around it, the arch of words and confetti. The camera turns around the podium (slowly by itself
 * while playing; drag to turn, wheel / pinch to zoom). Each frame the scene places the label elements `labels()` returns
 * (podium labels by column, the viewer's "Bạn") over the heads. `onReady` fires after the first layout; `onStall` when the
 * animation stopped itself for running too slowly (AC-7.14).
 */
export function mountPodium(
  host: HTMLElement,
  columns: readonly (PodiumColumn | null)[],
  crowd: readonly CrowdMember[],
  options: {
    playing: boolean;
    labels: () => { podium: (HTMLElement | null)[]; me: HTMLElement | null };
    onReady: () => void;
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
  renderer.domElement.style.touchAction = 'none';
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 200);
  const target = new Vector3(0, 2.45, 0);

  scene.add(new HemisphereLight(p.paper, p.paperSide, 1.6));
  const sun = new DirectionalLight(p.paper, 1.7);
  sun.position.set(-6, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -16;
  sun.shadow.camera.right = 16;
  sun.shadow.camera.top = 16;
  sun.shadow.camera.bottom = -16;
  sun.shadow.camera.far = 60;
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
  const blockW = SPACING * 0.92;

  // one column = block + number + figure
  const cols = BLOCK_H.map((h, i) => {
    const c = columns[i] ?? null;
    const label = c?.rank ?? DEFAULT_RANK[i] ?? i + 1;
    const col = new Group();
    col.position.x = (i - 1) * SPACING;
    const block = mesh(new BoxGeometry(blockW, h, 1.5), [
      side,
      side,
      toon(medalColor(p, label)),
      side,
      front,
      side,
    ]);
    block.receiveShadow = true;
    block.position.y = h / 2;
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
    number.position.set(0, Math.max(h - 0.38, h / 2), 0.751);
    const contact = shadowBlob(p.ink, c?.rank === 1 ? 0.42 : 0.34);
    contact.scale.set(blockW * 1.35, 2.5, 1);
    contact.position.set(0.18, 0.005, 0.1);
    col.add(contact, block, number);
    let figure: ChibiFigureObject | null = null;
    if (c) {
      figure = buildFigure(p, ramp, c.figure, {
        pose: c.rank === 1 ? 'champion' : 'clap',
        medal: c.rank === 1 ? null : c.rank === 2 ? 2 : 3,
        phase: i * 0.37,
      });
      figure.root.position.y = h;
      figure.root.rotation.y = i === 0 ? 0.28 : i === 2 ? -0.28 : 0;
      col.add(figure.root);
    }
    scene.add(col);
    return { h, col, figure, rank: c?.rank ?? null };
  });
  space.layout(SPACING, SPACING + blockW / 2);

  // the community: two baked frames per distinct figure (arms down / arms up), shared by everyone wearing it
  const crowdMat = new MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
  const baked = new Map<string, { idle: BufferGeometry | null; cheer: BufferGeometry | null }>();
  const keyOf = (f: DrawableFigure) => Object.values(f).join('|');
  const slots = crowdSlots(crowd.length);
  const people = crowd.map((m, i) => {
    const key = keyOf(m.figure);
    if (!baked.has(key))
      baked.set(key, {
        idle: bakeFigure(p, ramp, m.figure, 'idle'),
        cheer: bakeFigure(p, ramp, m.figure, 'cheer'),
      });
    const geo = baked.get(key);
    const root = new Group();
    const down = geo?.idle ? new Mesh(geo.idle, crowdMat) : new Group();
    const up = geo?.cheer ? new Mesh(geo.cheer, crowdMat) : new Group();
    up.visible = false;
    root.add(down, up);
    const s = slots[i] ?? { x: 0, z: -8, ry: 0 };
    root.position.set(s.x, 0, s.z);
    root.rotation.y = s.ry;
    root.scale.setScalar(CROWD_SCALE);
    const blob = shadowBlob(p.ink, 0.3);
    blob.position.set(s.x + 0.1, 0.004, s.z + 0.05);
    blob.scale.set(1.3 * CROWD_SCALE, 0.75 * CROWD_SCALE, 1);
    scene.add(root, blob);
    return { root, down, up, me: m.me, ph: (i * 0.73) % TAU, rate: 3 + ((i * 37) % 10) / 5 };
  });

  // confetti over the whole circle
  const confetti: Confetto[] = [];
  const bit = new PlaneGeometry(0.07, 0.13);
  const bitMats = p.confetti.map((c) => new MeshBasicMaterial({ color: c, side: DoubleSide }));
  const scatter = (m: Mesh) => {
    const a = Math.random() * TAU;
    const r = Math.sqrt(Math.random()) * 6;
    m.position.x = Math.cos(a) * r;
    m.position.z = Math.sin(a) * r;
  };
  for (let i = 0; i < 140; i += 1) {
    const m = new Mesh(bit, bitMats[i % bitMats.length]);
    scatter(m);
    m.position.y = Math.random() * 7;
    m.rotation.set(Math.random() * TAU, Math.random() * TAU, 0);
    scene.add(m);
    confetti.push({ m, v: 0.55 + Math.random() * 0.6, spin: 1 + Math.random() * 3 });
  }

  /* ---------- the orbiting camera ---------- */
  let az = 0; // around the podium; 0 = in front
  let polar = 1.13; // from straight above
  let radius = 16;
  let fitRadius = 16;
  let viewW = 0;
  let viewH = 0;
  let lastTouch = -1e9; // the HV's last drag / zoom (auto-turn waits a bit after it)
  const placeCamera = () => {
    camera.position.set(
      target.x + radius * Math.sin(polar) * Math.sin(az),
      target.y + radius * Math.cos(polar),
      target.z + radius * Math.sin(polar) * Math.cos(az),
    );
    camera.lookAt(target);
    camera.updateMatrixWorld();
    space.face(az);
  };

  const point = new Vector3();
  /** Puts `el` over the world point; hidden behind the camera; kept inside the stage width. */
  const placeLabel = (el: HTMLElement | null, x: number, y: number, z: number) => {
    if (!el) return;
    point.set(x, y, z).project(camera);
    if (point.z > 1) {
      el.style.visibility = 'hidden';
      return;
    }
    el.style.visibility = '';
    const sx = ((point.x + 1) / 2) * viewW;
    const sy = ((1 - point.y) / 2) * viewH;
    const half = el.offsetWidth / 2;
    const left = Math.min(Math.max(sx, half + 6), viewW - half - 6);
    el.style.left = `${left}px`;
    el.style.top = `${sy}px`;
    el.style.setProperty('--tip', `${sx - left}px`);
  };
  const placeLabels = () => {
    const els = options.labels();
    cols.forEach((c, i) => {
      if (!c.figure) return;
      const top = c.h + FIGURE_TOP + (c.rank === 1 ? JUMP : 0.05);
      placeLabel(els.podium[i] ?? null, c.col.position.x, top, 0);
    });
    const mine = people.find((m) => m.me);
    if (mine)
      placeLabel(
        els.me,
        mine.root.position.x,
        (FIGURE_TOP + 0.08) * CROWD_SCALE,
        mine.root.position.z,
      );
  };

  const layout = (w: number, h: number) => {
    viewW = w;
    viewH = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // portrait screens get a taller field of view so the podium still fills the width
    camera.fov = camera.aspect < 1 ? 42 : FOV;
    camera.updateProjectionMatrix();
    const vHalf = Math.tan(((camera.fov / 2) * Math.PI) / 180);
    const hHalf = vHalf * camera.aspect;
    // fit the podium and the first ring across, the figures and the arch up and down
    const needW = camera.aspect < 1 ? SPACING * 1.75 : 6.6;
    fitRadius = Math.max(needW / hHalf, 4.9 / vHalf);
    radius = Math.min(Math.max(radius, fitRadius * 0.55), fitRadius * 1.7);
    if (!layout.done) radius = fitRadius;
    layout.done = true;
    placeCamera();
  };
  layout.done = false;

  /* ---------- drag to turn, wheel / pinch to zoom ---------- */
  const pointers = new Map<number, { x: number; y: number }>();
  let pinch = 0;
  const canvas = renderer.domElement;
  const onDown = (e: PointerEvent) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      if (a && b) pinch = Math.hypot(a.x - b.x, a.y - b.y);
    }
    lastTouch = performance.now();
  };
  const onMove = (e: PointerEvent) => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    lastTouch = performance.now();
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      if (a && b && pinch) {
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        radius = Math.min(Math.max((radius * pinch) / d, fitRadius * 0.55), fitRadius * 1.7);
        pinch = d;
      }
    } else {
      az -= (e.clientX - prev.x) * 0.008;
      polar = Math.min(Math.max(polar - (e.clientY - prev.y) * 0.005, 0.62), 1.42);
    }
    placeCamera();
    if (!raf) renderStill();
  };
  const onUp = (e: PointerEvent) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = 0;
  };
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    lastTouch = performance.now();
    radius = Math.min(
      Math.max(radius * (1 + e.deltaY * 0.0012), fitRadius * 0.55),
      fitRadius * 1.7,
    );
    placeCamera();
    if (!raf) renderStill();
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  const render = () => {
    renderer.render(scene, camera);
    placeLabels();
  };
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
    // the camera turns slowly around the podium, except right after the HV moved it
    if (now - lastTouch > 4000) {
      az += dt * 0.12;
      placeCamera();
    }
    for (const c of cols) c.figure?.tick(t);
    for (const m of people) {
      const beat = Math.sin(t * m.rate + m.ph);
      const cheering = beat > 0.15;
      m.up.visible = cheering;
      m.down.visible = !cheering;
      m.root.position.y = cheering ? 0.12 * beat : 0;
    }
    space.tick(t);
    for (const c of confetti) {
      c.m.position.y -= c.v * dt;
      c.m.rotation.x += c.spin * dt;
      c.m.rotation.y += c.spin * 0.7 * dt;
      if (c.m.position.y < 0.2) {
        c.m.position.y = 7;
        scatter(c.m);
      }
    }
    render();
  };
  /** A still frame: champion in the air, hands apart, the crowd cheering. */
  const renderStill = () => {
    for (const c of cols) c.figure?.tick(0.62);
    people.forEach((m, i) => {
      m.up.visible = i % 2 === 0;
      m.down.visible = i % 2 === 1;
      m.root.position.y = 0;
    });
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
      if (!playing) renderStill();
    }
  };

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    layout(w, h);
    if (!raf) renderStill();
  };
  const sizes = new ResizeObserver(resize);
  sizes.observe(host);
  resize();
  options.onReady();
  // labels exist only after React rendered them for the ready stage
  requestAnimationFrame(() => {
    if (!raf) renderStill();
    else placeLabels();
  });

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
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('wheel', onWheel);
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
