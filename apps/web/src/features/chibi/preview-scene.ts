/**
 * The chibi preview of S10 (011 REQ-16): one figure on a soft shadow. In the "Nhân vật của tôi" modal it is `interactive`
 * — turned by dragging or by "Xoay trái" / "Xoay phải" (AC-16.6) and redrawn at once on every choice (AC-16.4, NFR-9);
 * the S10 area is display-only (AC-16.1) and pauses its loop while the modal is open (`setRunning`). Still (no idle
 * animation) when the device asks for less motion (AC-16.16). The host carries for QA `data-rotation` (degrees),
 * `data-figure` (alt text, visible colours), `data-figure-code` (encoded figure, hidden colours included), `data-animate`
 * and `data-fps` (median frames per second while animating).
 */
import { type ChibiFigure, type DrawableFigure, describeFigure, encodeFigure } from '@sat/shared';
import {
  CanvasTexture,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  ShadowMaterial,
  WebGLRenderer,
} from 'three';
import {
  type ChibiFigureObject,
  buildFigure,
  disposeTree,
  readChibiPalette,
  toonRamp,
} from './figure';
import { guardContext } from './context-guard';
import {
  DECOR_FRAME_MS,
  DECOR_SHADOW_MS,
  freezeStatic,
  releaseSharedLut,
  wantsAntialias,
} from './scene-perf';
import { createAdaptiveQuality, qualityLevels } from './adaptive-quality';
import { qaHooksEnabled } from '../../lib/qa-hooks';

export interface PreviewHandle {
  setFigure(f: DrawableFigure): void;
  /** Turns the figure around its vertical axis by `rad` (positive = to the right). */
  rotateBy(rad: number): void;
  /** Starts / stops the animation loop (the S10 area stops while the modal shows its own preview). */
  setRunning(on: boolean): void;
  dispose(): void;
}

export interface PreviewOptions {
  /** Idle animation; false when the device asks for less motion. */
  animate: boolean;
  /** Drag to turn (the modal); false for the display-only S10 area. Default true. */
  interactive?: boolean;
  /**
   * V26-99 P3-1: the context was lost and not restored within 3 s (the S27 lobby shows its 3D error screen). A context
   * that comes back in time only redraws the figure as it is.
   */
  onContextFail?: () => void;
}

const mark = (name: string) => {
  if (typeof performance !== 'undefined' && typeof performance.mark === 'function')
    performance.mark(name);
};

export function mountPreview(
  host: HTMLElement,
  figure: DrawableFigure,
  options: PreviewOptions,
): PreviewHandle {
  const interactive = options.interactive ?? true;
  const p = readChibiPalette(host);
  const ramp = toonRamp();
  const renderer = new WebGLRenderer({ antialias: wantsAntialias(), alpha: true });
  const maxRatio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(maxRatio);
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  // V26-99 P0-5: a filtered PCF shadow (5 taps) instead of VSM's 16-sample blur, redrawn only when the figure moved
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.touchAction = interactive ? 'pan-y' : 'auto';
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 1.55, 6.4);
  camera.lookAt(0, 1.12, 0);
  scene.add(new HemisphereLight(p.paper, p.paperSide, 1.6));
  const sun = new DirectionalLight(p.paper, 1.6);
  sun.position.set(-3, 7, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 8;
  scene.add(sun);
  const floor = new Mesh(
    new PlaneGeometry(20, 20),
    new ShadowMaterial({ color: p.ink, opacity: 0.16, transparent: true }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // soft round contact shadow under the feet
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const g = canvas.getContext('2d');
  if (g) {
    const hex = p.ink.getHex();
    const rgb = [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255].join(', ');
    const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, `rgba(${rgb}, 0.32)`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
  }
  const blobTex = new CanvasTexture(canvas);
  blobTex.colorSpace = SRGBColorSpace;
  const blob = new Mesh(
    new PlaneGeometry(1.8, 1.1),
    new MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }),
  );
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.004;
  scene.add(blob);
  // V26-99 P0-2: lights, floor and contact shadow never move (only the figure does)
  scene.matrixAutoUpdate = false;
  for (const o of scene.children) freezeStatic(o);

  /** Something changed (figure, rotation, size): the next frame draws it and its shadow at once. */
  let dirty = true;
  let shadowAt = -Infinity;
  let current: ChibiFigureObject | null = null;
  /** A replaced figure leaves the GPU only after its successor was drawn (their shaders stay compiled, V26-99 P2-3). */
  let retired: ChibiFigureObject[] = [];
  let yaw = 0;
  const place = (f: DrawableFigure) => {
    dirty = true;
    if (current) {
      scene.remove(current.root);
      retired.push(current);
    }
    current = buildFigure(p, ramp, f, { pose: 'showcase' });
    current.root.rotation.y = yaw;
    scene.add(current.root);
    host.dataset['figure'] = describeFigure(f);
    // the default figure has no code (its neutral body is never saved)
    host.dataset['figureCode'] = f.base === 'neutral' ? '' : encodeFigure(f as ChibiFigure);
  };
  place(figure);

  let running = options.animate;
  // V26-99 P2-5: every shader is compiled off the main thread before the first frame (no long task on opening)
  let warm = false;
  const render = () => {
    if (!warm) return;
    const now = performance.now();
    if (dirty || now - shadowAt >= DECOR_SHADOW_MS) {
      renderer.shadowMap.needsUpdate = true;
      shadowAt = now;
    }
    dirty = false;
    renderer.render(scene, camera);
    if (retired.length) {
      for (const r of retired) disposeTree(r.root, new Set([ramp]));
      retired = [];
    }
  };
  const sync = () => {
    dirty = true;
    if (current) current.root.rotation.y = yaw;
    host.dataset['rotation'] = String(Math.round(((((yaw * 180) / Math.PI) % 360) + 360) % 360));
    host.dataset['animate'] = String(options.animate && running);
    if (!options.animate || !running) {
      current?.tick(0);
      render();
    }
  };

  // drag to turn (AC-16.6) — the modal only
  let dragX: number | null = null;
  const down = (e: PointerEvent) => {
    dragX = e.clientX;
    renderer.domElement.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (dragX === null) return;
    yaw += (e.clientX - dragX) * 0.012;
    dragX = e.clientX;
    sync();
  };
  const up = () => {
    dragX = null;
  };
  if (interactive) {
    renderer.domElement.addEventListener('pointerdown', down);
    renderer.domElement.addEventListener('pointermove', move);
    renderer.domElement.addEventListener('pointerup', up);
    renderer.domElement.addEventListener('pointercancel', up);
  }

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
    render();
  };
  const sizes = new ResizeObserver(resize);
  sizes.observe(host);
  resize();

  // fps sampler (NFR-9): median of the last 60 frame deltas of the loop, published about once a second — a QA hook,
  // only under automation / ?qa=1 (V26-99 P0-3)
  const qa = qaHooksEnabled();
  const deltas: number[] = [];
  let last = 0;
  let published = 0;
  const sample = (now: number) => {
    if (!qa) return;
    if (last) deltas.push(now - last);
    last = now;
    if (deltas.length > 60) deltas.shift();
    if (now - published < 1000 || deltas.length < 10) return;
    published = now;
    const sorted = [...deltas].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
    if (median > 0) host.dataset['fps'] = String(Math.round(1000 / median));
  };

  // V26-99 P2-6: the loop's real frame gaps drive the adaptive quality (resolution, shadow detail, idle-wave rate)
  let decorMs = DECOR_FRAME_MS;
  const quality = createAdaptiveQuality({
    levels: qualityLevels(maxRatio),
    onChange: (level) => {
      decorMs = level.decorFps >= 30 ? DECOR_FRAME_MS : 1000 / level.decorFps - 3;
      const size = 1024 * level.shadowScale;
      if (sun.shadow.mapSize.x !== size) {
        sun.shadow.mapSize.set(size, size);
        sun.shadow.map?.dispose();
        sun.shadow.map = null;
      }
      renderer.setPixelRatio(level.pixelRatio);
      resize();
    },
  });
  // V26-99 P0-1: the idle wave at about 30 fps; a turn / a new figure is drawn on the very next frame
  let raf = 0;
  let decorAt = -Infinity;
  let tickAt = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    sample(now);
    if (tickAt) quality.frame(now - tickAt);
    tickAt = now;
    if (!dirty && now - decorAt < decorMs) return;
    decorAt = now;
    current?.tick(now / 1000);
    render();
  };
  const start = () => {
    if (raf || !options.animate) return;
    last = 0;
    tickAt = 0;
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  let disposed = false;
  void Promise.race([
    renderer.compileAsync(scene, camera).catch(() => undefined),
    new Promise((resolve) => window.setTimeout(resolve, 4000)),
  ]).then(() => {
    if (disposed) return;
    warm = true;
    dirty = true;
    render();
  });
  if (running) start();
  sync();

  const unguard = guardContext(renderer, {
    restored: () => {
      dirty = true;
      render();
    },
    failed: () => options.onContextFail?.(),
  });

  return {
    setFigure(f) {
      place(f);
      sync();
      render();
      // NFR-9 "fg:pick → fg:applied": the new figure is on screen at the next frame
      requestAnimationFrame(() => mark('fg:applied'));
    },
    rotateBy(rad) {
      yaw += rad;
      sync();
    },
    setRunning(on) {
      running = on;
      if (on) start();
      else stop();
      sync();
    },
    dispose() {
      disposed = true;
      stop();
      unguard();
      sizes.disconnect();
      if (interactive) {
        renderer.domElement.removeEventListener('pointerdown', down);
        renderer.domElement.removeEventListener('pointermove', move);
        renderer.domElement.removeEventListener('pointerup', up);
        renderer.domElement.removeEventListener('pointercancel', up);
      }
      releaseSharedLut(renderer, scene); // V26-99 round 2: the disposed renderer is no longer kept by three's shared LUT
      disposeTree(scene);
      for (const r of retired) disposeTree(r.root, new Set([ramp]));
      retired = [];
      ramp.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
