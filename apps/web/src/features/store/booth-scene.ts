/**
 * The 3D shop booth of S24 (017 REQ-18, REQ-19, REQ-21, V26-33) — a lazy chunk with `three` and the shared chibi figure.
 * The page lays the booth out in the DOM (a stage cell for the figure, one cell per shelf item holding its floating price),
 * so prices never overlap (NFR-13) and the buttons are the accessible list (AC-21.1). This scene draws behind them, at the
 * cells' rectangles: a board under every shelf row, every item as a thick plaque with its picture on a small stand, a
 * platform and the HV's figure trying on the chosen item. Glow on the focused / chosen item (AC-21.2). Idle motion unless
 * the device asks for less motion or runs under 20 fps for 5 s (AC-21.4, AC-21.5); a lost context or a throw → `onFail`
 * (the page shows the 2D Store, AC-21.3). The QA element carries `data-fps`.
 */
import type { DrawableFigure } from '@sat/shared';
import {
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
import { createFrameWatchdog } from '../game/frame-watchdog';
import {
  type ChibiFigureObject,
  buildFigure,
  disposeTree,
  readChibiPalette,
  toonRamp,
} from '../chibi/figure';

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
  dispose(): void;
}

export interface BoothOptions {
  animate: boolean;
  /** The first frame with figure and shelves is on screen. */
  onReady: () => void;
  /** AC-21.5: under 20 fps for 5 s of motion. */
  onSlow: () => void;
  /** AC-21.3: no context, a lost context or a failing frame. */
  onFail: () => void;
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
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  mount.appendChild(renderer.domElement);

  let failed = false;
  const fail = () => {
    if (failed) return;
    failed = true;
    o.onFail();
  };
  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    fail();
  });

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.set(0, 0, DISTANCE);
  camera.lookAt(0, 0, 0);
  scene.add(new HemisphereLight(p.paper, p.paperSide, 1.7));
  const sun = new DirectionalLight(p.paper, 1.5);
  sun.position.set(-4, 6, 8);
  scene.add(sun);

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
  let platform: Mesh | null = null;
  let figure: DrawableFigure | null = null;

  const clearShelves = () => {
    shelves.traverse((obj) => {
      if (obj instanceof Mesh) obj.geometry.dispose();
    });
    for (const m of faces) m.dispose();
    shelves.clear();
    shown = [];
    faces = [];
  };

  const buildShelves = () => {
    clearShelves();
    if (!layout) return;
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
      shelves.add(board);
    }
    layout.spots.forEach((s, i) => {
      const size = Math.min(s.rect.w, s.rect.h) * k;
      const c = toWorld(s.rect.x + s.rect.w / 2, s.rect.y + s.rect.h);
      const item = new Group();
      item.position.set(c.x, c.y, 0);
      const stand = new Mesh(
        new CylinderGeometry(size * 0.05, size * 0.16, size * 0.16, 16),
        standMat,
      );
      stand.position.y = size * 0.08;
      item.add(stand);
      const plaque = new Group();
      plaque.position.y = size * 0.16 + size * 0.38;
      let tex = textures.get(s.id);
      if (!tex) {
        tex = artTexture(s.art, paper, line, () => render());
        textures.set(s.id, tex);
        keep.add(tex);
      }
      const face = new MeshBasicMaterial({ map: tex });
      faces.push(face);
      const card = new Mesh(new BoxGeometry(size * 0.76, size * 0.76, size * 0.09), [
        plaqueSide,
        plaqueSide,
        plaqueSide,
        plaqueSide,
        face,
        face,
      ]);
      plaque.add(card);
      const glow = new Mesh(new RingGeometry(size * 0.5, size * 0.6, 40), glowFocus);
      glow.position.z = -size * 0.08;
      glow.visible = false;
      plaque.add(glow);
      item.add(plaque);
      shelves.add(item);
      shown.push({ id: s.id, plaque, glow, phase: i * 0.9 });
    });
    applyHighlight();
  };

  const placeFigure = () => {
    if (current) {
      figureSlot.remove(current.root);
      disposeTree(current.root, keep);
      current = null;
    }
    if (platform) {
      figureSlot.remove(platform);
      platform.geometry.dispose();
      platform = null;
    }
    if (!layout || !figure) return;
    const st = layout.stage;
    // fits the stage both ways: the big head is about as wide as the figure is tall / 1.6
    const scale = Math.min((st.h * k * 0.72) / FIGURE_H, (st.w * k * 0.55) / (FIGURE_H / 1.6));
    const feet = toWorld(st.x + st.w / 2, st.y + st.h - st.h * 0.1);
    platform = new Mesh(
      new CylinderGeometry(0.75 * scale, 0.82 * scale, 0.12 * scale, 40),
      platformMat,
    );
    platform.position.set(feet.x, feet.y - 0.06 * scale, 0.2);
    figureSlot.add(platform);
    current = buildFigure(p, ramp, figure, { pose: 'showcase' });
    current.root.scale.setScalar(scale);
    current.root.position.set(feet.x, feet.y, 0.2);
    current.root.rotation.y = -0.25;
    figureSlot.add(current.root);
  };

  const applyHighlight = () => {
    for (const s of shown) s.glow.visible = s.id === highlight;
  };

  let animate = o.animate;
  let ready = false;
  const render = () => {
    if (failed) return;
    try {
      renderer.render(scene, camera);
    } catch {
      fail();
      return;
    }
    if (!ready && layout && current) {
      ready = true;
      mark('booth:drawn');
      o.onReady();
    }
  };
  const still = () => {
    for (const s of shown) {
      s.plaque.rotation.y = 0;
      s.plaque.position.x = 0;
    }
    current?.tick(0);
  };

  const watchdog = createFrameWatchdog();
  const deltas: number[] = [];
  let last = 0;
  let published = 0;
  let raf = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (last) {
      const dt = now - last;
      deltas.push(dt);
      if (deltas.length > 60) deltas.shift();
      if (watchdog.sample(dt)) {
        // AC-21.5: still until the HV leaves S24, no message
        animate = false;
        stop();
        still();
        render();
        o.onSlow();
        return;
      }
    }
    last = now;
    if (now - published >= 1000 && deltas.length >= 10) {
      published = now;
      const sorted = [...deltas].sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
      if (median > 0) qa.dataset['fps'] = String(Math.round(1000 / median));
    }
    const t = now / 1000;
    for (const s of shown) s.plaque.rotation.y = Math.sin(t * 0.9 + s.phase) * 0.35;
    current?.tick(t);
    render();
  };
  const start = () => {
    if (raf || !animate || failed) return;
    last = 0;
    watchdog.reset();
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const resize = () => {
    if (!layout) return;
    renderer.setSize(layout.width, layout.height, false);
    camera.aspect = layout.width / Math.max(1, layout.height);
    camera.updateProjectionMatrix();
    k = VIEW_H / Math.max(1, layout.height);
  };

  return {
    setLayout(l) {
      layout = l;
      resize();
      buildShelves();
      placeFigure();
      if (!animate) still();
      render();
      start();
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
      clearShelves();
      if (current) disposeTree(current.root, keep);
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
