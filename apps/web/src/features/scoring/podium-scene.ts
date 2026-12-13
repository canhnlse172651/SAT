/**
 * The 3D stage of S09 "Xếp hạng" (V26-12, V26-14, V26-16 … V26-19): every HV counted in N as their own chibi figure (011
 * "Nhân vật của tôi", else the default) — the first three rows on podium blocks 2–1–3 (rank 1 holds a gold cup and jumps,
 * ranks 2 and 3 wear a medal and clap), everyone else standing around and behind the podium in class-join order (AC-7.8 …
 * AC-7.12). Drawn on a transparent canvas over the page tone (no banner, no backdrop — V26-22); depth from layered shadows. Decorative only: names, avatars, scores and medals are HTML labels that `Podium`
 * places from the anchors this module reports. Crowd figures are each baked into one mesh (one draw call, 008 NFR-9); a
 * watchdog stops the animation after 3 s under 20 fps (AC-7.14). Loaded lazily (NFR-2). Colours come from tokens.
 */
import type { DrawableFigure } from '@sat/shared';
import {
  BoxGeometry,
  type BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  DirectionalLight,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  type Object3D,
  OrthographicCamera,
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
import {
  BLOCK_D,
  BLOCK_H,
  BLOCK_W,
  COS,
  CROWD_BOX_TOP,
  CROWD_SCALE,
  SIN,
  SPACING,
  type StageCast,
  bubbleWidth,
  hash,
  headY,
  cssStageHeight,
  planStage,
  stageHeight,
} from './podium-layout';

/** A podium column: the rank shown (ties keep the same rank, AC-7.4) and the HV's figure. */
export interface PodiumColumn {
  rank: number;
  figure: DrawableFigure;
}
/** A classmate around the podium: only the figure (names and scores are HTML bubbles that `Podium` draws). */
export interface CrowdMember {
  figure: DrawableFigure;
}
/** Where a label goes: the point just above a figure's head (at the top of its jump), in canvas CSS pixels. */
export interface Anchor {
  x: number;
  y: number;
}
export interface StageAnchors {
  podium: (Anchor | null)[];
  /**
   * Over each crowd figure, in crowd order: the bottom middle of its name-and-score bubble (V26-24, AC-7.12) and how far
   * (px) its tip sits from that middle — not 0 only when the bubble slid in from a screen edge.
   */
  crowd: (Anchor & { tip: number })[];
  /** The widest a bubble may be (px), as the layout reserved it. */
  bubbleW: number;
}
export interface PodiumHandle {
  setPlaying(on: boolean): void;
  dispose(): void;
}

const TAU = Math.PI * 2;
const DEFAULT_RANK = [2, 1, 3] as const;
/** AC-7.14: below this frame rate for this long the animation stops. */
const MIN_FPS = 20;
const STALL_MS = 3000;
/**
 * A single gap longer than this (s) is the browser resuming a hidden or covered window, not a slow device. Several such gaps
 * in a row are a device under 2 fps and count as slow frames (AC-7.14; REG-09: a ~1.4 fps device never stopped).
 */
const THROTTLED_S = 0.5;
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
 * The space around the podium: an invisible floor that only shows shadows and a wide soft shadow under the podium; the page
 * tone shows through the transparent canvas (V26-22).
 */
function makeSpace(p: Palette) {
  const group = new Group();
  const floor = new Mesh(
    // only as large as the sun's shadow box: beyond it the shadow map would draw an edge
    new CircleGeometry(9, 48),
    new ShadowMaterial({ color: p.ink, opacity: 0.16, transparent: true }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const honour = shadowBlob(p.ink, 0.2);
  honour.position.y = 0.002;
  group.add(honour);

  /** Size the podium shadow to the column spacing. */
  const layout = (spacing: number) => {
    honour.scale.set(spacing * 3.7, 4.2, 1);
    honour.position.z = 0.2;
  };
  return { group, layout };
}

/**
 * Draws the stage into `host`: podium columns 2nd–1st–3rd (`columns[i]`, null for an empty column), the crowd in class-join
 * order around them. `onAnchors` receives the label points after every layout; `onStall`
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
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 400);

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
    return { h, col, block, contact, number, figure, rank: c?.rank ?? null };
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
    return { body, blob, ph: (i * 0.73) % TAU, x: 0, z: 0, scale: 1 };
  });

  // the podium has a fixed size in the world; the camera zooms to fit it and the crowd
  cols.forEach((c, i) => {
    c.col.position.x = (i - 1) * SPACING;
    c.block.scale.set(BLOCK_W, c.h, BLOCK_D);
    c.contact.scale.set(BLOCK_W * 1.35, 2.5, 1);
    c.contact.position.set(0.18, 0.005, 0.1);
    c.block.position.y = c.h / 2;
    c.number.position.set(0, Math.max(c.h - 0.38, c.h / 2), BLOCK_D / 2 + 0.001);
    if (c.figure) c.figure.root.position.y = c.h;
  });
  space.layout(SPACING);
  const cast: StageCast = {
    columns: cols.map((c) => (c.figure && c.rank !== null ? { rank: c.rank } : null)),
    crowd: people.length,
  };

  const point = new Vector3();
  const layout = (w: number, h: number) => {
    // A phone stage, or a class too big for the wide stage, follows its content (Podium sized it the same way already).
    const cssH = cssStageHeight(host);
    const want = stageHeight(cast, w, cssH);
    if (want !== null && Math.abs(want - h) > 4) {
      host.style.height = `${want}px`;
      return; // the resize observer lays out again at the new height
    }
    if (want === null && host.style.height) {
      host.style.height = ''; // wide again: back to the CSS height (which may equal the old one: no resize event)
      layout(w, host.clientHeight);
      return;
    }
    renderer.setSize(w, h, false);
    const plan = planStage(cast, w, h, want === null ? h : cssH);
    const { scale, mid } = plan;
    // look down at PITCH towards the middle of everything
    camera.left = -w / (2 * scale);
    camera.right = w / (2 * scale);
    camera.top = h / (2 * scale);
    camera.bottom = -h / (2 * scale);
    camera.position.set(0, mid * COS + 80 * SIN, -mid * SIN + 80 * COS);
    camera.lookAt(0, mid * COS, -mid * SIN);
    camera.updateProjectionMatrix();

    people.forEach((m, i) => {
      const s = plan.spots[i] ?? { u: 0, v: mid, bu: 0 };
      m.x = s.u;
      m.z = -s.v / SIN;
      m.scale = CROWD_SCALE;
      m.body.position.set(m.x, 0, m.z);
      m.body.scale.setScalar(m.scale);
      // face the viewer, turned a little towards the podium, each a bit differently
      m.body.rotation.y = Math.atan2(-m.x, 16) * 0.6 + (hash(i, 91) - 0.5) * 0.8;
      m.blob.position.set(m.x + 0.1, 0.004, m.z + 0.05);
      m.blob.scale.set(1.3 * m.scale, 0.7 * m.scale, 1);
    });
    camera.updateMatrixWorld();
    const project = (x: number, y: number, z: number): Anchor => {
      point.set(x, y, z).project(camera);
      return { x: ((point.x + 1) / 2) * w, y: ((1 - point.y) / 2) * h };
    };
    const podium = cols.map((c, i) =>
      c.figure ? project(c.col.position.x, headY(i, c.rank) + (plan.lifts[i] ?? 0) / COS, 0) : null,
    );
    // the bubble sits on top of the figure's own box (podium-layout keeps that room free)
    // near an edge the bubble slides in (`bu`); its tip still points at the head
    const crowdAnchors = people.map((m, i) => {
      const feet = project(m.x, 0, m.z);
      const slide = ((plan.spots[i]?.bu ?? m.x) - m.x) * scale;
      return { x: feet.x + slide, y: feet.y - CROWD_BOX_TOP * COS * scale, tip: -slide };
    });
    options.onAnchors({ podium, crowd: crowdAnchors, bubbleW: bubbleWidth(w) });
  };

  const render = () => renderer.render(scene, camera);
  let playing = options.playing;
  let visible = true;
  let raf = 0;
  let last = 0;
  let slowSince = 0;
  let startedAt = 0;
  let lastWasLong = false;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const t = now / 1000;
    const rawDt = last ? t - last : 0;
    last = t;
    // AC-7.14: 3 s in a row under 20 fps → stop, keep a still frame, let the HV start it again.
    if (!startedAt) startedAt = now;
    // one gap over THROTTLED_S is the browser resuming a hidden or covered window: not a stall; the next long gap is
    const longGap = rawDt > THROTTLED_S;
    const resumed = longGap && !lastWasLong;
    lastWasLong = longGap;
    if (now - startedAt < WARMUP_MS || document.hidden || resumed) slowSince = 0;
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
    render();
  };
  /** A still frame: champion in the air, hands apart. */
  const still = () => {
    for (const c of cols) c.figure?.tick(0.62);
    for (const m of people) m.body.position.y = 0;
    render();
  };
  const sync = () => {
    if (playing && visible) {
      if (!raf) {
        last = 0;
        slowSince = 0;
        startedAt = 0;
        lastWasLong = false;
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
