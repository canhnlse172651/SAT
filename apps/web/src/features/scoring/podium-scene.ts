/**
 * The 3D podium of S09 "Xếp hạng" (V26-12, V26-14, V26-16): three chibi figures on podium blocks 2–1–3, drawn on a
 * transparent canvas so the page's paper tone shows through. Depth comes from layered shadows only: a wide soft shadow
 * under the whole podium, a contact shadow under each block, soft cast shadows on an invisible floor, and the shadows of
 * the Chinese words "祝贺 · 恭喜 · 光荣 · 荣誉" (chúc mừng, vinh danh) floating in an arch over the podium, each with its own drop shadow. The rank-1 figure holds a gold cup up and
 * jumps under confetti; ranks 2 and 3 wear a silver / bronze medal and clap. Each figure is a male, female or neutral
 * model. Decorative only: the name, avatar, score and medal label are HTML labels that `Podium` places over each head
 * from the anchors this module reports (AC-7.1, AC-7.4, AC-7.6, NFR-6). Loaded lazily (NFR-2). Colours come from tokens.
 */
import {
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
  PerspectiveCamera,
  PlaneGeometry,
  RedFormat,
  SRGBColorSpace,
  ShadowMaterial,
  Scene,
  SphereGeometry,
  type Texture,
  TorusGeometry,
  VSMShadowMap,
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
const VIEW_H = 7.4;
/** The arch of words: its depth (radius and height follow the podium width and the labels). */
const ARCH_Z = -1.2;
/** How much the arch curves: height from the end words to the middle words (world units, before fitting). */
const ARCH_RISE = 1.05;
const ARCH_BOB = 0.08;
/** Height of a label over a head incl. its tip, plus a small gap (px). */
const LABEL_PX = 92;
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
    medalInk: tok('--medal-1-ink'),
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

/** sRGB "r, g, b" of a token colour, for canvas paint. */
const rgbOf = (c: Color) => {
  const hex = c.getHex();
  return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255].join(', ');
};

/** A soft round shadow (radial gradient) lying on the floor; scale it to the footprint. */
function shadowBlob(c: Color, alpha: number) {
  const mat = new MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: canvasTexture(256, 256, (g) => {
      const grad = g.createRadialGradient(128, 128, 8, 128, 128, 128);
      grad.addColorStop(0, `rgba(${rgbOf(c)}, ${alpha})`);
      grad.addColorStop(0.55, `rgba(${rgbOf(c)}, ${alpha * 0.45})`);
      grad.addColorStop(1, `rgba(${rgbOf(c)}, 0)`);
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 256);
    }),
  });
  const blob = new Mesh(new PlaneGeometry(1, 1), mat);
  blob.rotation.x = -Math.PI / 2;
  return blob;
}

/**
 * The space around the podium: an invisible floor that only shows shadows, a wide soft shadow under the podium, and the
 * floating words 祝贺 · 恭喜 (chúc mừng) · 光荣 · 荣誉 (vinh danh) in an arch spanning the three podium blocks, each with its own drop shadow and its
 * shadow on the floor.
 */
function makeSpace(p: Palette) {
  const group = new Group();
  const floor = new Mesh(
    new PlaneGeometry(80, 60),
    new ShadowMaterial({ color: p.ink, opacity: 0.16, transparent: true }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const honour = shadowBlob(p.ink, 0.2);
  honour.position.y = 0.002;
  group.add(honour);

  // the four words, left to right along an arch spanning the podium
  const specs = [
    ['祝贺', p.brand, p.brandStrong],
    ['恭喜', p.medal[0], p.medalInk],
    ['光荣', p.brand, p.brandStrong],
    ['荣誉', p.medal[0], p.medalInk],
  ] as const;
  const arch = new Group();
  arch.position.z = ARCH_Z;
  group.add(arch);
  const words = specs.map(([text, face, depth], i) => {
    const word = new Mesh(
      new PlaneGeometry(1.7, 0.85),
      new MeshBasicMaterial({
        transparent: true,
        alphaTest: 0.05,
        side: DoubleSide,
        map: canvasTexture(512, 256, (g) => {
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.font = `700 168px ${p.fontHan}`;
          // soft drop shadow, then offset layers for thickness, then the face and a light sheen
          g.shadowColor = `rgba(${rgbOf(p.ink)}, 0.22)`;
          g.shadowBlur = 18;
          g.shadowOffsetY = 10;
          g.fillStyle = css(depth);
          for (let d = 7; d >= 1; d -= 1) {
            g.fillText(text, 256 + d * 0.6, 136 + d);
            g.shadowColor = 'transparent';
          }
          g.fillStyle = css(face);
          g.fillText(text, 256, 136);
          g.globalAlpha = 0.35;
          g.fillStyle = css(p.paper);
          g.fillText(text, 254, 133);
          g.globalAlpha = 1;
          g.fillStyle = css(face);
          g.fillText(text, 256, 137);
        }),
      }),
    );
    // the word's own drop shadow: a blurred ink copy just behind it, offset down and right
    const cast = new Mesh(
      new PlaneGeometry(1.7, 0.85),
      new MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        map: canvasTexture(512, 256, (g) => {
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.font = `700 168px ${p.fontHan}`;
          g.filter = 'blur(9px)';
          g.fillStyle = `rgba(${rgbOf(p.ink)}, 0.34)`;
          g.fillText(text, 256, 140);
        }),
      }),
    );
    cast.position.set(0.09, -0.14, -0.35);
    cast.scale.setScalar(1.04);
    word.add(cast);
    arch.add(word);
    const shadow = shadowBlob(p.ink, 0.24);
    group.add(shadow);
    return { word, shadow, i, ph: i * 0.9 };
  });

  let radius = 6;
  let wordScale = 1;
  let centreY = 0;
  /**
   * Place the podium shadow and the arch. The arch spans the three podium blocks: the first and last words line up with
   * the outer edges of blocks 2 and 3 (`podiumHalf` = half the podium width at z = 0), the four words evenly spaced in
   * angle. All words stay between `room.bottom` (just above the highest label) and `room.top` (the top edge), in world
   * y at the arch's depth. `halfAt(z)` = visible half-width at z.
   */
  const layout = (
    spacing: number,
    podiumHalf: number,
    halfAt: (z: number) => number,
    room: { bottom: number; top: number },
  ) => {
    honour.scale.set(spacing * 3.7, 4.2, 1);
    honour.position.z = 0.2;
    const depth = halfAt(ARCH_Z) / halfAt(0); // things further back look smaller: widen to match on screen
    const half = halfAt(ARCH_Z);
    wordScale = half < 5 ? 0.72 : 1;
    const wordHalfH = 0.43 * wordScale + ARCH_BOB;
    const wordHalfW = 0.85 * wordScale;
    const endX = Math.min(podiumHalf * depth - wordHalfW, half - wordHalfW - 0.15);
    const low = room.bottom + wordHalfH;
    const high = room.top - wordHalfH;
    const rise = Math.max(Math.min(ARCH_RISE * wordScale, high - low), 0.25);
    // radius and angle step so that the end words sit at ±endX and the middle words `rise` higher
    const riseFor = (r: number) => {
      const st = Math.asin(Math.min(endX / r, 1)) / 1.5;
      return { st, h: r * (Math.cos(0.5 * st) - Math.cos(1.5 * st)) };
    };
    let lo = endX;
    let hi = 200;
    for (let k = 0; k < 50; k += 1) {
      const mid = (lo + hi) / 2;
      if (riseFor(mid).h > rise) lo = mid;
      else hi = mid;
    }
    radius = (lo + hi) / 2;
    const step = riseFor(radius).st;
    const end = Math.PI / 2 - 1.5 * step;
    centreY = low - radius * Math.sin(end);
    arch.position.y = centreY;
    for (const w of words) {
      const angle = Math.PI / 2 + (1.5 - w.i) * step;
      const x = radius * Math.cos(angle);
      w.word.position.set(x, radius * Math.sin(angle), 0);
      w.word.rotation.z = angle - Math.PI / 2;
      w.word.scale.setScalar(wordScale);
      w.shadow.position.set(x, 0.003, ARCH_Z + 0.3);
    }
  };

  const tick = (t: number) => {
    // the arch floats as one piece; each word pulses a little
    const lift = ARCH_BOB * Math.sin(t * 0.8);
    arch.position.y = centreY + lift;
    arch.rotation.z = 0.012 * Math.sin(t * 0.5);
    for (const w of words) {
      w.word.scale.setScalar(wordScale * (1 + 0.04 * Math.sin(t * 2 + w.ph)));
      const k = 1 - lift * 1.5;
      w.shadow.scale.set(1.6 * k * wordScale, 0.6 * k, 1);
      (w.shadow.material as MeshBasicMaterial).opacity = 0.55 * k;
    }
  };
  tick(0);
  return { group, layout, tick };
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
  renderer.shadowMap.type = VSMShadowMap;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  const dist = VIEW_H / (2 * Math.tan(((FOV / 2) * Math.PI) / 180));
  const LOOK_Y = 3.05;
  camera.position.set(0, 4, dist);
  camera.lookAt(0, LOOK_Y, 0);

  scene.add(new HemisphereLight(p.paper, p.paperSide, 1.6));
  const sun = new DirectionalLight(p.paper, 1.7);
  sun.position.set(-4, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -10;
  sun.shadow.camera.right = 10;
  sun.shadow.camera.top = 9;
  sun.shadow.camera.bottom = -4;
  sun.shadow.bias = -0.0006;
  sun.shadow.radius = 14;
  sun.shadow.blurSamples = 20;
  scene.add(sun);

  const ramp = toonRamp();
  const space = makeSpace(p);
  scene.add(space.group);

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
    // contact shadow, darker under the honour block
    const contact = shadowBlob(p.ink, c?.rank === 1 ? 0.42 : 0.34);
    contact.position.y = 0.005;
    col.add(contact, block, number);
    let figure: Figure | null = null;
    if (c) {
      figure = makeFigure(p, ramp, c.rank, c.gender, i === 1 ? 0 : i === 0 ? 1 : 2, i * 0.37);
      figure.root.rotation.y = i === 0 ? 0.28 : i === 2 ? -0.28 : 0;
      col.add(figure.root);
    }
    scene.add(col);
    return { h, col, block, contact, number, figure, rank: c?.rank ?? null, scale: 1 };
  });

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
    cols.forEach((c, i) => {
      c.col.position.x = (i - 1) * spacing;
      c.block.scale.set(blockW, c.h, 1.5);
      c.contact.scale.set(blockW * 1.35, 2.5, 1);
      c.contact.position.set(0.18, 0.005, 0.1);
      c.block.position.y = c.h / 2;
      c.number.position.set(0, Math.max(c.h - 0.38, c.h / 2), 0.751);
      c.scale = figScale;
      if (c.figure) {
        c.figure.root.position.y = c.h;
        c.figure.root.scale.setScalar(figScale);
      }
    });
    for (const c of confetti) c.m.position.x = Math.max(-spread, Math.min(spread, c.m.position.x));
    camera.updateMatrixWorld();
    const anchors = cols.map((c) => {
      if (!c.figure) return null;
      const top = c.h + (FIGURE_TOP + (c.rank === 1 ? JUMP : 0.05)) * c.scale;
      point.set(c.col.position.x, top, 0).project(camera);
      return { x: ((point.x + 1) / 2) * w, y: ((1 - point.y) / 2) * h };
    });
    /** World y at the arch's depth (x = 0) that lands on screen row `sy` (px). */
    const worldYAt = (sy: number) => {
      let lo = -10;
      let hi = 30;
      for (let i = 0; i < 40; i += 1) {
        const mid = (lo + hi) / 2;
        point.set(0, mid, ARCH_Z).project(camera);
        if (((1 - point.y) / 2) * h > sy) lo = mid;
        else hi = mid;
      }
      return (lo + hi) / 2;
    };
    const ys = anchors.flatMap((a) => (a ? [a.y] : []));
    const labelTop = (ys.length ? Math.min(...ys) : h * 0.45) - LABEL_PX;
    space.layout(spacing, spacing + blockW / 2, (z) => ((viewW / 2) * (dist - z)) / dist, {
      bottom: worldYAt(labelTop),
      top: worldYAt(6),
    });
    options.onAnchors(anchors);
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
    space.tick(t);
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
    space.tick(0);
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
