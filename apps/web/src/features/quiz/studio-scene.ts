/**
 * The S25 studio (018 REQ-6, V26-36 colours of the reference set): a TV quiz set — a navy round stage with a glowing cyan
 * edge, a blue rail with cyan stripes and round white lamps, pale blue sweeping beams, a gold-framed board with the name
 * in Chinese (V26-37), one row of audience silhouettes on both sides of it, and
 * rows of dark blue audience silhouettes against a lit back wall — with the HV's own chibi (011) and the fixed MC chibi seated side
 * by side behind a desk; the HV reacts happy after a right answer and sad after a wrong one (`setMood`). Transparent
 * canvas over the page's token background. Decorative only (the canvas
 * is `aria-hidden`; the MC's words are text in the page — AC-14.2). Still frame on request (reduced motion, AC-14.4) and
 * after 5 s under 20 fps (AC-14.5); a lost WebGL context reports an error so the page switches to 2D (AC-14.3).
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

export interface StudioHandle {
  setMoving(on: boolean): void;
  /** Reactions of the HV and the MC: happy after a right answer or a win, sad after a wrong one or a loss. */
  setMood(mood: ChibiMood): void;
  /** Frames per second over the last second (QA, NFR-3). */
  fps(): number;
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
  const boardFrame = new Mesh(new BoxGeometry(BOARD.w + 0.14, BOARD.h + 0.14, 0.08), toon(p.medal[0]));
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

  // the audience (V26-37): one row of dark blue silhouettes seated on a gallery to the left and right of the board
  const seats: { x: number; y: number; z: number; phase: number }[] = [];
  for (let x = -6.3; x <= 6.31; x += 0.6) {
    if (Math.abs(x) < BOARD.w / 2 + 0.3) continue;
    seats.push({ x, y: BOARD.y - 0.62, z: -2.9, phase: (x * 7) % 6.28 });
  }
  const gallery = new Mesh(new BoxGeometry(16, BOARD.y - 0.62 - 1.1, 0.5), toon(S.crowd));
  gallery.position.set(0, (BOARD.y - 0.62 + 1.1) / 2, -2.9);
  scene.add(gallery);
  const crowdMat = new MeshBasicMaterial({ color: S.crowd });
  const heads = new InstancedMesh(new SphereGeometry(0.17, 10, 8), crowdMat, seats.length);
  const shoulders = new InstancedMesh(new CapsuleGeometry(0.22, 0.2, 4, 8), crowdMat, seats.length);
  const slot = new Object3D();
  const placeCrowd = (t: number) => {
    seats.forEach((seat, k) => {
      const bob = 0.03 * Math.sin(t * 1.6 + seat.phase);
      slot.position.set(seat.x, seat.y + 0.62 + bob, seat.z);
      slot.updateMatrix();
      heads.setMatrixAt(k, slot.matrix);
      slot.position.set(seat.x, seat.y + 0.25 + bob * 0.5, seat.z);
      slot.updateMatrix();
      shoulders.setMatrixAt(k, slot.matrix);
    });
    heads.instanceMatrix.needsUpdate = true;
    shoulders.instanceMatrix.needsUpdate = true;
  };
  placeCrowd(0);
  scene.add(heads, shoulders);

  // the HV on the left, turned a little towards the MC on the right (AC-6.1, AC-6.2)
  const player = buildFigure(p, ramp, figures.player, { pose: 'sit', moods: true });
  player.root.position.set(-0.78, 0.08, -0.05);
  player.root.rotation.y = 0.35;
  const mc = buildFigure(p, ramp, figures.host, { pose: 'host', phase: 1.7, moods: true });
  mc.root.position.set(0.78, 0.08, -0.05);
  mc.root.rotation.y = -0.35;
  scene.add(player.root, mc.root);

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
  const render = () => renderer.render(scene, camera);
  const pose = (t: number) => {
    player.tick(t);
    mc.tick(t);
    beams.forEach((b, k) => {
      b.rotation.z = 0.32 * Math.sin(t * 0.5 + k * 1.3);
      b.rotation.x = 0.12 * Math.sin(t * 0.4 + k);
    });
    placeCrowd(t);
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
    setMood(mood: ChibiMood) {
      player.setMood(mood);
      // the MC claps for a right answer and shakes his head kindly at a wrong one
      mc.setMood(mood);
      if (!raf) still();
    },
    fps: () => (raf ? frames.length : 0),
    dispose() {
      moving = false;
      cancelAnimationFrame(raf);
      raf = 0;
      sizes.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      disposeTree(scene, new Set<Texture>([ramp]));
      title.dispose();
      ramp.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
