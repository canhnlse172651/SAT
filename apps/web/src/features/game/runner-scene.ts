/**
 * S23's 3D scene (017 REQ-4, REQ-5), loaded lazily: the HV's own chibi (`pose: 'run'`) seen from behind on a three-lane
 * paper track — pooled lane stripes, `InstancedMesh` coins, pooled obstacles, question gate arches that turn green / red
 * (AC-5.3, AC-5.4), a blob shadow and fog. No shadow maps, pixel ratio ≤ 1.5 (NFR-3). It only draws: the run itself is the
 * pure `Engine`, which `RunPage` steps every frame before calling `frame()`.
 */
import type { DrawableFigure } from '@sat/shared';
import {
  BoxGeometry,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import {
  type ChibiFigureObject,
  buildFigure,
  disposeTree,
  readChibiPalette,
  toonRamp,
} from '../chibi/figure';
import { type ContextGuardHooks, guardContext } from '../chibi/context-guard';
import { freezeStatic, releaseSharedLut } from '../chibi/scene-perf';
import type { Engine } from './engine/engine';
import type { Lane, ObstacleKind } from './engine/track';

export interface RunnerHandle {
  /** Draws the engine's current state. */
  frame(nowMs: number): void;
  /** Screen position (px, relative to the host) of a point above a lane at track distance `d`, or null when off screen. */
  project(lane: Lane, d: number): { x: number; y: number } | null;
  /**
   * Perf plan 6: compiles the run's shaders off the frame (in parallel where the browser can), at most `capMs` — the
   * first frame then only draws (it was a task of ~220 ms on a phone).
   */
  warm(capMs: number): Promise<void>;
  dispose(): void;
}

const LANE_W = 1.7;
const VIEW = 90;
const STRIPE_STEP = 6;
const MAX_COINS = 96;
const POOL = 24;
const laneX = (lane: number) => lane * LANE_W;

export function mountRunner(
  host: HTMLElement,
  figure: DrawableFigure,
  engine: Engine,
  /** V26-99 P3-1: the context's loss, return and failure to return within 3 s (the page pauses / resumes the run). */
  context?: ContextGuardHooks,
): RunnerHandle {
  const p = readChibiPalette(host);
  const ramp = toonRamp();
  const toon = (color: Color) => new MeshToonMaterial({ color, gradientMap: ramp });
  const renderer = new WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(p.paperSide);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);
  // the scene is drawn every frame: once three has the context back the next frame uploads and draws it again
  const unguard = context ? guardContext(renderer, context) : () => undefined;

  const scene = new Scene();
  scene.fog = new Fog(p.paperSide, 30, VIEW);
  const camera = new PerspectiveCamera(58, 1, 0.1, 200);
  camera.position.set(0, 3.4, 6.2);
  camera.lookAt(0, 1.2, -8);
  scene.add(new HemisphereLight(p.paper, p.paperSide, 1.7));
  const sun = new DirectionalLight(p.paper, 1.2);
  sun.position.set(-4, 8, 6);
  scene.add(sun);
  // V26-99 P0-2: the root, the lights, the ground and the parts inside every pooled obstacle / gate never move on their
  // own (the pools and gates are moved as wholes)
  scene.matrixAutoUpdate = false;
  for (const l of scene.children) freezeStatic(l);

  // ground and lane stripes (pooled, scrolled with the distance)
  const road = getComputedStyle(host).getPropertyValue('--runner-road').trim();
  const ground = new Mesh(
    new PlaneGeometry(LANE_W * 3 + 2, 400),
    toon(road ? new Color(road) : p.paper),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = -150;
  freezeStatic(ground);
  scene.add(ground);
  const stripeMat = new MeshBasicMaterial({ color: p.ink2 });
  const stripes: Mesh[] = [];
  for (let k = 0; k < Math.ceil(VIEW / STRIPE_STEP) + 2; k += 1)
    for (const x of [-LANE_W / 2, LANE_W / 2]) {
      const s = new Mesh(new BoxGeometry(0.06, 0.01, 2.2), stripeMat);
      s.position.set(x, 0.005, 0);
      scene.add(s);
      stripes.push(s);
    }

  // coins
  const coinMat = new MeshToonMaterial({
    color: p.medal[0],
    emissive: p.medal[0].clone().multiplyScalar(0.25),
    gradientMap: ramp,
  });
  const coins = new InstancedMesh(new CylinderGeometry(0.32, 0.32, 0.08, 20), coinMat, MAX_COINS);
  scene.add(coins);
  const m = new Matrix4();
  const q = new Quaternion();
  const up = new Vector3(1, 0, 0);
  const scale = new Vector3(1, 1, 1);
  // scratch for the coins of every frame (V26-99 P0-7: nothing allocated per frame)
  const Y = new Vector3(0, 1, 0);
  const spin = new Quaternion();
  const at = new Vector3();
  q.setFromAxisAngle(up, Math.PI / 2);

  // obstacles: pools per kind
  const kindMesh: Record<ObstacleKind, () => Group> = {
    low: () => {
      const g = new Group();
      const bar = new Mesh(new BoxGeometry(LANE_W * 0.9, 0.5, 0.4), toon(p.brand));
      bar.position.y = 0.25;
      g.add(bar);
      return g;
    },
    high: () => {
      const g = new Group();
      const bar = new Mesh(new BoxGeometry(LANE_W * 0.95, 0.35, 0.35), toon(p.primary));
      bar.position.y = 1.55;
      g.add(bar);
      for (const s of [-1, 1]) {
        const post = new Mesh(new BoxGeometry(0.12, 1.7, 0.12), toon(p.ink2));
        post.position.set((s * LANE_W * 0.95) / 2, 0.85, 0);
        g.add(post);
      }
      return g;
    },
    block: () => {
      const g = new Group();
      const box = new Mesh(new BoxGeometry(LANE_W * 0.85, 2.2, 1.2), toon(p.ink2));
      box.position.y = 1.1;
      g.add(box);
      return g;
    },
  };
  const pools: Record<ObstacleKind, Group[]> = { low: [], high: [], block: [] };
  for (const kind of ['low', 'high', 'block'] as const)
    for (let k = 0; k < POOL; k += 1) {
      const g = kindMesh[kind]();
      for (const part of g.children) freezeStatic(part);
      g.visible = false;
      scene.add(g);
      pools[kind].push(g);
    }

  // question gates: three arches, tinted on pass
  const gateMat = [toon(p.primary), toon(p.primary), toon(p.primary)];
  const gates = ([-1, 0, 1] as const).map((lane, k) => {
    const g = new Group();
    const mat = gateMat[k] ?? toon(p.primary);
    for (const s of [-1, 1]) {
      const post = new Mesh(new BoxGeometry(0.14, 2.6, 0.14), mat);
      post.position.set((s * LANE_W * 0.92) / 2, 1.3, 0);
      g.add(post);
    }
    const top = new Mesh(new BoxGeometry(LANE_W * 0.92, 0.18, 0.14), mat);
    top.position.y = 2.6;
    g.add(top);
    g.position.x = laneX(lane);
    for (const part of g.children) freezeStatic(part);
    g.visible = false;
    scene.add(g);
    return g;
  });
  const okColor = p.colors.green;
  const badColor = p.colors.red;
  const flashArch = new Mesh(
    new BoxGeometry(LANE_W * 0.95, 2.8, 0.1),
    new MeshBasicMaterial({ color: okColor, transparent: true, opacity: 0.35 }),
  );
  flashArch.visible = false;
  scene.add(flashArch);

  // the HV's figure, from behind, and its blob shadow
  const runner: ChibiFigureObject = buildFigure(p, ramp, figure, { pose: 'run', lowDetail: true });
  runner.root.rotation.y = Math.PI;
  runner.root.scale.setScalar(0.62);
  scene.add(runner.root);
  const blob = new Mesh(
    new CircleGeometry(0.5, 24),
    new MeshBasicMaterial({ color: p.ink, transparent: true, opacity: 0.18, depthWrite: false }),
  );
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.01;
  scene.add(blob);

  let shownX = 0;
  const used: Record<ObstacleKind, number> = { low: 0, high: 0, block: 0 };
  const KINDS = ['low', 'high', 'block'] as const;
  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const sizes = new ResizeObserver(resize);
  sizes.observe(host);
  resize();

  const frame = (nowMs: number) => {
    const s = engine.state;
    const d0 = s.distance;
    const z = (d: number) => -(d - d0);

    for (let k = 0; k < stripes.length; k += 1) {
      const stripe = stripes[k] as Mesh;
      const row = Math.floor(k / 2);
      stripe.position.z = -((row * STRIPE_STEP - (d0 % STRIPE_STEP)) % (VIEW + STRIPE_STEP)) + 2;
    }

    let c = 0;
    used.low = 0;
    used.high = 0;
    used.block = 0;
    for (const row of engine.track.rows) {
      const ahead = row.d - d0;
      if (ahead < -2 || ahead > VIEW) continue;
      if (row.type === 'coin') {
        if (c >= MAX_COINS) continue;
        spin.setFromAxisAngle(Y, nowMs / 300 + row.id).multiply(q);
        m.compose(at.set(laneX(row.lane), 0.7, z(row.d)), spin, scale);
        coins.setMatrixAt(c, m);
        c += 1;
      } else {
        for (const o of row.obstacles) {
          const g = pools[o.kind][used[o.kind]];
          if (!g) continue;
          used[o.kind] += 1;
          g.visible = true;
          g.position.set(laneX(o.lane), 0, z(row.d));
        }
      }
    }
    coins.count = c;
    coins.instanceMatrix.needsUpdate = true;
    for (const kind of KINDS)
      for (let k = used[kind]; k < POOL; k += 1) {
        const g = pools[kind][k];
        if (g) g.visible = false;
      }

    const gateAhead = s.question ? s.question.gateD - d0 : -1;
    for (const g of gates) {
      g.visible = gateAhead >= 0 && gateAhead <= VIEW;
      g.position.z = z(s.question?.gateD ?? 0);
    }
    flashArch.visible = !!s.flash;
    if (s.flash) {
      flashArch.position.set(laneX(s.flash.lane), 1.4, -0.6);
      (flashArch.material as MeshBasicMaterial).color.copy(s.flash.ok ? okColor : badColor);
    }

    // runner: lane glide, jump arc, slide crouch, blink while the obstacle grace lasts
    shownX += (laneX(s.lane) - shownX) * 0.25;
    const jumpP = s.jumpMs > 0 ? 1 - s.jumpMs / 600 : 0;
    runner.root.position.set(shownX, 4 * 1.3 * jumpP * (1 - jumpP), 0);
    runner.root.scale.set(0.62, s.slideMs > 0 ? 0.36 : 0.62, 0.62);
    runner.root.visible = !(s.t < s.graceUntil && Math.floor(nowMs / 120) % 2 === 0);
    if (s.phase === 'running') runner.tick(s.t / 1000);
    blob.position.x = shownX;
    renderer.render(scene, camera);
  };

  const v = new Vector3();
  return {
    frame,
    warm(capMs) {
      return Promise.race([
        renderer.compileAsync(scene, camera).then(
          () => undefined,
          () => undefined,
        ),
        new Promise<void>((resolve) => window.setTimeout(resolve, capMs)),
      ]);
    },
    project(lane, d) {
      const w = host.clientWidth;
      const h = host.clientHeight;
      v.set(laneX(lane), 2.2, -(d - engine.state.distance)).project(camera);
      if (v.z > 1 || !w || !h) return null;
      return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h };
    },
    dispose() {
      sizes.disconnect();
      unguard();
      releaseSharedLut(renderer, scene); // V26-99 round 2: the disposed renderer is no longer kept by three's shared LUT
      disposeTree(scene);
      ramp.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
