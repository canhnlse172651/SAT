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
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  ShadowMaterial,
  VSMShadowMap,
  WebGLRenderer,
} from 'three';
import {
  type ChibiFigureObject,
  buildFigure,
  disposeTree,
  readChibiPalette,
  toonRamp,
} from './figure';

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
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = VSMShadowMap;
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
  sun.shadow.radius = 10;
  sun.shadow.blurSamples = 16;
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

  let current: ChibiFigureObject | null = null;
  let yaw = 0;
  const place = (f: DrawableFigure) => {
    if (current) {
      scene.remove(current.root);
      disposeTree(current.root, new Set([ramp]));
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
  const render = () => renderer.render(scene, camera);
  const sync = () => {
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
    render();
  };
  const sizes = new ResizeObserver(resize);
  sizes.observe(host);
  resize();

  // fps sampler (NFR-9): median of the last 60 frame deltas, published about once a second
  const deltas: number[] = [];
  let last = 0;
  let published = 0;
  const sample = (now: number) => {
    if (last) deltas.push(now - last);
    last = now;
    if (deltas.length > 60) deltas.shift();
    if (now - published < 1000 || deltas.length < 10) return;
    published = now;
    const sorted = [...deltas].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
    if (median > 0) host.dataset['fps'] = String(Math.round(1000 / median));
  };

  let raf = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    sample(now);
    current?.tick(now / 1000);
    render();
  };
  const start = () => {
    if (raf || !options.animate) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  if (running) start();
  sync();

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
      stop();
      sizes.disconnect();
      if (interactive) {
        renderer.domElement.removeEventListener('pointerdown', down);
        renderer.domElement.removeEventListener('pointermove', move);
        renderer.domElement.removeEventListener('pointerup', up);
        renderer.domElement.removeEventListener('pointercancel', up);
      }
      disposeTree(scene);
      ramp.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
