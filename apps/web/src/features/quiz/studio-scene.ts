/**
 * The S25 studio (018 REQ-6, V26-36 colours of the reference set): a TV quiz set — a navy round stage with a glowing cyan
 * edge, a blue rail with cyan stripes and round white lamps, pale blue sweeping beams, a gold-framed board with the name
 * in Chinese (V26-37), one row of audience silhouettes on both sides of it, and
 * rows of dark blue audience silhouettes against a lit back wall — with the HV's own chibi (011) and the fixed MC chibi seated side
 * by side behind a desk; the HV reacts happy after a right answer and sad after a wrong one (`setMood`). Transparent
 * canvas over the page's token background. Decorative only (the canvas
 * is `aria-hidden`; the MC's words are text in the page — AC-14.2). Still frame on request (reduced motion, AC-14.4); a
 * slow device keeps the motion and lowers the render resolution and the motion's frame rate instead (V26-99 P2-6,
 * replacing AC-14.5's "still" — `quality()` reports the step, 0 = best); a lost WebGL context reports an error so the
 * page shows its 3D error screen (V26-96).
 * Loaded lazily (NFR-1).
 */
import { type DrawableFigure, QUIZ_NAME_ZH } from '@sat/shared';
import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  CapsuleGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Scene,
  SphereGeometry,
  type Texture,
  TorusGeometry,
  WebGLRenderer,
} from 'three';
import {
  type ChibiMood,
  buildFigure,
  disposeTree,
  readChibiPalette,
  toonRamp,
} from '../chibi/figure';
import { guardContext } from '../chibi/context-guard';
import { yieldToMain } from '../../lib/yield-to-main';
import {
  DECOR_FRAME_MS,
  freezeStatic,
  releaseSharedLut,
  wantsAntialias,
} from '../chibi/scene-perf';
import { createAdaptiveQuality, qualityLevels } from '../chibi/adaptive-quality';

export interface StudioHandle {
  setMoving(on: boolean): void;
  /** Reactions of the HV and the MC: happy after a right answer or a win, sad after a wrong one or a loss. */
  setMood(mood: ChibiMood): void;
  /** Frames per second over the last second (QA, NFR-3). */
  fps(): number;
  /** The adaptive quality step (QA, V26-99 P2-6): 0 = best. */
  quality(): number;
  dispose(): void;
}

/** The board's lettering: the Chinese name in gold on a transparent canvas, redrawn once the Hanzi web font is ready. */
function boardTitle(color: string, font: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 300;
  const texture = new CanvasTexture(canvas);
  const draw = () => {
    const g = canvas.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, canvas.width, canvas.height);
    let size = 200;
    g.font = `700 ${size}px ${font}`;
    const width = g.measureText(QUIZ_NAME_ZH).width;
    if (width > canvas.width * 0.92) size = Math.floor((size * canvas.width * 0.92) / width);
    g.font = `700 ${size}px ${font}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = color;
    g.shadowColor = 'rgba(0, 0, 0, 0.45)';
    g.shadowBlur = 12;
    g.fillText(QUIZ_NAME_ZH, canvas.width / 2, canvas.height / 2 + size * 0.04);
    texture.needsUpdate = true;
  };
  draw();
  void document.fonts?.load(`700 100px ${font}`, QUIZ_NAME_ZH).then(draw, () => undefined);
  return { texture, dispose: () => texture.dispose() };
}

/** The first frames compile shaders and upload the scene: not counted (P2-6). */
const WARMUP_MS = 2000;
/** A gap this long is a pause (a hidden tab, a debugger), not a slow frame. */
const PAUSE_MS = 5000;

export function mountStudio(
  host: HTMLElement,
  figures: { player: DrawableFigure; host: DrawableFigure },
  /** `onError`: the frame loop threw, or the context was lost and not restored within 3 s (V26-99 P3-1). */
  options: {
    moving: boolean;
    onError: (reason: 'contextLost' | 'init') => void;
  },
): StudioHandle {
  const p = readChibiPalette(host);
  const ramp = toonRamp();
  const renderer = new WebGLRenderer({ antialias: wantsAntialias(), alpha: true });
  const maxRatio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(maxRatio);
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 60);
  scene.add(new HemisphereLight(p.paper, p.paperSide, 1.5));
  const key = new DirectionalLight(p.paper, 1.3);
  key.position.set(1.5, 6, 5);
  scene.add(key);

  const toon = (color: typeof p.brand) => new MeshToonMaterial({ color, gradientMap: ramp });
  const glow = (color: typeof p.brand) => new MeshBasicMaterial({ color });

  // colours of the reference quiz set (V26-36): tokens --studio-*
  const css = getComputedStyle(host);
  const studio = (name: string, fallback: string) =>
    new Color(css.getPropertyValue(`--studio-${name}`).trim() || fallback);
  const S = {
    blue: studio('blue', '#0d2a78'),
    crowd: studio('crowd', '#0a1c55'),
    beam: studio('beam', '#bfe3ff'),
    cyan: studio('cyan', '#3fb6ec'),
    lamp: studio('lamp', '#e8f4ff'),
    ring: studio('ring', '#5b2a86'),
    panel: studio('panel', '#0b1a4a'),
  };

  // the show board above the pair (V26-37): a purple panel in a gold frame with the game's name in Chinese
  const BOARD = { x: 0, y: 2.9, z: -1.8, w: 2.6, h: 0.86 };
  const boardFrame = new Mesh(
    new BoxGeometry(BOARD.w + 0.14, BOARD.h + 0.14, 0.08),
    toon(p.medal[0]),
  );
  boardFrame.position.set(BOARD.x, BOARD.y, BOARD.z - 0.05);
  const panel = new Mesh(new BoxGeometry(BOARD.w, BOARD.h, 0.1), toon(S.ring));
  panel.position.set(BOARD.x, BOARD.y, BOARD.z);
  const title = boardTitle(css.getPropertyValue('--medal-1').trim() || '#e9b949', p.fontHan);
  const label = new Mesh(
    new PlaneGeometry(BOARD.w * 0.94, BOARD.h * 0.86),
    new MeshBasicMaterial({ map: title.texture, transparent: true }),
  );
  label.position.set(BOARD.x, BOARD.y, BOARD.z + 0.06);
  scene.add(boardFrame, panel, label);

  // the rail across the set: a blue wall with cyan stripes and a row of round white lamps
  const fascia = new Mesh(new BoxGeometry(16, 1.1, 0.2), toon(S.blue));
  fascia.position.set(0, 0.55, -2.4);
  scene.add(fascia);
  for (const y of [0.16, 0.32, 0.48]) {
    const stripe = new Mesh(new BoxGeometry(16, 0.035, 0.02), glow(S.cyan));
    stripe.position.set(0, y, -2.29);
    scene.add(stripe);
  }
  const bulbs: Mesh[] = [];
  for (let x = -7.2; x <= 7.21; x += 0.9) {
    const rim = new Mesh(new TorusGeometry(0.13, 0.025, 8, 24), glow(S.cyan));
    rim.position.set(x, 0.84, -2.28);
    const bulb = new Mesh(new CircleGeometry(0.1, 20), glow(S.lamp));
    bulb.position.set(x, 0.84, -2.27);
    bulbs.push(bulb);
    scene.add(rim, bulb);
  }
  // a white key light on the pair keeps skin and clothes in their own colours under the blue set
  const spot = new PointLight(p.paper, 3, 6);
  spot.position.set(0, 2.6, 1.2);
  scene.add(spot);

  // stools and the desk in front of the pair: navy with a cyan edge
  for (const x of [-0.78, 0.78]) {
    const stool = new Mesh(new CylinderGeometry(0.28, 0.24, 0.5, 20), toon(p.ink2));
    stool.position.set(x, 0.25, -0.05);
    scene.add(stool);
  }
  const desk = new Mesh(new BoxGeometry(2.9, 0.62, 0.55), toon(S.blue));
  desk.position.set(0, 0.52, 0.72);
  const band = new Mesh(new BoxGeometry(2.92, 0.06, 0.57), glow(S.cyan));
  band.position.set(0, 0.8, 0.72);
  scene.add(desk, band);

  // the round stage under the pair: navy, a glowing cyan edge and an inner stripe
  const stage = new Mesh(new CylinderGeometry(2.7, 2.8, 0.12, 64), toon(S.panel));
  stage.position.set(0, 0.0, 0.25);
  const edge = new Mesh(new TorusGeometry(2.72, 0.035, 8, 96), glow(S.cyan));
  edge.rotation.x = Math.PI / 2;
  edge.position.set(0, 0.07, 0.25);
  const stripeRing = new Mesh(new TorusGeometry(2.15, 0.015, 6, 96), glow(S.cyan));
  stripeRing.rotation.x = Math.PI / 2;
  stripeRing.position.set(0, 0.07, 0.25);
  scene.add(stage, edge, stripeRing);

  // pale blue light beams from lamps above, sweeping slowly behind the pair (faces stay clear)
  const beamMat = new MeshBasicMaterial({
    color: S.beam,
    transparent: true,
    opacity: 0.1,
    blending: AdditiveBlending,
    depthWrite: false,
    side: DoubleSide,
  });
  const beams = [-2.4, -0.9, 0.9, 2.4].map((x, k) => {
    const pivot = new Object3D();
    pivot.position.set(x * 1.25, 4.3, -2.2 - (k % 2) * 0.4);
    const cone = new Mesh(new ConeGeometry(0.95, 4.2, 32, 1, true), beamMat);
    cone.position.y = -2.1;
    const lamp = new Mesh(new CylinderGeometry(0.1, 0.16, 0.22, 16), toon(p.ink));
    pivot.add(cone, lamp);
    scene.add(pivot);
    return pivot;
  });

  // the audience (V26-37, V26-38): one row of people seated on a gallery to the left and right of the board — flat dark
  // blue silhouettes with round shoulders, a neck and a head, each a little different (size, hair: short / bun / long,
  // a few with an arm up); placed once — the audience does not move (V26-39)
  type Person = {
    x: number;
    y: number;
    z: number;
    phase: number;
    size: number;
    wide: number;
    hair: 'short' | 'bun' | 'long';
    arm: -1 | 0 | 1;
  };
  const people: Person[] = [];
  const HAIRS = ['short', 'bun', 'long', 'short', 'long'] as const;
  let k = 0;
  for (let x = -6.3; x <= 6.31; x += 0.6) {
    if (Math.abs(x) < BOARD.w / 2 + 0.3) continue;
    // a fixed pseudo-random spread per seat, the same on every device
    const r = (n: number) => (Math.sin(k * 12.9898 + n * 78.233) * 43758.5453) % 1;
    const rnd = (n: number) => Math.abs(r(n));
    people.push({
      x: x + (rnd(1) - 0.5) * 0.12,
      y: BOARD.y - 0.62,
      z: -2.9,
      phase: rnd(2) * 6.28,
      size: 0.88 + rnd(3) * 0.22,
      wide: 0.9 + rnd(4) * 0.25,
      hair: HAIRS[k % HAIRS.length] ?? 'short',
      arm: k % 4 === 1 ? (x < 0 ? 1 : -1) : 0,
    });
    k += 1;
  }
  const gallery = new Mesh(new BoxGeometry(16, BOARD.y - 0.62 - 1.1, 0.5), toon(S.crowd));
  gallery.position.set(0, (BOARD.y - 0.62 + 1.1) / 2, -2.9);
  scene.add(gallery);
  const crowdMat = new MeshBasicMaterial({ color: S.crowd });
  const count = (f: (q: Person) => boolean) => Math.max(1, people.filter(f).length);
  // shoulders: the upper half of a flattened sphere — a round, broad bust
  const busts = new InstancedMesh(
    new SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    crowdMat,
    people.length,
  );
  const necks = new InstancedMesh(
    new CylinderGeometry(0.055, 0.065, 0.12, 10),
    crowdMat,
    people.length,
  );
  const heads = new InstancedMesh(new SphereGeometry(0.135, 16, 12), crowdMat, people.length);
  const buns = new InstancedMesh(
    new SphereGeometry(0.065, 10, 8),
    crowdMat,
    count((q) => q.hair === 'bun'),
  );
  const longHair = new InstancedMesh(
    new CapsuleGeometry(0.15, 0.14, 4, 12),
    crowdMat,
    count((q) => q.hair === 'long'),
  );
  const arms = new InstancedMesh(
    new CapsuleGeometry(0.042, 0.26, 4, 8),
    crowdMat,
    count((q) => q.arm !== 0),
  );
  for (const m of [buns, longHair, arms]) m.count = 0;
  const slot = new Object3D();
  const put = (mesh: InstancedMesh, i: number) => {
    slot.updateMatrix();
    mesh.setMatrixAt(i, slot.matrix);
  };
  const placeCrowd = (t: number) => {
    let nb = 0;
    let nl = 0;
    let na = 0;
    people.forEach((q, i) => {
      const bob = 0.025 * Math.sin(t * 1.6 + q.phase);
      const base = q.y + bob;
      const sz = q.size;
      slot.rotation.set(0, 0, 0);
      // long hair sits behind the head and falls onto the shoulders
      if (q.hair === 'long') {
        slot.position.set(q.x, base + 0.46 * sz, q.z - 0.04);
        slot.scale.set(sz * 1.05, sz, sz * 0.8);
        put(longHair, nl++);
      }
      slot.position.set(q.x, base, q.z);
      slot.scale.set(0.3 * q.wide * sz, 0.34 * sz, 0.18 * sz);
      put(busts, i);
      slot.position.set(q.x, base + 0.38 * sz, q.z);
      slot.scale.set(sz, sz, sz);
      put(necks, i);
      const tilt = 0.08 * Math.sin(t * 0.9 + q.phase);
      slot.position.set(q.x + 0.02 * Math.sin(t * 0.7 + q.phase), base + 0.55 * sz, q.z);
      slot.rotation.set(0, 0, tilt);
      slot.scale.set(sz, sz * 1.08, sz);
      put(heads, i);
      if (q.hair === 'bun') {
        slot.position.set(q.x - Math.sin(tilt) * 0.15 * sz, base + 0.7 * sz, q.z - 0.03);
        slot.scale.set(sz, sz, sz);
        put(buns, nb++);
      }
      // an arm raised now and then (cheering), resting down by the side otherwise
      if (q.arm !== 0) {
        const lift = Math.max(0, Math.sin(t * 0.6 + q.phase)) ** 3;
        // 0 = straight up; down by the side at rest, swung up and a little outwards when cheering
        const angle = -q.arm * (Math.PI - 0.25 - (Math.PI - 0.6) * lift);
        const sx = q.x + q.arm * 0.24 * q.wide * sz;
        const sy = base + 0.26 * sz;
        slot.rotation.set(0, 0, angle);
        // the capsule hangs from the shoulder: its centre half an arm away along the rotated axis
        slot.position.set(
          sx - Math.sin(angle) * 0.17 * sz,
          sy + Math.cos(angle) * 0.17 * sz,
          q.z + 0.02,
        );
        slot.scale.set(sz, sz, sz);
        put(arms, na++);
      }
    });
    buns.count = nb;
    longHair.count = nl;
    arms.count = na;
    for (const m of [busts, necks, heads, buns, longHair, arms])
      m.instanceMatrix.needsUpdate = true;
  };
  placeCrowd(0);
  scene.add(busts, necks, heads, buns, longHair, arms);

  // the HV on the left, turned a little towards the MC on the right (AC-6.1, AC-6.2)
  const player = buildFigure(p, ramp, figures.player, { pose: 'sit', moods: true });
  player.root.position.set(-0.78, 0.08, -0.05);
  player.root.rotation.y = 0.35;
  const mc = buildFigure(p, ramp, figures.host, { pose: 'host', phase: 1.7, moods: true });
  mc.root.position.set(0.78, 0.08, -0.05);
  mc.root.rotation.y = -0.35;
  scene.add(player.root, mc.root);
  // V26-99 P0-2: the set never moves — only the beams sweep, the bulbs pulse and the two figures move
  scene.matrixAutoUpdate = false;
  const moved = new Set<Object3D>([...beams, ...bulbs, player.root, mc.root]);
  for (const o of scene.children)
    if (!moved.has(o)) freezeStatic(o);
    else if (beams.includes(o)) for (const c of o.children) freezeStatic(c);

  const size = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // both figures and the board stay in view from a portrait phone to a wide desktop
    const distance = Math.min(14, 8.4 / Math.min(1, camera.aspect));
    camera.position.set(0, 1.9, distance);
    camera.lookAt(0, 1.3, 0);
    camera.updateProjectionMatrix();
  };
  // V26-99 P2-5: every shader is compiled off the main thread before the first frame (no long task on opening)
  let warm = false;
  const render = () => {
    if (warm) renderer.render(scene, camera);
  };
  const pose = (t: number) => {
    player.tick(t);
    mc.tick(t);
    beams.forEach((b, k) => {
      b.rotation.z = 0.32 * Math.sin(t * 0.5 + k * 1.3);
      b.rotation.x = 0.12 * Math.sin(t * 0.4 + k);
    });
    bulbs.forEach((b, k) => b.scale.setScalar(0.85 + 0.25 * Math.max(0, Math.sin(t * 2 + k))));
  };

  let moving = options.moving;
  let raf = 0;
  let last = 0;
  let startedAt = 0;
  // frames per second of the loop (QA): counted per second, no array per frame (V26-99 P0-7)
  let loopFrames = 0;
  let countAt = 0;
  let perSecond = 0;
  // V26-99 P0-1: the sweep, the pulse and the idle figures at about 30 fps; every frame for a moment after a mood
  // change (the MC claps / shakes his head, the HV reacts)
  let decorAt = -Infinity;
  let burstUntil = 0;
  const BURST_MS = 1500;
  // V26-99 P2-6: real time between the loop's frames (drawn or skipped at the ~30 fps idle rate) drives the adaptive
  // quality — resolution first, then the motion's frame rate; the studio never stops moving for a slow device
  let decorMs = DECOR_FRAME_MS;
  const quality = createAdaptiveQuality({
    levels: qualityLevels(maxRatio),
    onChange: (level) => {
      decorMs = level.decorFps >= 30 ? DECOR_FRAME_MS : 1000 / level.decorFps - 3;
      renderer.setPixelRatio(level.pixelRatio);
      size();
    },
  });
  const still = () => {
    pose(0);
    render();
  };
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const t = now / 1000;
    const dt = last ? now - last : 0;
    last = now;
    loopFrames += 1;
    if (now - countAt >= 1000) {
      perSecond = countAt ? Math.round((loopFrames * 1000) / (now - countAt)) : loopFrames;
      loopFrames = 0;
      countAt = now;
    }
    if (!startedAt) startedAt = now;
    if (now - startedAt >= WARMUP_MS && dt > 0 && dt < PAUSE_MS) quality.frame(dt);
    if (now >= burstUntil && now - decorAt < decorMs) return;
    decorAt = now;
    try {
      pose(t);
      render();
    } catch {
      cancelAnimationFrame(raf);
      options.onError('init');
    }
  };
  const sync = () => {
    if (moving) {
      if (!raf) {
        last = 0;
        startedAt = 0;
        loopFrames = 0;
        countAt = 0;
        perSecond = 0;
        raf = requestAnimationFrame(frame);
      }
    } else {
      cancelAnimationFrame(raf);
      raf = 0;
      still();
    }
  };

  // a hidden tab draws nothing: its gap is never a slow frame
  const visibility = () => {
    last = 0;
  };
  document.addEventListener('visibilitychange', visibility);
  // V26-99 P3-1: the round goes on while the context is away (the panel is plain HTML); once three has it back the
  // studio is drawn again as it is now — the gap is never counted as a slow frame
  const unguard = guardContext(renderer, {
    restored: () => {
      last = 0;
      if (!raf) still();
    },
    failed: () => {
      cancelAnimationFrame(raf);
      raf = 0;
      options.onError('contextLost');
    },
  });

  const sizes = new ResizeObserver(() => {
    size();
    if (!raf) still();
  });
  sizes.observe(host);
  size();
  let disposed = false;
  void Promise.race([
    renderer.compileAsync(scene, camera).catch(() => undefined),
    new Promise((resolve) => window.setTimeout(resolve, 4000)),
  ])
    .then(async () => {
      // perf plan 6: the board's picture goes to the GPU in its own task, so the first frame only draws
      if (disposed) return;
      try {
        renderer.initTexture(title.texture);
      } catch {
        // uploaded by the first frame instead
      }
      await yieldToMain();
    })
    .then(() => {
      if (disposed) return;
      warm = true;
      still();
      sync();
    });

  return {
    setMoving(on: boolean) {
      moving = on;
      sync();
    },
    setMood(mood: ChibiMood) {
      player.setMood(mood);
      // the MC claps for a right answer and shakes his head kindly at a wrong one
      mc.setMood(mood);
      burstUntil = performance.now() + BURST_MS;
      if (!raf) still();
    },
    fps: () => (raf ? perSecond : 0),
    quality: () => quality.index,
    dispose() {
      disposed = true;
      moving = false;
      cancelAnimationFrame(raf);
      raf = 0;
      sizes.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      unguard();
      releaseSharedLut(renderer, scene); // V26-99 round 2: the disposed renderer is no longer kept by three's shared LUT
      disposeTree(scene, new Set<Texture>([ramp]));
      title.dispose();
      ramp.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
