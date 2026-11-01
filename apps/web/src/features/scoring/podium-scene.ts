/**
 * The 3D podium of S09 "Xếp hạng" (V26-12, V26-13): an award hall (backdrop with "光荣榜 · VINH DANH", red curtains,
 * spotlights, fairy lights, red carpet) with three chibi figures on podium blocks 2–1–3. The rank-1 figure holds a gold
 * cup up and jumps under confetti; ranks 2 and 3 wear a silver / bronze medal and clap. Each figure is a male, female or
 * neutral model. Decorative only: the name, avatar, score and medal label are HTML labels that `Podium` places over each
 * head from the anchors this module reports (AC-7.1, AC-7.4, AC-7.6, NFR-6). Loaded lazily, so three.js never delays the
 * list (NFR-2). Colours come from the design tokens.
 */
import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  CapsuleGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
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
  SphereGeometry,
  SpotLight,
  type Texture,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';

export type FigureGender = 'male' | 'female' | null;
export interface PodiumColumn {
  rank: number;
  gender: FigureGender;
}
/** Where a label goes: the point just above a figure's head (at the top of its jump), in canvas CSS pixels. */
export interface Anchor {
  x: number;
  y: number;
}
export interface PodiumHandle {
  setPlaying(on: boolean): void;
  dispose(): void;
}

const TAU = Math.PI * 2;
const UP = new Vector3(0, 1, 0);
/** Podium columns left → right: 2nd, 1st, 3rd. */
const BLOCK_H = [0.8, 1.15, 0.55] as const;
const DEFAULT_RANK = [2, 1, 3] as const;
/** Visible height at the podium plane (world units); the width follows the canvas. */
const VIEW_H = 6.4;
const FOV = 30;
const MAX_SPACING = 3.4;
const JUMP = 0.55;
const FIGURE_TOP = 2.3;

type Palette = ReturnType<typeof readPalette>;

function readPalette(el: HTMLElement) {
  const css = getComputedStyle(el);
  const raw = (name: string) => css.getPropertyValue(name).trim();
  const tok = (name: string) => new Color(raw(name) || 'gray');
  return {
    ink: tok('--ink'),
    ink2: tok('--ink-2'),
    ink3: tok('--ink-3'),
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
    font: raw('--font-display') || 'serif',
    fontHan: raw('--font-han-serif') || 'serif',
  };
}

/** Gold, silver, bronze for ranks 1, 2, 3 (bronze below, never shown). */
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

function mesh(geometry: Mesh['geometry'], material: Material | Material[], shadow = true): Mesh {
  const m = new Mesh(geometry, material);
  m.castShadow = shadow;
  return m;
}

/** A canvas-drawn texture, redrawn once the web fonts are ready. */
function canvasTexture(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const draw = () => {
    const g = canvas.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, w, h);
    paint(g);
    texture.needsUpdate = true;
  };
  draw();
  void document.fonts?.ready.then(draw);
  return texture;
}

const css = (c: Color) => `#${c.getHexString()}`;

interface Figure {
  root: Group;
  tick(t: number): void;
}

/**
 * One chibi figure, feet at the origin, facing +z. `rank` 1 holds the cup and jumps; 2 and 3 clap with a medal.
 * `look` picks the shirt and hair colours of the column; `gender` the model (null = neutral bob).
 */
function makeFigure(
  p: Palette,
  ramp: Texture,
  rank: number,
  gender: FigureGender,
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
  const bowMat = toon(p.brand);
  const champion = rank === 1;
  const female = gender === 'female';

  const root = new Group();
  const body = new Group();
  root.add(body);

  // legs (hip pivots, so the champion can tuck them in the air); girls: bare legs under a skirt
  const hips: Group[] = [];
  for (const s of [-1, 1]) {
    const hip = new Group();
    hip.position.set(0.13 * s, 0.42, 0);
    const leg = mesh(new CapsuleGeometry(female ? 0.085 : 0.1, 0.18, 4, 12), female ? skin : pants);
    leg.position.y = -0.18;
    const foot = mesh(new SphereGeometry(0.12, 16, 12), shoe);
    foot.scale.set(1, 0.6, 1.3);
    foot.position.set(0, -0.35, 0.04);
    hip.add(leg, foot);
    body.add(hip);
    hips.push(hip);
  }

  // torso: shorts or skirt + shirt
  if (female) {
    const skirt = mesh(new CylinderGeometry(0.26, 0.44, 0.32, 24), pants);
    skirt.position.y = 0.44;
    body.add(skirt);
  } else {
    const shorts = mesh(new CylinderGeometry(0.27, 0.31, 0.2, 20), pants);
    shorts.position.y = 0.47;
    body.add(shorts);
  }
  const torso = mesh(new CapsuleGeometry(0.27, 0.2, 6, 20), shirt);
  torso.scale.set(1.04, 1, 0.9);
  torso.position.y = 0.74;
  body.add(torso);

  // medal on a ribbon (ranks 2 and 3)
  if (!champion) {
    const metal = new MeshStandardMaterial({
      color: medalColor(p, rank),
      emissive: medalColor(p, rank).clone().multiplyScalar(0.15),
      metalness: 0.45,
      roughness: 0.32,
    });
    for (const s of [-1, 1]) {
      const band = mesh(new BoxGeometry(0.07, 0.32, 0.02), bowMat, false);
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
  const cap = mesh(
    new SphereGeometry(0.635, 32, 16, 0, TAU, 0, Math.PI * (gender === 'male' ? 0.5 : 0.53)),
    hairMat,
  );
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
  if (gender === 'male') {
    // short spiky hair
    for (const [x, y, z] of [
      [-0.34, 0.42, -0.2],
      [0, 0.52, -0.18],
      [0.34, 0.42, -0.2],
      [-0.2, 0.55, 0.05],
      [0.2, 0.55, 0.05],
      [0, 0.38, -0.42],
    ] as const) {
      const spike = mesh(new ConeGeometry(0.13, 0.28, 10), hairMat, false);
      const n = new Vector3(x, y, z).normalize();
      spike.position.copy(n.clone().multiplyScalar(0.6));
      spike.quaternion.setFromUnitVectors(UP, n);
      head.add(spike);
    }
  } else if (female) {
    // long hair down the back, side locks, a bow
    const back = mesh(new SphereGeometry(0.62, 28, 20), hairMat);
    back.scale.set(1.02, 1.25, 0.6);
    back.position.set(0, -0.3, -0.32);
    head.add(back);
    for (const s of [-1, 1]) {
      const lock = mesh(new CapsuleGeometry(0.11, 0.42, 4, 10), hairMat, false);
      lock.position.set(0.57 * s, -0.32, 0.1);
      lock.rotation.z = 0.08 * s;
      head.add(lock);
      const wing = mesh(new ConeGeometry(0.11, 0.2, 12), bowMat, false);
      wing.rotation.z = (Math.PI / 2) * s;
      wing.position.set(0.42 + 0.1 * s, 0.45, 0.22);
      head.add(wing);
    }
    const knot = mesh(new SphereGeometry(0.05, 10, 8), bowMat, false);
    knot.position.set(0.42, 0.45, 0.25);
    head.add(knot);
  } else {
    // neutral bob
    const bob = mesh(new SphereGeometry(0.63, 28, 20), hairMat);
    bob.scale.set(1.04, 0.86, 0.9);
    bob.position.set(0, 0.02, -0.16);
    head.add(bob);
  }
  if (champion) {
    const tuft = mesh(new TorusGeometry(0.1, 0.045, 10, 18, Math.PI * 1.25), hairMat, false);
    tuft.position.set(0.06, 0.6, 0.05);
    tuft.rotation.set(0, 0, -0.2);
    head.add(tuft);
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
      glint.position.set(0.2 * s + 0.02, 0, 0.59);
      head.add(ball, glint);
    }
    if (female) {
      const lash = mesh(new BoxGeometry(0.07, 0.018, 0.02), eye, false);
      lash.position.set(0.27 * s, 0.05, 0.52);
      lash.rotation.z = 0.5 * s;
      head.add(lash);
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
      emissive: p.medal[0].clone().multiplyScalar(0.22),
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
    arms[1]?.swing.add(cup);
  }

  for (const a of arms) a.swing.rotation.z = 0.2 * a.s;

  const clapRate = 2.4 * TAU;
  const tick = (t: number) => {
    const tt = t + phase;
    if (champion) {
      // jump: 0.2 crouch, then 0.8 in the air (period ≈ 1 s)
      const T = 1.05;
      const q = (tt % T) / T;
      let y = 0;
      let sy: number;
      let tuck = 0;
      if (q < 0.2) {
        sy = 1 - 0.12 * Math.sin((q / 0.2) * Math.PI);
      } else {
        const a = (q - 0.2) / 0.8;
        y = JUMP * 4 * a * (1 - a);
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
        cup.rotation.z = -(arms[1]?.swing.rotation.z ?? 0);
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

/** The award hall around the podium: backdrop + banner, curtains, valance, fairy lights, carpet, light beams. */
function makeHall(p: Palette, ramp: Texture) {
  const toon = (color: Color) => new MeshToonMaterial({ color, gradientMap: ramp });
  const group = new Group();
  const gold = new MeshStandardMaterial({
    color: p.medal[0],
    emissive: p.medal[0].clone().multiplyScalar(0.3),
    metalness: 0.4,
    roughness: 0.4,
  });

  // floor and back wall
  const floor = new Mesh(new BoxGeometry(80, 0.4, 30), toon(p.ink3));
  floor.position.set(0, -0.2, -3);
  floor.receiveShadow = true;
  const wall = new Mesh(new PlaneGeometry(80, 30), toon(p.ink));
  wall.position.set(0, 10, -6);
  wall.receiveShadow = true;
  // stage riser in front of the wall
  const riser = new Mesh(new BoxGeometry(80, 0.18, 8.5), toon(p.ink2));
  riser.position.set(0, 0.09, -1.6);
  riser.receiveShadow = true;
  group.add(floor, wall, riser);

  // backdrop panel with a gold frame and the banner
  const panel = new Group();
  panel.position.set(0, 0, -5.8);
  const board = new Mesh(new BoxGeometry(11, 6.2, 0.1), toon(p.ink2));
  board.position.y = 4.3;
  panel.add(board);
  for (const [w, h, x, y] of [
    [11.3, 0.14, 0, 7.4],
    [11.3, 0.14, 0, 1.2],
    [0.14, 6.3, -5.6, 4.3],
    [0.14, 6.3, 5.6, 4.3],
  ] as const) {
    const bar = new Mesh(new BoxGeometry(w, h, 0.16), gold);
    bar.position.set(x, y, 0.06);
    panel.add(bar);
  }
  group.add(panel);

  // twinkling stars on the backdrop
  const starMat = new MeshBasicMaterial({ color: p.medal[0] });
  const starGeo = new SphereGeometry(0.045, 8, 6);
  const stars: { m: Mesh; ph: number }[] = [];
  for (let i = 0; i < 46; i += 1) {
    const m = new Mesh(starGeo, starMat);
    m.position.set((Math.random() - 0.5) * 10.4, 1.6 + Math.random() * 3.8, 0.1);
    panel.add(m);
    stars.push({ m, ph: Math.random() * TAU });
  }

  // curtains (left / right), valance and fairy lights; placed by `frame`
  const curtainA = toon(p.brand);
  const curtainB = toon(p.brandStrong);
  const sides = [-1, 1].map((s) => {
    const side = new Group();
    for (let i = 0; i < 7; i += 1) {
      const fold = new Mesh(new CylinderGeometry(0.3, 0.36, 12, 16), i % 2 ? curtainB : curtainA);
      fold.position.set(-s * i * 0.42, 6, (i % 2) * 0.12);
      fold.castShadow = true;
      side.add(fold);
    }
    const tie = new Mesh(new TorusGeometry(0.5, 0.06, 8, 20), gold);
    tie.rotation.x = Math.PI / 2;
    tie.position.set(-s * 1.3, 2.2, 0.1);
    tie.scale.set(3.2, 1, 1);
    side.add(tie);
    group.add(side);
    return { s, side };
  });
  const valance = new Group();
  const pelmet = new Mesh(new BoxGeometry(80, 1.4, 0.5), curtainB);
  valance.add(pelmet);
  for (let i = -40; i <= 40; i += 1) {
    const scallop = new Mesh(new SphereGeometry(0.55, 14, 10), curtainA);
    scallop.scale.set(1, 0.6, 0.4);
    scallop.position.set(i * 1.0, -0.7, 0.1);
    valance.add(scallop);
  }
  const banner = new Mesh(
    new PlaneGeometry(5.6, 0.7),
    new MeshBasicMaterial({
      transparent: true,
      map: canvasTexture(1024, 128, (g) => {
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = css(p.medal[0]);
        g.font = `700 84px ${p.fontHan}`;
        g.fillText('光荣榜', 330, 68);
        g.font = `600 50px ${p.font}`;
        g.fillText('·   VINH DANH', 690, 70);
      }),
    }),
  );
  banner.position.set(0, -0.08, 0.26);
  valance.add(banner);
  const trim = new Mesh(new BoxGeometry(80, 0.08, 0.1), gold);
  trim.position.set(0, -0.72, 0.36);
  valance.add(trim);
  const bulbMats = [
    new MeshBasicMaterial({ color: p.medal[0] }),
    new MeshBasicMaterial({ color: p.paper }),
  ];
  const bulbGeo = new SphereGeometry(0.07, 8, 6);
  const bulbs: { m: Mesh; ph: number }[] = [];
  for (let i = -60; i <= 60; i += 1) {
    const m = new Mesh(bulbGeo, bulbMats[Math.abs(i) % 2]);
    m.position.set(i * 0.55, -1.15 - 0.18 * Math.cos((i * Math.PI) / 3), 0.3);
    valance.add(m);
    bulbs.push({ m, ph: i * 0.9 });
  }
  group.add(valance);

  // red carpet under the podium
  const carpet = new Mesh(new BoxGeometry(1, 0.03, 4), toon(p.brand));
  carpet.receiveShadow = true;
  const carpetEdge = new Mesh(new BoxGeometry(1, 0.035, 4.06), gold);
  group.add(carpetEdge, carpet);

  // light beams: one on the champion, two sweeping from the sides
  const beamMat = (c: Color, o: number) =>
    new MeshBasicMaterial({
      color: c,
      transparent: true,
      opacity: o,
      depthWrite: false,
      blending: AdditiveBlending,
      side: DoubleSide,
    });
  const beamGeo = new ConeGeometry(1.25, 9, 32, 1, true);
  beamGeo.translate(0, -4.5, 0); // apex at the origin, opening downwards
  const centre = new Mesh(beamGeo, beamMat(p.medal[0], 0.07));
  centre.position.set(0, 8.6, 1);
  centre.rotation.x = -0.12;
  const sweeps = [-1, 1].map((s) => {
    const m = new Mesh(beamGeo, beamMat(p.paper, 0.06));
    m.position.set(6 * s, 8.6, -1);
    group.add(m);
    return { s, m };
  });
  group.add(centre);

  /** Fit curtains, valance and carpet to the visible width / height. */
  const frame = (halfW: number, top: number, spacing: number) => {
    for (const { s, side } of sides) side.position.set(s * (halfW + 0.15), 0, -2.4);
    valance.position.set(0, top - 0.68, -2.2);
    carpet.scale.x = spacing * 3 + 0.6;
    carpetEdge.scale.x = spacing * 3 + 0.9;
    carpet.position.set(0, 0.2, 0.1);
    carpetEdge.position.set(0, 0.196, 0.1);
    for (const { s, m } of sweeps) m.position.x = s * Math.max(halfW - 1, spacing * 1.6);
  };

  const tick = (t: number) => {
    for (const { m, ph } of stars)
      m.scale.setScalar(0.6 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2.2 + ph)));
    for (const { m, ph } of bulbs)
      m.scale.setScalar(0.75 + 0.35 * (0.5 + 0.5 * Math.sin(t * 3 + ph)));
    for (const { s, m } of sweeps) m.rotation.z = s * (0.45 + 0.22 * Math.sin(t * 0.9 + s));
  };
  tick(0);
  return { group, frame, tick };
}

interface Confetto {
  m: Mesh;
  v: number;
  spin: number;
}

/**
 * Draws the hall and the podium into `host` for the columns 2nd–1st–3rd (`columns[i]` = rank + gender, null for an
 * empty column; ties keep the same rank, AC-7.4). `onAnchors` receives the label points after every layout.
 */
export function mountPodium(
  host: HTMLElement,
  columns: readonly (PodiumColumn | null)[],
  options: { playing: boolean; onAnchors: (anchors: (Anchor | null)[]) => void },
): PodiumHandle {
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
  const LOOK_Y = 2.55;
  camera.position.set(0, 3.5, dist);
  camera.lookAt(0, LOOK_Y, 0);

  scene.add(new HemisphereLight(p.paper, p.ink2, 1.35));
  const sun = new DirectionalLight(p.paper, 1.5);
  sun.position.set(3, 9, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -10;
  sun.shadow.camera.right = 10;
  sun.shadow.camera.top = 9;
  sun.shadow.camera.bottom = -4;
  sun.shadow.bias = -0.0006;
  scene.add(sun);
  const spot = new SpotLight(p.medal[0], 0.9, 0, 0.42, 0.6, 0);
  spot.position.set(0, 9, 3);
  scene.add(spot, spot.target);

  const ramp = toonRamp();
  const hall = makeHall(p, ramp);
  scene.add(hall.group);

  const toon = (color: Color) => new MeshToonMaterial({ color, gradientMap: ramp });
  const side = toon(p.paperSide);
  const front = toon(p.paper);

  // one column = block + number + figure
  const cols = BLOCK_H.map((h, i) => {
    const c = columns[i] ?? null;
    const label = c?.rank ?? DEFAULT_RANK[i] ?? i + 1;
    const col = new Group();
    const block = mesh(new BoxGeometry(1, 1, 1), [
      side,
      side,
      toon(medalColor(p, label)),
      side,
      front,
      side,
    ]);
    block.receiveShadow = true;
    const number = new Mesh(
      new PlaneGeometry(0.62, 0.62),
      new MeshBasicMaterial({
        transparent: true,
        map: canvasTexture(256, 256, (g) => {
          g.fillStyle = css(p.ink);
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.font = `600 196px ${p.font}`;
          g.fillText(String(label), 128, 140);
        }),
      }),
    );
    col.add(block, number);
    let figure: Figure | null = null;
    if (c) {
      figure = makeFigure(p, ramp, c.rank, c.gender, i === 1 ? 0 : i === 0 ? 1 : 2, i * 0.37);
      figure.root.rotation.y = i === 0 ? 0.28 : i === 2 ? -0.28 : 0;
      col.add(figure.root);
    }
    scene.add(col);
    return { h, col, block, number, figure, rank: c?.rank ?? null, scale: 1 };
  });
  const champ = cols.find((c) => c.rank === 1) ?? cols[1];
  if (champ) spot.target.position.set(champ.col.position.x, 1.5, 0);

  // confetti over the podium
  const confetti: Confetto[] = [];
  const bit = new PlaneGeometry(0.07, 0.13);
  const bitMats = p.confetti.map((c) => new MeshBasicMaterial({ color: c, side: DoubleSide }));
  let spread = 4;
  for (let i = 0; i < 80; i += 1) {
    const m = new Mesh(bit, bitMats[i % bitMats.length]);
    m.position.set(
      (Math.random() - 0.5) * 2 * spread,
      Math.random() * 6,
      Math.random() * 2.2 - 0.8,
    );
    m.rotation.set(Math.random() * TAU, Math.random() * TAU, 0);
    scene.add(m);
    confetti.push({ m, v: 0.55 + Math.random() * 0.6, spin: 1 + Math.random() * 3 });
  }

  const point = new Vector3();
  const layout = (w: number, h: number) => {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const viewW = VIEW_H * camera.aspect;
    const spacing = Math.min(viewW / 3, MAX_SPACING);
    const blockW = Math.min(spacing * 0.92, 3.1);
    const figScale = Math.min(Math.max(spacing / 2.8, 0.78), 1);
    spread = spacing * 1.5;
    // curtains sit at z = -2.4: the visible half-width there is larger
    const k = (dist + 2.4) / dist;
    hall.frame((viewW / 2) * k, LOOK_Y + (VIEW_H / 2) * k, spacing);
    cols.forEach((c, i) => {
      c.col.position.x = (i - 1) * spacing;
      c.block.scale.set(blockW, c.h, 1.5);
      c.block.position.y = c.h / 2 + 0.18;
      c.number.position.set(0, Math.max(c.h - 0.38, c.h / 2) + 0.18, 0.751);
      c.scale = figScale;
      if (c.figure) {
        c.figure.root.position.y = c.h + 0.18;
        c.figure.root.scale.setScalar(figScale);
      }
    });
    if (champ) spot.target.position.set(champ.col.position.x, 1.5, 0);
    for (const c of confetti) c.m.position.x = Math.max(-spread, Math.min(spread, c.m.position.x));
    camera.updateMatrixWorld();
    options.onAnchors(
      cols.map((c) => {
        if (!c.figure) return null;
        const top = c.h + 0.18 + (FIGURE_TOP + (c.rank === 1 ? JUMP : 0.05)) * c.scale;
        point.set(c.col.position.x, top, 0).project(camera);
        return { x: ((point.x + 1) / 2) * w, y: ((1 - point.y) / 2) * h };
      }),
    );
  };

  const render = () => renderer.render(scene, camera);
  let playing = options.playing;
  let visible = true;
  let raf = 0;
  let last = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const t = now / 1000;
    const dt = last ? Math.min(t - last, 0.05) : 0;
    last = t;
    for (const c of cols) c.figure?.tick(t);
    hall.tick(t);
    for (const c of confetti) {
      c.m.position.y -= c.v * dt;
      c.m.rotation.x += c.spin * dt;
      c.m.rotation.y += c.spin * 0.7 * dt;
      if (c.m.position.y < 0.2) {
        c.m.position.y = 6;
        c.m.position.x = (Math.random() - 0.5) * 2 * spread;
      }
    }
    render();
  };
  /** A still frame: champion in the air, hands apart. */
  const still = () => {
    for (const c of cols) c.figure?.tick(0.62);
    hall.tick(0);
    render();
  };
  const sync = () => {
    if (playing && visible) {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    } else {
      cancelAnimationFrame(raf);
      raf = 0;
      if (!playing) still();
    }
  };

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    layout(w, h);
    if (!playing) still();
  };
  const sizes = new ResizeObserver(resize);
  sizes.observe(host);
  resize();

  // pause off-screen
  const seen = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    sync();
  });
  seen.observe(host);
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
    },
  };
}
