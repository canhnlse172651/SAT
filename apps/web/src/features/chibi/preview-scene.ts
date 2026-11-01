/**
 * S10 "Nhân vật của tôi" 3D preview (011 REQ-16): one figure on a soft shadow, turned by dragging or by "Xoay trái" /
 * "Xoay phải" (AC-16.6), redrawn at once on every choice (AC-16.4, NFR-9). Still (no idle animation) when the device asks
 * for less motion (NFR-10). The host carries `data-rotation` (degrees) and `data-figure` for QA.
 */
import { type DrawableFigure, describeFigure } from '@sat/shared';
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
  dispose(): void;
}

export function mountPreview(
  host: HTMLElement,
  figure: DrawableFigure,
  options: { animate: boolean },
): PreviewHandle {
  const p = readChibiPalette(host);
  const ramp = toonRamp();
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = VSMShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.touchAction = 'pan-y';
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
  };
  place(figure);

  const render = () => renderer.render(scene, camera);
  const sync = () => {
    if (current) current.root.rotation.y = yaw;
    host.dataset['rotation'] = String(Math.round(((((yaw * 180) / Math.PI) % 360) + 360) % 360));
    if (!options.animate) {
      current?.tick(0);
      render();
    }
  };

  // drag to turn (AC-16.6)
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
  renderer.domElement.addEventListener('pointerdown', down);
  renderer.domElement.addEventListener('pointermove', move);
  renderer.domElement.addEventListener('pointerup', up);
  renderer.domElement.addEventListener('pointercancel', up);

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

  let raf = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    current?.tick(now / 1000);
    render();
  };
  if (options.animate) raf = requestAnimationFrame(frame);
  sync();

  return {
    setFigure(f) {
      place(f);
      sync();
      render();
    },
    rotateBy(rad) {
      yaw += rad;
      sync();
    },
    dispose() {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      renderer.domElement.removeEventListener('pointerdown', down);
      renderer.domElement.removeEventListener('pointermove', move);
      renderer.domElement.removeEventListener('pointerup', up);
      renderer.domElement.removeEventListener('pointercancel', up);
      disposeTree(scene);
      ramp.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
