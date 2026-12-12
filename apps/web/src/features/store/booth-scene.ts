/**
 * The 3D shop booth of S24 (017 REQ-18, REQ-19, REQ-21, V26-33) — a lazy chunk with `three` and the shared chibi figure.
 * The page lays the booth out in the DOM (a stage cell for the figure, one cell per shelf item holding its floating price),
 * so prices never overlap (NFR-13) and the buttons are the accessible list (AC-21.1). This scene draws behind them, at the
 * cells' rectangles: a board under every shelf row, every item as a thick plaque with its picture on a small stand, a
 * platform and the HV's figure trying on the chosen item. Glow on the focused / chosen item (AC-21.2). Idle motion unless
 * the device asks for less motion (AC-21.4); a slow device keeps the motion and lowers the render resolution and the
 * motion's frame rate instead (V26-99 P2-6). A lost context or a throw → `onFail` (the page shows its 3D error screen,
 * V26-96). The QA element carries `data-fps` and `data-quality` (the adaptive step, 0 = best).
 *
 * Trying on (V26-99 P2-3): built figures are kept by figure (a try-on seen before is only swapped in), the try-ons of the
 * shelf are built ahead in idle time and their shaders compiled off the frame, and an old figure leaves the GPU only after
 * the new one was drawn — so a try-on never recompiles a shader or rebuilds a figure while the HV waits.
 */
import type { DrawableFigure } from '@sat/shared';
import {
  type BufferGeometry,
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  MeshToonMaterial,
  PerspectiveCamera,
  RingGeometry,
  SRGBColorSpace,
  Scene,
  type Texture,
  WebGLRenderer,
} from 'three';
import {
  type ChibiFigureObject,
  buildFigure,
  disposeTree,
  readChibiPalette,
  toonRamp,
} from '../chibi/figure';
import { guardContext } from '../chibi/context-guard';
import { DECOR_FRAME_MS, freezeStatic, releaseSharedLut } from '../chibi/scene-perf';
import { createAdaptiveQuality, qualityLevels } from '../chibi/adaptive-quality';
import { qaHooksEnabled } from '../../lib/qa-hooks';
import { yieldToMain } from '../../lib/yield-to-main';

/** A rectangle in CSS pixels, relative to the booth. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface BoothLayout {
  width: number;
  height: number;
  /** Where the figure stands (feet at the bottom centre). */
  stage: Rect;
  /** The area of the shelves (boards span it). */
  shelves: Rect;
  /** Where each item is drawn, in shelf order; `art` = the item picture as SVG markup with resolved colours. */
  spots: { id: string; rect: Rect; art: string }[];
}

export interface BoothHandle {
  setLayout(layout: BoothLayout): void;
  setFigure(f: DrawableFigure): void;
  setHighlight(id: string | null): void;
  setAnimate(on: boolean): void;
  /** Builds these figures ahead, in idle time (the try-ons of the shelf). */
  prefetch(figures: readonly DrawableFigure[]): void;
  dispose(): void;
}

export interface BoothOptions {
  animate: boolean;
  /** The first frame with figure and shelves is on screen. */
  onReady: () => void;
  /** AC-21.3: a failing frame (`init`) or a context lost and not restored within 3 s (`contextLost`, V26-99 P3-1). */
  onFail: (reason: 'contextLost' | 'init') => void;
}

const FOV = 30;
const DISTANCE = 12;
/** World units of the visible height at z = 0. */
const VIEW_H = 2 * DISTANCE * Math.tan((FOV * Math.PI) / 360);
const FIGURE_H = 2.35;
const ART_PX = 256;

const mark = (name: string) => {
  if (typeof performance !== 'undefined' && typeof performance.mark === 'function')
    performance.mark(name);
};

/** The item picture on a light rounded card, for the plaque's faces. */
function artTexture(svg: string, paper: string, line: string, onDrawn: () => void): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = ART_PX;
  canvas.height = ART_PX;
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  const g = canvas.getContext('2d');
  if (!g) return tex;
  // the whole face is opaque (a transparent corner would draw black), with a framed card inside
  g.fillStyle = paper;
  g.fillRect(0, 0, ART_PX, ART_PX);
  g.beginPath();
  g.roundRect(10, 10, ART_PX - 20, ART_PX - 20, 28);
  g.lineWidth = 6;
  g.strokeStyle = line;
  g.stroke();
  const img = new Image();
  img.onload = () => {
    g.drawImage(img, 28, 28, ART_PX - 56, ART_PX - 56);
    tex.needsUpdate = true;
    onDrawn();
  };
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  return tex;
}

export function mountBooth(mount: HTMLElement, qa: HTMLElement, o: BoothOptions): BoothHandle {
  const p = readChibiPalette(mount);
  const css = getComputedStyle(mount);
  const tokenOr = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  const ramp = toonRamp();
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  const maxRatio = Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(maxRatio);
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  mount.appendChild(renderer.domElement);

  let failed = false;
  const fail = (reason: 'contextLost' | 'init' = 'init') => {
    if (failed) return;
    failed = true;
    o.onFail(reason);
  };

  const scene = new Scene();
  // V26-99 P0-2: the root, the lights, the boards and stands never move (the plaques turn, the figure moves)
  scene.matrixAutoUpdate = false;
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.set(0, 0, DISTANCE);
  camera.lookAt(0, 0, 0);
  scene.add(new HemisphereLight(p.paper, p.paperSide, 1.7));
  const sun = new DirectionalLight(p.paper, 1.5);
  sun.position.set(-4, 6, 8);
  scene.add(sun);
  for (const l of scene.children) freezeStatic(l);

  const wood = new MeshToonMaterial({ color: p.colors.brown, gradientMap: ramp });
  const woodEdge = new MeshToonMaterial({
    color: p.colors.brown.clone().multiplyScalar(0.75),
    gradientMap: ramp,
  });
  const standMat = new MeshStandardMaterial({ color: p.ink2, metalness: 0.4, roughness: 0.4 });
  const plaqueSide = new MeshToonMaterial({ color: p.paperSide, gradientMap: ramp });
  const glowFocus = new MeshBasicMaterial({ color: p.brand, transparent: true, opacity: 0.85 });
  const platformMat = new MeshToonMaterial({ color: p.brand, gradientMap: ramp });
  const keep = new Set<Texture>([ramp]);
  const shared = new Set<Material>([wood, woodEdge, standMat, plaqueSide, glowFocus, platformMat]);
  const textures = new Map<string, CanvasTexture>();
  const paper = tokenOr('--surface', '#ffffff');
  const line = tokenOr('--border-strong', '#999999');

  let layout: BoothLayout | null = null;
  let k = 0.01; // world units per CSS pixel
  const toWorld = (x: number, y: number) =>
    layout ? { x: (x - layout.width / 2) * k, y: (layout.height / 2 - y) * k } : { x: 0, y: 0 };

  const shelves = new Group();
  scene.add(shelves);
  interface Shown {
    id: string;
    plaque: Group;
    glow: Mesh;
    phase: number;
  }
  let shown: Shown[] = [];
  let faces: Material[] = [];
  let highlight: string | null = null;

  const figureSlot = new Group();
  scene.add(figureSlot);
  let current: ChibiFigureObject | null = null;
  let currentKey = '';
  let platform: Mesh | null = null;
  let platformScale = 0;
  let figure: DrawableFigure | null = null;
  /** Built figures by figure (most recently used last); never more than `CACHE_MAX`. */
  const built = new Map<string, ChibiFigureObject>();
  const CACHE_MAX = 40;
  /** What leaves the GPU after the next drawn frame (its shaders stay in use by what replaced it). */
  let afterDraw: (() => void)[] = [];
  const keyOf = (f: DrawableFigure) => JSON.stringify(f);
  const figureFor = (f: DrawableFigure): ChibiFigureObject => {
    const key = keyOf(f);
    let fig = built.get(key);
    if (fig) built.delete(key);
    else fig = buildFigure(p, ramp, f, { pose: 'showcase' });
    built.set(key, fig);
    for (const [oldKey, old] of built) {
      if (built.size <= CACHE_MAX) break;
      if (old === current || old === fig) continue;
      built.delete(oldKey);
      afterDraw.push(() => disposeTree(old.root, keep));
    }
    return fig;
  };

  const clearShelves = () => {
    shelves.traverse((obj) => {
      if (obj instanceof Mesh) obj.geometry.dispose();
    });
    for (const m of faces) m.dispose();
    shelves.clear();
    shown = [];
    faces = [];
  };
  /** The spots the shelves were built for (a layout with the same spots rebuilds nothing). */
  let shelvesKey = '';

  const buildShelves = () => {
    if (!layout) return;
    const key = JSON.stringify([
      layout.width,
      layout.height,
      layout.shelves,
      layout.spots.map((s) => [s.id, s.rect]),
    ]);
    if (key === shelvesKey) return;
    shelvesKey = key;
    // the old shelves leave the GPU after the new ones were drawn (their materials' shaders stay in use)
    const oldMeshes: Mesh[] = [];
    shelves.traverse((obj) => {
      if (obj instanceof Mesh) oldMeshes.push(obj);
    });
    const oldFaces = faces;
    afterDraw.push(() => {
      for (const m of oldMeshes) m.geometry.dispose();
      for (const m of oldFaces) m.dispose();
    });
    shelves.clear();
    shown = [];
    faces = [];
    // one board per row of spots (rows grouped by their bottom edge)
    const rows = new Map<number, Rect[]>();
    for (const s of layout.spots) {
      const key = Math.round(s.rect.y + s.rect.h);
      rows.set(key, [...(rows.get(key) ?? []), s.rect]);
    }
    const left = toWorld(layout.shelves.x, 0).x;
    const right = toWorld(layout.shelves.x + layout.shelves.w, 0).x;
    for (const bottom of rows.keys()) {
      const y = toWorld(0, bottom).y;
      const board = new Mesh(new BoxGeometry(right - left, 0.09, 0.9), [
        woodEdge,
        woodEdge,
        wood,
        woodEdge,
        wood,
        woodEdge,
      ]);
      board.position.set((left + right) / 2, y - 0.045, -0.25);
      freezeStatic(board);
      shelves.add(board);
    }
    // V26-99 round 2: the spots of a shelf have one size — their stands, plaques and rings share geometries (a new group
    // uploaded three new geometries per item)
    const geos = new Map<string, BufferGeometry>();
    const geo = (key: string, make: () => BufferGeometry) => {
      let g = geos.get(key);
      if (!g) {
        g = make();
        geos.set(key, g);
      }
      return g;
    };
    layout.spots.forEach((s, i) => {
      const size = Math.min(s.rect.w, s.rect.h) * k;
      const sk = size.toFixed(4);
      const c = toWorld(s.rect.x + s.rect.w / 2, s.rect.y + s.rect.h);
      const item = new Group();
      item.position.set(c.x, c.y, 0);
      const stand = new Mesh(
        geo(`stand${sk}`, () => new CylinderGeometry(size * 0.05, size * 0.16, size * 0.16, 16)),
        standMat,
      );
      stand.position.y = size * 0.08;
      freezeStatic(stand);
      item.add(stand);
      const plaque = new Group();
      plaque.position.y = size * 0.16 + size * 0.38;
      let tex = textures.get(s.id);
      if (!tex) {
        tex = artTexture(s.art, paper, line, drawSoon);
        textures.set(s.id, tex);
        keep.add(tex);
      }
      const face = new MeshBasicMaterial({ map: tex });
      faces.push(face);
      const card = new Mesh(
        geo(`card${sk}`, () => new BoxGeometry(size * 0.76, size * 0.76, size * 0.09)),
        [plaqueSide, plaqueSide, plaqueSide, plaqueSide, face, face],
      );
      plaque.add(card);
      const glow = new Mesh(
        geo(`glow${sk}`, () => new RingGeometry(size * 0.5, size * 0.6, 40)),
        glowFocus,
      );
      glow.position.z = -size * 0.08;
      glow.visible = false;
      plaque.add(glow);
      freezeStatic(card);
      freezeStatic(glow);
      item.add(plaque);
      item.updateMatrix();
      item.matrixAutoUpdate = false;
      shelves.add(item);
      shown.push({ id: s.id, plaque, glow, phase: i * 0.9 });
    });
    applyHighlight();
  };

  /** Puts the figure trying on the chosen item on the stage: swapped in (kept built), never rebuilt for a new layout. */
  const placeFigure = () => {
    if (!layout || !figure) return;
    const key = keyOf(figure);
    if (key !== currentKey || !current) {
      if (current) figureSlot.remove(current.root);
      current = figureFor(figure);
      currentKey = key;
      current.root.rotation.y = -0.25;
      figureSlot.add(current.root);
    }
    const st = layout.stage;
    // fits the stage both ways: the big head is about as wide as the figure is tall / 1.6
    const scale = Math.min((st.h * k * 0.72) / FIGURE_H, (st.w * k * 0.55) / (FIGURE_H / 1.6));
    const feet = toWorld(st.x + st.w / 2, st.y + st.h - st.h * 0.1);
    if (!platform || platformScale !== scale) {
      if (platform) {
        figureSlot.remove(platform);
        const old = platform.geometry;
        afterDraw.push(() => old.dispose());
      }
      platformScale = scale;
      platform = new Mesh(
        new CylinderGeometry(0.75 * scale, 0.82 * scale, 0.12 * scale, 40),
        platformMat,
      );
      figureSlot.add(platform);
    }
    platform.position.set(feet.x, feet.y - 0.06 * scale, 0.2);
    freezeStatic(platform);
    current.root.scale.setScalar(scale);
    current.root.position.set(feet.x, feet.y, 0.2);
  };

  const applyHighlight = () => {
    for (const s of shown) s.glow.visible = s.id === highlight;
  };

  // V26-99 P2-5: every shader is compiled off the main thread before the first frame (no long task on opening)
  let warm = false;
  let animate = o.animate;
  let ready = false;
  const render = () => {
    if (failed || !warm) return;
    try {
      renderer.render(scene, camera);
    } catch {
      fail();
      return;
    }
    if (afterDraw.length) {
      const jobs = afterDraw;
      afterDraw = [];
      for (const job of jobs) job();
    }
    if (!ready && layout && current) {
      ready = true;
      mark('booth:drawn');
      o.onReady();
      schedulePrefetch();
    }
  };
  const still = () => {
    for (const s of shown) {
      s.plaque.rotation.y = 0;
      s.plaque.position.x = 0;
    }
    current?.tick(0);
  };

  // V26-99 P2-6 (replaces AC-21.5's "still"): a slow device lowers the resolution, then the motion's frame rate
  let decorMs = DECOR_FRAME_MS;
  const quality = createAdaptiveQuality({
    levels: qualityLevels(maxRatio),
    onChange: (level, index) => {
      decorMs = level.decorFps >= 30 ? DECOR_FRAME_MS : 1000 / level.decorFps - 3;
      renderer.setPixelRatio(level.pixelRatio);
      resize();
      if (qaOn) qa.dataset['quality'] = String(index);
      render();
    },
  });
  const deltas: number[] = [];
  let last = 0;
  let published = 0;
  let raf = 0;
  // V26-99 P0-1: the plaques' sway and the figure's idle wave are decorative — drawn at about 30 fps (a choice, a
  // highlight or a try-on is drawn at once by its handle method)
  let decorAt = -Infinity;
  const qaOn = qaHooksEnabled();
  // QA 017 TC-188: the level is readable from the first frame, before any change
  if (qaOn) qa.dataset['quality'] = String(quality.index);
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (last) {
      const dt = now - last;
      if (qaOn) {
        deltas.push(dt);
        if (deltas.length > 60) deltas.shift();
      }
      // the loop runs every display frame (it draws at the decoration rate): its gaps are the device's frame time
      quality.frame(dt);
    }
    last = now;
    // QA hook `data-fps` (frames of the loop per second, median), only under automation / ?qa=1 (P0-3)
    if (qaOn && now - published >= 1000 && deltas.length >= 10) {
      published = now;
      const sorted = [...deltas].sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
      if (median > 0) qa.dataset['fps'] = String(Math.round(1000 / median));
    }
    if (now - decorAt < decorMs) return;
    decorAt = now;
    const t = now / 1000;
    for (const s of shown) s.plaque.rotation.y = Math.sin(t * 0.9 + s.phase) * 0.35;
    current?.tick(t);
    render();
  };
  const start = () => {
    if (raf || !animate || failed) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  // V26-99 P3-1: shelves, highlight and try-on stay as they are while the context is away; once three has it back the
  // booth is drawn again at once (the gap is not a slow frame)
  const unguard = guardContext(renderer, {
    restored: () => {
      last = 0;
      render();
    },
    failed: () => {
      stop();
      fail('contextLost');
    },
  });

  const resize = () => {
    if (!layout) return;
    renderer.setSize(layout.width, layout.height, false);
    camera.aspect = layout.width / Math.max(1, layout.height);
    camera.updateProjectionMatrix();
    k = VIEW_H / Math.max(1, layout.height);
  };

  /* ---------- try-ons built ahead in idle time (P2-3) ---------- */
  let prefetchQueue: DrawableFigure[] = [];
  let idle = 0;
  let gone = false;
  /** The frame that applies the latest layout (0: none pending). */
  let layoutDue = 0;
  /** The frame that draws the item pictures decoded since the last one (0: none pending). */
  let drawDue = 0;
  /** Item pictures decode one by one: one drawing for all those of a frame (each drew the whole booth). */
  function drawSoon() {
    if (drawDue || gone) return;
    drawDue = requestAnimationFrame(() => {
      drawDue = 0;
      if (!gone) render();
    });
  }
  /**
   * Perf plan 6: before the booth's first frame, its item pictures go to the GPU one per task and the shelves' programs
   * are compiled off the frame — the first frame (one task of 300 – 470 ms on a phone) then only draws.
   */
  let firstPrep: Promise<void> | null = null;
  const prepareFirst = async () => {
    for (const t of [...textures.values()]) {
      if (gone || failed) return;
      try {
        renderer.initTexture(t);
      } catch {
        return; // drawn by the first frame instead
      }
      await yieldToMain();
    }
    if (gone || failed) return;
    await renderer.compileAsync(shelves, camera, scene).catch(() => undefined);
  };
  function applyLayout() {
    layoutDue = 0;
    if (gone) return;
    resize();
    buildShelves();
    placeFigure();
    if (!ready) {
      firstPrep ??= prepareFirst();
      void firstPrep.then(() => {
        if (gone) return;
        if (!animate) still();
        render();
        start();
      });
      return;
    }
    if (!animate) still();
    render();
    start();
  }
  const requestIdle = (fn: () => void): number =>
    typeof window.requestIdleCallback === 'function'
      ? window.requestIdleCallback(fn, { timeout: 1500 })
      : window.setTimeout(fn, 120);
  const cancelIdle = (id: number) => {
    if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(id);
    else window.clearTimeout(id);
  };
  function schedulePrefetch() {
    if (idle || gone || !ready || !prefetchQueue.length) return;
    idle = requestIdle(prefetchOne);
  }
  function prefetchOne() {
    idle = 0;
    if (gone || failed) return;
    let next = prefetchQueue.shift();
    while (next && built.has(keyOf(next))) next = prefetchQueue.shift();
    if (!next) return;
    const fig = figureFor(next);
    // its shaders are compiled off the frame (with the booth's lights), so its first try-on draws at once
    renderer
      .compileAsync(fig.root, camera, scene)
      .catch(() => undefined)
      .finally(() => schedulePrefetch());
  }

  // the page sets the figure and the layout right after mounting: compile what they need, then draw
  queueMicrotask(() => {
    void Promise.race([
      renderer.compileAsync(scene, camera).catch(() => undefined),
      new Promise((resolve) => window.setTimeout(resolve, 4000)),
    ]).then(() => {
      if (gone) return;
      warm = true;
      render();
    });
  });

  return {
    setLayout(l) {
      layout = l;
      // V26-99 round 2: the shelves of a new layout are built in the frame after the tap's (a new group) — that frame only
      // lays out the page; several layouts build once
      if (layoutDue) return;
      layoutDue = requestAnimationFrame(() => {
        layoutDue = requestAnimationFrame(applyLayout);
      });
    },

    setFigure(f) {
      figure = f;
      placeFigure();
      if (!animate) still();
      render();
      requestAnimationFrame(() => mark('booth:tryon'));
    },
    setHighlight(id) {
      highlight = id;
      applyHighlight();
      render();
    },
    prefetch(figures) {
      prefetchQueue = [...figures];
      schedulePrefetch();
    },
    setAnimate(on) {
      animate = on;
      if (on) start();
      else {
        stop();
        still();
        render();
      }
    },
    dispose() {
      stop();
      unguard();
      gone = true;
      if (layoutDue) cancelAnimationFrame(layoutDue);
      if (drawDue) cancelAnimationFrame(drawDue);
      if (idle) cancelIdle(idle);
      releaseSharedLut(renderer, scene); // V26-99 round 2: the disposed renderer is no longer kept by three's shared LUT
      clearShelves();
      for (const job of afterDraw) job();
      afterDraw = [];
      for (const f of built.values()) disposeTree(f.root, keep);
      built.clear();
      platform?.geometry.dispose();
      for (const m of shared) m.dispose();
      for (const t of textures.values()) t.dispose();
      ramp.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
