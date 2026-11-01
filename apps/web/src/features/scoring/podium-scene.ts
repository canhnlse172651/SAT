/**
 * The 3D podium of S09 "Xếp hạng" (V26-12): three chibi figures on podium blocks 1–2–3. The rank-1 figure holds a cup up
 * and jumps; the rank-2 and rank-3 figures wear a silver / bronze medal and clap. Decorative only — names, scores and
 * medal labels stay in the HTML cards under the canvas (AC-7.1, AC-7.4, NFR-6). Loaded lazily by `PodiumScene`, so
 * three.js never delays the list (NFR-2). Colours come from the design tokens.
 */
import {
  BoxGeometry,
  CanvasTexture,
  CapsuleGeometry,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DataTexture,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  LatheGeometry,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  MeshToonMaterial,
  NearestFilter,
  type Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  RedFormat,
  SRGBColorSpace,
  Scene,
  ShadowMaterial,
  SphereGeometry,
  type Texture,
  TorusGeometry,
  Vector2,
  WebGLRenderer,
} from 'three';

const TAU = Math.PI * 2;
/** Podium columns left → right: 2nd, 1st, 3rd (like the cards). */
const BLOCK_H = [0.8, 1.15, 0.55] as const;
const DEFAULT_RANK = [2, 1, 3] as const;
/** Visible height of the scene at the podium (world units); the width follows the canvas. */
const VIEW_H = 5;
const FOV = 28;

type Palette = ReturnType<typeof readPalette>;

function readPalette(el: HTMLElement) {
  const css = getComputedStyle(el);
  const tok = (name: string) => new Color(css.getPropertyValue(name).trim() || 'gray');
  return {
    ink: tok('--ink'),
    ink2: tok('--ink-2'),
    paper: tok('--surface'),
    paperSide: tok('--bg'),
    brand: tok('--brand'),
    brandStrong: tok('--brand-strong'),
    shirts: [tok('--brand'), tok('--primary'), tok('--st-done')] as const,
    hair: [tok('--figure-hair-1'), tok('--figure-hair-2'), tok('--figure-hair-3')] as const,
    medal: [tok('--medal-1'), tok('--medal-2'), tok('--medal-3')] as const,
    skin: tok('--figure-skin'),
    blush: tok('--figure-blush'),
    confetti: ['--brand', '--primary', '--medal-1', '--st-done', '--hsk4', '--brand-on-dark'].map(
      tok,
    ),
    font: css.getPropertyValue('--font-display').trim() || 'serif',
  };
}

/** Gold, silver, bronze for ranks 1, 2, 3 (and bronze below, never shown). */
const medalColor = (p: Palette, rank: number): Color =>
  rank <= 1 ? p.medal[0] : rank === 2 ? p.medal[1] : p.medal[2];

/** Three-step toon shading. */
function toonRamp(): DataTexture {
  const t = new DataTexture(new Uint8Array([110, 190, 255]), 3, 1, RedFormat);
  t.minFilter = NearestFilter;
  t.magFilter = NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}

function mesh(geometry: Mesh['geometry'], material: Material, shadow = true): Mesh {
  const m = new Mesh(geometry, material);
  m.castShadow = shadow;
  return m;
}

interface Figure {
  root: Group;
  tick(t: number): void;
}

type Hair = 'ahoge' | 'buns' | 'pony';

/** One chibi figure, feet at the origin, facing +z. `rank` 1 holds the cup and jumps; 2 and 3 clap with a medal. */
function makeFigure(
  p: Palette,
  ramp: Texture,
  rank: number,
  look: 0 | 1 | 2,
  phase: number,
): Figure {
  const toon = (color: Color) => new MeshToonMaterial({ color, gradientMap: ramp });
  const flat = (color: Color) => new MeshBasicMaterial({ color });
  const skin = toon(p.skin);
  const shirt = toon(p.shirts[look]);
  const hairMat = toon(p.hair[look]);
  const pants = toon(p.ink2);
  const shoe = toon(p.ink);
  const eye = flat(p.ink);
  const shine = flat(p.paper);
  const champion = rank === 1;
  const hairStyle: Hair = (['ahoge', 'buns', 'pony'] as const)[look];

  const root = new Group();
  const body = new Group();
  root.add(body);

  // legs (hip pivots, so the champion can tuck them in the air)
  const hips: Group[] = [];
  for (const s of [-1, 1]) {
    const hip = new Group();
    hip.position.set(0.13 * s, 0.42, 0);
    const leg = mesh(new CapsuleGeometry(0.1, 0.18, 4, 12), pants);
    leg.position.y = -0.18;
    const foot = mesh(new SphereGeometry(0.12, 16, 12), shoe);
    foot.scale.set(1, 0.6, 1.3);
    foot.position.set(0, -0.35, 0.04);
    hip.add(leg, foot);
    body.add(hip);
    hips.push(hip);
  }

  // torso: shorts + shirt
  const shorts = mesh(new CylinderGeometry(0.27, 0.31, 0.2, 20), pants);
  shorts.position.y = 0.47;
  const torso = mesh(new CapsuleGeometry(0.27, 0.2, 6, 20), shirt);
  torso.scale.set(1.04, 1, 0.9);
  torso.position.y = 0.74;
  body.add(shorts, torso);

  // medal on a ribbon (ranks 2 and 3)
  if (!champion) {
    const metal = new MeshStandardMaterial({
      color: medalColor(p, rank),
      metalness: 0.45,
      roughness: 0.32,
    });
    const ribbon = toon(p.brand);
    for (const s of [-1, 1]) {
      const band = mesh(new BoxGeometry(0.07, 0.32, 0.02), ribbon, false);
      band.position.set(0.075 * s, 0.9, 0.255);
      band.rotation.z = 0.42 * s;
      body.add(band);
    }
    const disc = mesh(new CylinderGeometry(0.12, 0.12, 0.04, 28), metal);
    disc.rotation.x = Math.PI / 2;
    disc.position.set(0, 0.73, 0.29);
    const rim = mesh(new TorusGeometry(0.085, 0.013, 8, 28), metal, false);
    rim.position.set(0, 0.73, 0.312);
    body.add(disc, rim);
  }

  // head
  const head = new Group();
  head.position.y = 1.6;
  body.add(head);
  const skull = mesh(new SphereGeometry(0.6, 32, 24), skin);
  skull.scale.set(1.06, 0.96, 1);
  const cap = mesh(new SphereGeometry(0.635, 32, 16, 0, TAU, 0, Math.PI * 0.52), hairMat);
  cap.scale.set(1.06, 0.96, 1);
  cap.rotation.x = -0.42;
  head.add(skull, cap);
  for (const [x, y, z, rz] of [
    [-0.26, 0.3, 0.46, 0.5],
    [0, 0.34, 0.5, 0],
    [0.26, 0.3, 0.46, -0.5],
  ] as const) {
    const bang = mesh(new SphereGeometry(0.2, 16, 12), hairMat, false);
    bang.scale.set(1.05, 0.62, 0.5);
    bang.position.set(x, y, z);
    bang.rotation.z = rz;
    head.add(bang);
  }
  if (hairStyle === 'ahoge') {
    const tuft = mesh(new TorusGeometry(0.1, 0.045, 10, 18, Math.PI * 1.25), hairMat, false);
    tuft.position.set(0.06, 0.6, 0.05);
    tuft.rotation.set(0, 0, -0.2);
    head.add(tuft);
  } else if (hairStyle === 'buns') {
    for (const s of [-1, 1]) {
      const bun = mesh(new SphereGeometry(0.17, 16, 12), hairMat);
      bun.position.set(0.4 * s, 0.44, -0.12);
      head.add(bun);
    }
  } else {
    const tail = mesh(new SphereGeometry(0.2, 16, 12), hairMat);
    tail.scale.set(0.8, 1.35, 0.8);
    tail.position.set(0.5, 0.02, -0.34);
    tail.rotation.z = -0.35;
    head.add(tail);
  }

  // face: champion has happy closed eyes and an open mouth; the others smile with open eyes
  for (const s of [-1, 1]) {
    if (champion) {
      const lid = mesh(new TorusGeometry(0.065, 0.018, 8, 16, Math.PI), eye, false);
      lid.position.set(0.2 * s, -0.04, 0.56);
      head.add(lid);
    } else {
      const ball = mesh(new SphereGeometry(0.075, 16, 12), eye, false);
      ball.scale.set(0.75, 1.15, 0.45);
      ball.position.set(0.2 * s, -0.04, 0.555);
      const glint = mesh(new SphereGeometry(0.024, 8, 6), shine, false);
      glint.position.set(0.2 * s + 0.02, -0.0, 0.59);
      head.add(ball, glint);
    }
    const blush = mesh(
      new CircleGeometry(0.075, 20),
      new MeshBasicMaterial({ color: p.blush, transparent: true, opacity: 0.6 }),
      false,
    );
    blush.scale.set(1.3, 0.8, 1);
    blush.position.set(0.36 * s, -0.16, 0.46);
    blush.rotation.y = Math.atan2(0.36 * s, 0.46);
    head.add(blush);
  }
  if (champion) {
    const mouth = mesh(
      new SphereGeometry(0.08, 16, 12, 0, TAU, Math.PI / 2, Math.PI / 2),
      flat(p.brandStrong),
      false,
    );
    mouth.scale.set(1.2, 1, 0.5);
    mouth.position.set(0, -0.19, 0.56);
    head.add(mouth);
  } else {
    const smile = mesh(new TorusGeometry(0.06, 0.016, 8, 16, Math.PI), eye, false);
    smile.rotation.z = Math.PI;
    smile.position.set(0, -0.17, 0.565);
    head.add(smile);
  }

  // arms: yaw (outer) → pitch / roll (inner); hanging down along -y at rest
  const arms = [-1, 1].map((s) => {
    const yaw = new Group();
    yaw.position.set(0.31 * s, 1.0, 0);
    const swing = new Group();
    yaw.add(swing);
    const sleeve = mesh(new SphereGeometry(0.11, 12, 10), shirt);
    const arm = mesh(new CapsuleGeometry(0.075, 0.22, 4, 10), skin);
    arm.position.y = -0.18;
    const hand = mesh(new SphereGeometry(0.095, 14, 10), skin);
    hand.position.y = -0.38;
    swing.add(sleeve, arm, hand);
    body.add(yaw);
    return { s, yaw, swing };
  });

  // the cup, held up in the right hand of the champion
  let cup: Group | null = null;
  if (champion) {
    const gold = new MeshStandardMaterial({
      color: p.medal[0],
      emissive: p.medal[0].clone().multiplyScalar(0.18),
      metalness: 0.5,
      roughness: 0.3,
      side: DoubleSide,
    });
    cup = new Group();
    const shape = [
      [0, 0],
      [0.19, 0],
      [0.19, 0.05],
      [0.08, 0.07],
      [0.05, 0.12],
      [0.05, 0.21],
      [0.09, 0.25],
      [0.2, 0.29],
      [0.26, 0.39],
      [0.27, 0.5],
      [0.245, 0.5],
      [0.225, 0.41],
      [0, 0.35],
    ].map(([x, y]) => new Vector2(x, y));
    cup.add(mesh(new LatheGeometry(shape, 32), gold));
    for (const s of [-1, 1]) {
      const handle = mesh(new TorusGeometry(0.1, 0.024, 8, 20, Math.PI), gold, false);
      handle.position.set(0.23 * s, 0.38, 0);
      handle.rotation.z = (-Math.PI / 2) * s;
      cup.add(handle);
    }
    cup.scale.setScalar(1.3);
    cup.position.set(0, -0.6, 0.08);
    const right = arms[1];
    right?.swing.add(cup);
  }

  for (const a of arms) a.swing.rotation.z = 0.2 * a.s;

  const clapRate = 2.4 * TAU;
  const tick = (t: number) => {
    const tt = t + phase;
    if (champion) {
      // jump: 0.2 crouch, then 0.8 in the air (period 1 s)
      const T = 1.05;
      const q = (tt % T) / T;
      let y = 0;
      let sy: number;
      let tuck = 0;
      if (q < 0.2) {
        sy = 1 - 0.12 * Math.sin((q / 0.2) * Math.PI);
      } else {
        const a = (q - 0.2) / 0.8;
        y = 0.55 * 4 * a * (1 - a);
        sy = 1 + 0.05 * Math.sin(a * Math.PI);
        tuck = Math.sin(a * Math.PI);
      }
      body.position.y = y;
      body.scale.set(1 + (1 - sy) * 0.6, sy, 1 + (1 - sy) * 0.6);
      for (const h of hips) h.rotation.x = -0.55 * tuck;
      root.rotation.y = 0.18 * Math.sin(tt * 1.4);
      head.rotation.z = 0.07 * Math.sin(tt * 2.8);
      for (const a of arms) {
        // both arms up; the free (left) one pumps, the cup arm waves the cup
        const lift = a.s > 0 ? 2.15 + 0.18 * tuck : 2.35 + 0.35 * Math.sin(tt * 6);
        a.swing.rotation.z = lift * a.s;
        a.swing.rotation.x = -0.25;
      }
      if (cup) {
        const arm = arms[1];
        cup.rotation.z = -(arm?.swing.rotation.z ?? 0);
        cup.rotation.x = 0.25;
      }
    } else {
      // clap: arms forward, hands meet in front of the chest
      const beat = Math.pow(0.5 + 0.5 * Math.sin(tt * clapRate), 0.7);
      for (const a of arms) {
        a.swing.rotation.set(-1.2, 0, 0.05 * a.s);
        a.yaw.rotation.y = -a.s * (0.22 + 0.4 * beat);
      }
      body.position.y = 0.035 * Math.abs(Math.sin(tt * clapRate * 0.5));
      head.rotation.z = 0.09 * Math.sin(tt * 1.6);
      head.rotation.x = -0.05 + 0.04 * Math.sin(tt * clapRate);
    }
  };
  tick(0);
  return { root, tick };
}

/** Front label of a podium block. */
function numberTexture(n: number, p: Palette): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const draw = () => {
    const g = canvas.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, 256, 256);
    g.fillStyle = `#${p.ink.getHexString()}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `600 196px ${p.font}`;
    g.fillText(String(n), 128, 140);
    texture.needsUpdate = true;
  };
  draw();
  void document.fonts?.ready.then(draw);
  return texture;
}

interface Confetto {
  m: Mesh;
  v: number;
  spin: number;
}

/**
 * Draws the podium into `host` for the columns 2nd–1st–3rd; `ranks[i]` is the rank shown in column i (ties keep the
 * same rank, AC-7.4) or null for an empty column. Returns the clean-up function.
 */
export function mountPodium(
  host: HTMLElement,
  ranks: readonly (number | null)[],
  animate: boolean,
): () => void {
  const p = readPalette(host);
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  const dist = VIEW_H / (2 * Math.tan(((FOV / 2) * Math.PI) / 180));
  camera.position.set(0, 3.1, dist);
  camera.lookAt(0, 1.95, 0);

  scene.add(new HemisphereLight(p.paper, p.paperSide, 1.7));
  const sun = new DirectionalLight(p.paper, 1.9);
  sun.position.set(3, 8, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -9;
  sun.shadow.camera.right = 9;
  sun.shadow.camera.top = 8;
  sun.shadow.camera.bottom = -4;
  sun.shadow.bias = -0.0006;
  sun.shadow.radius = 4;
  scene.add(sun);

  const floor = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ opacity: 0.12 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const ramp = toonRamp();
  const toon = (color: Color) => new MeshToonMaterial({ color, gradientMap: ramp });
  const side = toon(p.paperSide);
  const front = toon(p.paper);

  // one column = block + number + figure
  const columns = BLOCK_H.map((h, i) => {
    const rank = ranks[i] ?? null;
    const label = rank ?? DEFAULT_RANK[i] ?? i + 1;
    const medal = medalColor(p, label);
    const col = new Group();
    const block = new Mesh(new BoxGeometry(1, 1, 1), [side, side, toon(medal), side, front, side]);
    block.castShadow = true;
    block.receiveShadow = true;
    const number = new Mesh(
      new PlaneGeometry(0.62, 0.62),
      new MeshBasicMaterial({ map: numberTexture(label, p), transparent: true }),
    );
    col.add(block, number);
    let figure: Figure | null = null;
    if (rank !== null) {
      figure = makeFigure(p, ramp, rank, (i === 1 ? 0 : i === 0 ? 1 : 2) as 0 | 1 | 2, i * 0.37);
      figure.root.rotation.y = i === 0 ? 0.28 : i === 2 ? -0.28 : 0;
      col.add(figure.root);
    }
    scene.add(col);
    return { h, col, block, number, figure };
  });

  // confetti over the podium
  const confetti: Confetto[] = [];
  const bit = new PlaneGeometry(0.07, 0.13);
  const bitMats = p.confetti.map((c) => new MeshBasicMaterial({ color: c, side: DoubleSide }));
  let spread = 4;
  for (let i = 0; i < 70; i += 1) {
    const m = new Mesh(bit, bitMats[i % bitMats.length]);
    m.position.set(
      (Math.random() - 0.5) * 2 * spread,
      Math.random() * 5,
      Math.random() * 2.2 - 0.8,
    );
    m.rotation.set(Math.random() * TAU, Math.random() * TAU, 0);
    scene.add(m);
    confetti.push({ m, v: 0.55 + Math.random() * 0.6, spin: 1 + Math.random() * 3 });
  }

  const layout = (w: number, h: number) => {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const spacing = (VIEW_H * camera.aspect) / 3;
    const blockW = Math.min(spacing * 0.94, 3.1);
    const figScale = Math.min(Math.max(spacing / 2.8, 0.78), 1.02);
    spread = spacing * 1.4;
    columns.forEach(({ h: bh, col, block, number, figure }, i) => {
      col.position.x = (i - 1) * spacing;
      block.scale.set(blockW, bh, 1.5);
      block.position.y = bh / 2;
      number.position.set(0, Math.max(bh - 0.38, bh / 2), 0.751);
      if (figure) {
        figure.root.position.y = bh;
        figure.root.scale.setScalar(figScale);
      }
    });
    for (const c of confetti) c.m.position.x = Math.max(-spread, Math.min(spread, c.m.position.x));
  };

  const render = () => renderer.render(scene, camera);
  let raf = 0;
  let last = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const t = now / 1000;
    const dt = last ? Math.min(t - last, 0.05) : 0;
    last = t;
    for (const c of columns) c.figure?.tick(t);
    for (const c of confetti) {
      c.m.position.y -= c.v * dt;
      c.m.rotation.x += c.spin * dt;
      c.m.rotation.y += c.spin * 0.7 * dt;
      if (c.m.position.y < 0) {
        c.m.position.y = 5;
        c.m.position.x = (Math.random() - 0.5) * 2 * spread;
      }
    }
    render();
  };
  const play = () => {
    if (animate && !raf) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  };
  const pause = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    layout(w, h);
    if (!animate) {
      for (const c of columns) c.figure?.tick(0.62); // a still frame: champion in the air
      render();
    }
  };
  const sizes = new ResizeObserver(resize);
  sizes.observe(host);
  resize();

  // pause off-screen
  const seen = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) play();
    else pause();
  });
  seen.observe(host);
  play();

  return () => {
    pause();
    sizes.disconnect();
    seen.disconnect();
    const textures = new Set<Texture>([ramp]);
    scene.traverse((o: Object3D) => {
      if (!(o instanceof Mesh)) return;
      o.geometry.dispose();
      const mats: Material[] = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        if ('map' in m && m.map) textures.add(m.map as Texture);
        m.dispose();
      }
    });
    for (const t of textures) t.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}
