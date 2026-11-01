/**
 * The cheering figure next to the S08 countdown (006 REQ-17, REQ-18, V26-27): the viewer's own figure (011) jumping with
 * both arms up, on a transparent canvas the size of its slot. Plays or holds a still frame on request; stops itself on a
 * device too slow for it (under 20 fps for 3 s after a 2 s warm-up, AC-18.6) and while off-screen. The figure fills
 * its slot (V26-30). Decorative: the canvas
 * is `aria-hidden`, the button around it belongs to `CheerChibi`. Loaded lazily (006 NFR-12).
 */
import type { DrawableFigure } from '@sat/shared';
import {
  DirectionalLight,
  HemisphereLight,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  type Texture,
  VSMShadowMap,
  WebGLRenderer,
} from 'three';
import { buildFigure, disposeTree, readChibiPalette, toonRamp } from './figure';

export interface CheerHandle {
  setPlaying(on: boolean): void;
  dispose(): void;
}

const MIN_FPS = 20;
const STALL_MS = 3000;
/** Frames further apart than this (s) come from a throttled window, not from a slow device. */
const THROTTLED_S = 0.5;
const WARMUP_MS = 2000;
/** A still frame: in the air, arms up. */
const STILL_T = 0.62;

export function mountCheer(
  host: HTMLElement,
  figure: DrawableFigure,
  options: { playing: boolean; onStall: () => void },
): CheerHandle {
  const p = readChibiPalette(host);
  const ramp = toonRamp();
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = VSMShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  // the whole bounce stays inside the slot: feet at the low point, hair and hands at the top
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 1.35, 5.1);
  camera.lookAt(0, 1.25, 0);
  scene.add(new HemisphereLight(p.paper, p.paperSide, 1.7));
  // the light comes from the upper left, so the figure's shadow falls to its right on an invisible floor
  const sun = new DirectionalLight(p.paper, 1.5);
  sun.position.set(-2.2, 7, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(512, 512);
  sun.shadow.camera.left = -3;
  sun.shadow.camera.right = 3;
  sun.shadow.camera.top = 4;
  sun.shadow.camera.bottom = -2;
  sun.shadow.camera.far = 20;
  sun.shadow.radius = 6;
  sun.shadow.blurSamples = 12;
  scene.add(sun);
  const floor = new Mesh(
    new PlaneGeometry(8, 8),
    new ShadowMaterial({ color: p.ink, opacity: 0.22, transparent: true }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const fig = buildFigure(p, ramp, figure, { pose: 'cheer' });
  fig.root.rotation.y = -0.15;
  scene.add(fig.root);

  const size = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const render = () => renderer.render(scene, camera);

  let playing = options.playing;
  let visible = true;
  let raf = 0;
  let last = 0;
  let slowSince = 0;
  let startedAt = 0;
  const still = () => {
    fig.tick(STILL_T);
    render();
  };
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const t = now / 1000;
    const dt = last ? t - last : 0;
    last = t;
    if (!startedAt) startedAt = now;
    // a gap over THROTTLED_S is the browser pausing a hidden or covered window, not a slow device: never a stall
    if (now - startedAt < WARMUP_MS || dt > THROTTLED_S) slowSince = 0;
    else if (dt > 1 / MIN_FPS) {
      if (!slowSince) slowSince = now;
      else if (now - slowSince >= STALL_MS) {
        playing = false;
        sync();
        options.onStall();
        return;
      }
    } else slowSince = 0;
    fig.tick(t);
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

  const sizes = new ResizeObserver(() => {
    size();
    if (!raf) still();
  });
  sizes.observe(host);
  size();
  const seen = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    sync();
  });
  seen.observe(host);
  still();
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
      disposeTree(fig.root, new Set<Texture>([ramp]));
      floor.geometry.dispose();
      floor.material.dispose();
      ramp.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
