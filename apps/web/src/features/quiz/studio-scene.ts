/**
 * The S25 studio (018 REQ-6): the HV's own chibi (011) and the fixed MC chibi seated side by side behind a desk, a show
 * ring behind them and stage lights, on a transparent canvas over the page's token background. Decorative only (the canvas
 * is `aria-hidden`; the MC's words are text in the page — AC-14.2). Still frame on request (reduced motion, AC-14.4) and
 * after 5 s under 20 fps (AC-14.5); a lost WebGL context reports an error so the page switches to 2D (AC-14.3).
 * Loaded lazily (NFR-1).
 */
import type { DrawableFigure } from '@sat/shared';
import {
  BoxGeometry,
  CylinderGeometry,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  PerspectiveCamera,
  PointLight,
  Scene,
  SphereGeometry,
  type Texture,
  TorusGeometry,
  WebGLRenderer,
} from 'three';
import { buildFigure, disposeTree, readChibiPalette, toonRamp } from '../chibi/figure';

export interface StudioHandle {
  setMoving(on: boolean): void;
  /** Frames per second over the last second (QA, NFR-3). */
  fps(): number;
  dispose(): void;
}

const MIN_FPS = 20;
const STALL_MS = 5000;
const WARMUP_MS = 2000;
const THROTTLED_S = 0.5;

export function mountStudio(
  host: HTMLElement,
  figures: { player: DrawableFigure; host: DrawableFigure },
  options: { moving: boolean; onStall: () => void; onError: () => void },
): StudioHandle {
  const p = readChibiPalette(host);
  const ramp = toonRamp();
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);
  const lost = (e: Event) => {
    e.preventDefault();
    options.onError();
  };
  renderer.domElement.addEventListener('webglcontextlost', lost);

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 60);
  scene.add(new HemisphereLight(p.paper, p.paperSide, 1.5));
  const key = new DirectionalLight(p.paper, 1.3);
  key.position.set(1.5, 6, 5);
  scene.add(key);

  const toon = (color: typeof p.brand) => new MeshToonMaterial({ color, gradientMap: ramp });
  const glow = (color: typeof p.brand) => new MeshBasicMaterial({ color });

  // the show ring behind the pair
  const ring = new Mesh(new TorusGeometry(0.85, 0.09, 16, 64), toon(p.medal[0]));
  ring.position.set(0, 1.95, -1.6);
  const disc = new Mesh(new CylinderGeometry(0.76, 0.76, 0.04, 48), toon(p.brandStrong));
  disc.rotation.x = Math.PI / 2;
  disc.position.set(0, 1.95, -1.65);
  scene.add(ring, disc);

  // stage lights along the back wall
  const bulbs: Mesh[] = [];
  for (let k = -4; k <= 4; k += 1) {
    if (Math.abs(k) < 2) continue;
    const bulb = new Mesh(new SphereGeometry(0.07, 12, 8), glow(p.medal[0]));
    bulb.position.set(k * 0.62, 1.2 + 0.25 * Math.cos(k), -1.7);
    bulbs.push(bulb);
    scene.add(bulb);
  }
  const spot = new PointLight(p.brand, 6, 6);
  spot.position.set(0, 2.6, 1.2);
  scene.add(spot);

  // stools and the desk in front of the pair
  for (const x of [-0.78, 0.78]) {
    const stool = new Mesh(new CylinderGeometry(0.28, 0.24, 0.5, 20), toon(p.ink2));
    stool.position.set(x, 0.25, -0.05);
    scene.add(stool);
  }
  const desk = new Mesh(new BoxGeometry(2.9, 0.62, 0.55), toon(p.paper));
  desk.position.set(0, 0.52, 0.72);
  const band = new Mesh(new BoxGeometry(2.92, 0.12, 0.57), toon(p.brand));
  band.position.set(0, 0.7, 0.72);
  scene.add(desk, band);

  // the HV on the left, turned a little towards the MC on the right (AC-6.1, AC-6.2)
  const player = buildFigure(p, ramp, figures.player, { pose: 'sit' });
  player.root.position.set(-0.78, 0.08, -0.05);
  player.root.rotation.y = 0.35;
  const mc = buildFigure(p, ramp, figures.host, { pose: 'host', phase: 1.7 });
  mc.root.position.set(0.78, 0.08, -0.05);
  mc.root.rotation.y = -0.35;
  scene.add(player.root, mc.root);

  const size = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // both figures and the ring stay in view from a portrait phone to a wide desktop
    const distance = Math.min(14, 8.4 / Math.min(1.2, camera.aspect));
    camera.position.set(0, 1.9, distance);
    camera.lookAt(0, 1.05, 0);
    camera.updateProjectionMatrix();
  };
  const render = () => renderer.render(scene, camera);
  const pose = (t: number) => {
    player.tick(t);
    mc.tick(t);
    ring.rotation.z = 0.25 * Math.sin(t * 0.4);
    bulbs.forEach((b, k) => b.scale.setScalar(0.85 + 0.25 * Math.max(0, Math.sin(t * 2 + k))));
  };

  let moving = options.moving;
  let raf = 0;
  let last = 0;
  let slowSince = 0;
  let startedAt = 0;
  let frames: number[] = [];
  const still = () => {
    pose(0);
    render();
  };
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const t = now / 1000;
    const dt = last ? t - last : 0;
    last = t;
    frames = [...frames.filter((f) => now - f < 1000), now];
    if (!startedAt) startedAt = now;
    if (now - startedAt < WARMUP_MS || dt > THROTTLED_S) slowSince = 0;
    else if (dt > 1 / MIN_FPS) {
      if (!slowSince) slowSince = now;
      else if (now - slowSince >= STALL_MS) {
        moving = false;
        sync();
        options.onStall();
        return;
      }
    } else slowSince = 0;
    try {
      pose(t);
      render();
    } catch {
      cancelAnimationFrame(raf);
      options.onError();
    }
  };
  const sync = () => {
    if (moving) {
      if (!raf) {
        last = 0;
        slowSince = 0;
        startedAt = 0;
        raf = requestAnimationFrame(frame);
      }
    } else {
      cancelAnimationFrame(raf);
      raf = 0;
      still();
    }
  };

  const sizes = new ResizeObserver(() => {
    size();
    if (!raf) still();
  });
  sizes.observe(host);
  size();
  still();
  sync();

  return {
    setMoving(on: boolean) {
      moving = on;
      sync();
    },
    fps: () => (raf ? frames.length : 0),
    dispose() {
      moving = false;
      cancelAnimationFrame(raf);
      raf = 0;
      sizes.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      disposeTree(scene, new Set<Texture>([ramp]));
      ramp.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
