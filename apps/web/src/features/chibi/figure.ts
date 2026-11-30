/**
 * The procedural chibi figure of 011 §7 (V26-19, V26-25, V26-28), shared by S10 "Nhân vật của tôi" (preview), the S09
 * stage (008) and the S08 cheering figure (006): every option of the catalogue — base Nam / Nữ / default, 6 skin tones,
 * 6 hair styles, 7 hats, 5 tops, 5 bottoms, 2 outfits (replacing top and bottom), 9 accessories, 5 footwear — and the
 * palette colours, all from design tokens. Feet at the origin, facing +z, about 2.3 units tall.
 */
import { type ChibiColor, type ChibiSkin, type DrawableFigure, ITEM_COLORS } from '@sat/shared';
import {
  BoxGeometry,
  CanvasTexture,
  CapsuleGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DataTexture,
  DoubleSide,
  type BufferGeometry,
  Group,
  LatheGeometry,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  MeshToonMaterial,
  NearestFilter,
  type Object3D,
  PlaneGeometry,
  RedFormat,
  SRGBColorSpace,
  SphereGeometry,
  type Texture,
  TorusGeometry,
  Vector2,
  Vector3,
} from 'three';

const TAU = Math.PI * 2;
const UP = new Vector3(0, 1, 0);

export type ChibiPalette = ReturnType<typeof readChibiPalette>;

/** Token colours used by the figures (and the stage around them). */
export function readChibiPalette(el: HTMLElement) {
  const css = getComputedStyle(el);
  const raw = (name: string) => css.getPropertyValue(name).trim();
  const tok = (name: string) => new Color(raw(name) || 'gray');
  const colors: Record<ChibiColor, Color> = {
    black: tok('--chibi-black'),
    brown: tok('--chibi-brown'),
    yellow: tok('--chibi-yellow'),
    red: tok('--chibi-red'),
    pink: tok('--chibi-pink'),
    blue: tok('--chibi-blue'),
    green: tok('--chibi-green'),
    white: tok('--chibi-white'),
  };
  const skins: Record<ChibiSkin, Color> = {
    rosy: tok('--skin-rosy'),
    light: tok('--skin-light'),
    golden: tok('--skin-golden'),
    tan: tok('--skin-tan'),
    brown: tok('--skin-brown'),
    dark: tok('--skin-dark'),
  };
  return {
    colors,
    skins,
    ink: tok('--ink'),
    ink2: tok('--ink-2'),
    paper: tok('--surface'),
    paperSide: tok('--bg'),
    brand: tok('--brand'),
    brandStrong: tok('--brand-strong'),
    primary: tok('--primary'),
    medal: [tok('--medal-1'), tok('--medal-2'), tok('--medal-3')] as const,
    medalInk: tok('--medal-1-ink'),
    skin: tok('--figure-skin'),
    blush: tok('--figure-blush'),
    confetti: ['--brand', '--primary', '--medal-1', '--st-done', '--hsk4', '--brand-on-dark'].map(
      tok,
    ),
    font: raw('--font-display') || 'serif',
    fontHan: raw('--font-han-serif') || 'serif',
  };
}

/** Three-step toon shading. */
export function toonRamp(): DataTexture {
  const t = new DataTexture(new Uint8Array([110, 190, 255]), 3, 1, RedFormat);
  t.minFilter = NearestFilter;
  t.magFilter = NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}

/**
 * Accessories held in the right hand. 008 §8 (V26-29): not drawn when both hands are busy (cup, clapping) — one constant,
 * so it follows whatever 008 approves.
 */
export const HANDHELD: ReadonlySet<string> = new Set(['wand', 'flag', 'sword', 'diploma']);

/** The "HSK9" certificate face, or null outside a browser. */
function diplomaTexture(p: ChibiPalette): CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const g = canvas.getContext('2d');
  if (!g) return null;
  g.fillStyle = `#${p.paper.getHexString()}`;
  g.fillRect(0, 0, 256, 192);
  g.strokeStyle = `#${p.brand.getHexString()}`;
  g.lineWidth = 12;
  g.strokeRect(10, 10, 236, 172);
  g.fillStyle = `#${p.ink.getHexString()}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `bold 72px ${p.font}`;
  g.fillText('HSK9', 128, 92);
  g.fillStyle = `#${p.medal[0].getHexString()}`;
  g.beginPath();
  g.arc(200, 150, 18, 0, TAU);
  g.fill();
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function mesh(geometry: BufferGeometry, material: Material, shadow = true): Mesh {
  const m = new Mesh(geometry, material);
  m.castShadow = shadow;
  return m;
}

/**
 * What the figure does: `champion` holds a gold cup up and jumps (rank 1), `clap` claps with a medal (ranks 2, 3),
 * `idle` stands and sways (the crowd around the podium), `showcase` waves gently (S10 preview), `cheer` jumps with both
 * arms up, waving, happy face, no cup (next to the S08 countdown, 006 V26-27). 024 (temple, AC-5.3): `stand` stands still
 * with the arms down (no wave), `pray` stands with joined palms, `kneel` kneels on a cushion with joined palms.
 */
export type ChibiPose =
  | 'champion'
  | 'clap'
  | 'idle'
  | 'showcase'
  | 'cheer'
  | 'run'
  | 'sit'
  | 'host'
  | 'stand'
  | 'pray'
  | 'kneel';

/** Expression of a figure built with `moods` (018 S25: happy after a right answer, sad after a wrong one). */
export type ChibiMood = 'neutral' | 'happy' | 'sad';

export interface ChibiFigureObject {
  root: Group;
  tick(t: number): void;
  /** Switches face and reaction; only figures built with `moods` have more than one face. */
  setMood(mood: ChibiMood): void;
}

export interface BuildOptions {
  pose: ChibiPose;
  /** Medal on a ribbon: 2 = silver, 3 = bronze (clap pose). */
  medal?: 2 | 3 | null;
  /** Animation phase offset (seconds), so a crowd does not move in step. */
  phase?: number;
  /** Fewer segments for the crowd. */
  lowDetail?: boolean;
  /** Build the neutral, happy and sad faces so `setMood` can switch them (the `sit` pose also reacts). */
  moods?: boolean;
}

/** One chibi figure of `f` in `pose`. */
export function buildFigure(
  p: ChibiPalette,
  ramp: Texture,
  f: DrawableFigure,
  o: BuildOptions,
): ChibiFigureObject {
  const seg = o.lowDetail ? 12 : 28;
  const toon = (color: Color) => new MeshToonMaterial({ color, gradientMap: ramp });
  const flat = (color: Color) => new MeshBasicMaterial({ color });
  const metal = (color: Color, glow = 0.18) =>
    new MeshStandardMaterial({
      color,
      emissive: color.clone().multiplyScalar(glow),
      metalness: 0.45,
      roughness: 0.32,
    });
  const skin = toon(p.skins[f.skin] ?? p.skin);
  const hairMat = toon(p.colors[f.hairColor]);
  // An outfit replaces top and bottom (§7 V26-28): its colour dresses the torso, sleeves and skirt / tunic. Every
  // garment has its fixed original colour (011 AC-16.23, V26-33); the colour fields of the figure are not drawn.
  const outfit = f.outfit === 'none' ? null : f.outfit;
  const itemColor = (id: string): Color => p.colors[ITEM_COLORS[id] ?? 'white'];
  const outfitMat = toon(itemColor(`outfit:${f.outfit}`));
  const topMat = outfit ? outfitMat : toon(itemColor(`top:${f.top}`));
  const bottomMat = toon(itemColor(`bottom:${f.bottom}`));
  /** Both áo dài (Việt Nam and khăn đóng) are a long tunic over light trousers. */
  const tunic = outfit === 'aoDai' || outfit === 'aoDaiNam';
  const white = toon(p.paper);
  const eye = flat(p.ink);
  const shine = flat(p.paper);
  const brandMat = toon(p.brand);
  const gold = metal(p.medal[0], 0.25);
  const brown = toon(p.colors.brown);
  const female = f.base === 'female';
  const pose = o.pose;
  const champion = pose === 'champion';
  /** Closed happy eyes and an open smile: the champion and the cheering figure. */
  const happy = champion || pose === 'cheer';
  const sphere = (r: number, s = seg) => new SphereGeometry(r, s, Math.max(8, Math.round(s * 0.7)));

  const root = new Group();
  const body = new Group();
  root.add(body);

  /* ---------- legs and footwear ---------- */
  // áo dài is worn over light trousers; the doll dress shows the legs
  const longLegs = outfit ? tunic : f.bottom === 'pants' || f.bottom === 'overalls';
  const legMat = tunic ? white : longLegs ? bottomMat : skin;
  const hips: Group[] = [];
  for (const s of [-1, 1]) {
    const hip = new Group();
    hip.position.set(0.13 * s, 0.42, 0);
    const leg = mesh(new CapsuleGeometry(female ? 0.088 : 0.1, 0.18, 4, 10), legMat);
    leg.position.y = -0.18;
    hip.add(leg);
    const shoeMat =
      f.shoes === 'leather' || f.shoes === 'boots'
        ? brown
        : f.shoes === 'slippers'
          ? brandMat
          : eye;
    if (f.shoes === 'sandals' || f.shoes === 'slippers') {
      const foot = mesh(sphere(0.1, 12), skin);
      foot.scale.set(1, 0.55, 1.3);
      foot.position.set(0, -0.34, 0.04);
      const sole = mesh(new BoxGeometry(0.2, 0.035, 0.32), f.shoes === 'sandals' ? brown : white);
      sole.position.set(0, -0.39, 0.05);
      const strap = mesh(new BoxGeometry(0.21, 0.035, 0.06), shoeMat, false);
      strap.position.set(0, -0.33, 0.1);
      hip.add(foot, sole, strap);
      if (f.shoes === 'sandals') {
        const back = mesh(new BoxGeometry(0.21, 0.03, 0.05), brown, false);
        back.position.set(0, -0.33, -0.06);
        hip.add(back);
      }
    } else {
      const foot = mesh(sphere(0.12, 14), f.shoes === 'leather' ? brown : shoeMat);
      foot.scale.set(1, f.shoes === 'leather' ? 0.5 : 0.6, 1.3);
      foot.position.set(0, -0.35, 0.04);
      hip.add(foot);
      if (f.shoes === 'sneakers') {
        const sole = mesh(new BoxGeometry(0.22, 0.04, 0.32), white, false);
        sole.position.set(0, -0.395, 0.05);
        hip.add(sole);
      }
      if (f.shoes === 'cleats') {
        // Giày đá bóng: white side stripe and studs under the sole
        const stripe = mesh(new BoxGeometry(0.235, 0.03, 0.2), white, false);
        stripe.position.set(0, -0.33, 0.05);
        hip.add(stripe);
        for (const z of [-0.06, 0.06, 0.16]) {
          const stud = mesh(new CylinderGeometry(0.02, 0.02, 0.04, 6), white, false);
          stud.position.set(0, -0.415, z);
          hip.add(stud);
        }
      }
      if (f.shoes === 'boots') {
        const shaft = mesh(new CylinderGeometry(0.12, 0.12, 0.2, 14), brown);
        shaft.position.set(0, -0.24, 0);
        hip.add(shaft);
      }
    }
    body.add(hip);
    hips.push(hip);
  }

  /* ---------- outfit (replaces top and bottom): áo dài, áo dài khăn đóng, đầm búp bê xòe ---------- */
  if (tunic) {
    // long fitted tunic: front and back panels down to the knees, open at the sides (the slits), mandarin collar
    for (const z of [0.2, -0.2]) {
      const panel = mesh(new BoxGeometry(0.42, 0.62, 0.04), outfitMat);
      panel.position.set(0, 0.27, z);
      panel.rotation.x = z > 0 ? -0.06 : 0.06;
      body.add(panel);
    }
    const waist = mesh(new CylinderGeometry(0.27, 0.29, 0.14, seg), outfitMat);
    waist.position.y = 0.55;
    const collar = mesh(new CylinderGeometry(0.13, 0.14, 0.09, seg), outfitMat, false);
    collar.position.y = 1.03;
    body.add(waist, collar);
    for (let i = 0; i < 3; i += 1) {
      const b = mesh(sphere(0.02, 8), gold, false);
      b.position.set(0.12 - i * 0.02, 0.96 - i * 0.07, 0.25);
      body.add(b);
    }
  } else if (outfit === 'dollDress') {
    const skirt = mesh(new CylinderGeometry(0.27, 0.66, 0.42, seg), outfitMat);
    skirt.position.y = 0.42;
    const hem = mesh(new TorusGeometry(0.65, 0.035, 6, seg), white, false);
    hem.rotation.x = Math.PI / 2;
    hem.position.y = 0.22;
    const collar = mesh(new TorusGeometry(0.17, 0.045, 8, seg), white, false);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.0;
    body.add(skirt, hem, collar);
    for (const s of [-1, 1]) {
      const bow = mesh(new ConeGeometry(0.07, 0.13, 10), white, false);
      bow.rotation.z = (Math.PI / 2) * s;
      bow.position.set(0.07 * s, 0.94, 0.26);
      body.add(bow);
    }
  } else if (f.bottom === 'skirt' || f.bottom === 'flare') {
    /* ---------- bottom: shorts, pants, overalls, skirts ---------- */
    const flare = f.bottom === 'flare';
    const skirt = mesh(
      new CylinderGeometry(0.26, flare ? 0.56 : 0.42, flare ? 0.36 : 0.3, seg),
      bottomMat,
    );
    skirt.position.y = flare ? 0.43 : 0.45;
    body.add(skirt);
    if (flare) {
      const hem = mesh(new TorusGeometry(0.55, 0.025, 6, seg), white, false);
      hem.rotation.x = Math.PI / 2;
      hem.position.y = 0.26;
      body.add(hem);
    }
  } else {
    const shorts = mesh(new CylinderGeometry(0.27, 0.31, 0.2, seg), bottomMat);
    shorts.position.y = 0.47;
    body.add(shorts);
  }
  if (!outfit && f.bottom === 'overalls') {
    const bib = mesh(new BoxGeometry(0.34, 0.26, 0.06), bottomMat);
    bib.position.set(0, 0.72, 0.25);
    body.add(bib);
    for (const s of [-1, 1]) {
      const strap = mesh(new BoxGeometry(0.06, 0.38, 0.04), bottomMat, false);
      strap.position.set(0.13 * s, 0.88, 0.24);
      body.add(strap);
      const button = mesh(sphere(0.025, 8), gold, false);
      button.position.set(0.13 * s, 0.8, 0.29);
      body.add(button);
    }
  }

  /* ---------- top ---------- */
  const torso = mesh(new CapsuleGeometry(0.27, 0.2, 6, seg), f.top === 'jacket' ? topMat : topMat);
  torso.scale.set(female ? 1.0 : 1.04, 1, 0.9);
  torso.position.y = 0.74;
  body.add(torso);
  if (outfit) {
    // the outfit already dressed the torso (topMat is the outfit colour)
  } else if (f.top === 'shirt') {
    for (const s of [-1, 1]) {
      const collar = mesh(new ConeGeometry(0.09, 0.14, 3), white, false);
      collar.rotation.set(Math.PI / 2, 0, (Math.PI / 2) * s);
      collar.position.set(0.07 * s, 0.98, 0.2);
      body.add(collar);
    }
    for (let i = 0; i < 3; i += 1) {
      const b = mesh(sphere(0.022, 8), white, false);
      b.position.set(0, 0.88 - i * 0.12, 0.27);
      body.add(b);
    }
  } else if (f.top === 'hoodie') {
    const hood = mesh(new TorusGeometry(0.2, 0.08, 8, seg, Math.PI * 1.2), topMat);
    hood.rotation.set(-0.3, 0, Math.PI * 0.9);
    hood.position.set(0, 1.0, -0.12);
    const pocket = mesh(new BoxGeometry(0.3, 0.12, 0.04), topMat, false);
    pocket.position.set(0, 0.62, 0.25);
    body.add(hood, pocket);
    for (const s of [-1, 1]) {
      const cord = mesh(new CylinderGeometry(0.012, 0.012, 0.16, 6), white, false);
      cord.position.set(0.06 * s, 0.9, 0.27);
      body.add(cord);
    }
  } else if (f.top === 'sweater') {
    const hem = mesh(new CylinderGeometry(0.29, 0.29, 0.07, seg), topMat);
    hem.position.y = 0.52;
    const neck = mesh(new TorusGeometry(0.15, 0.035, 6, seg), topMat, false);
    neck.rotation.x = Math.PI / 2;
    neck.position.y = 1.03;
    body.add(hem, neck);
  } else if (f.top === 'vest') {
    // Áo vest: white shirt in a V, lapels, two buttons
    const shirt = mesh(new ConeGeometry(0.12, 0.34, 3), white, false);
    shirt.rotation.set(Math.PI, 0, 0);
    shirt.position.set(0, 0.86, 0.23);
    body.add(shirt);
    for (const s of [-1, 1]) {
      const lapel = mesh(new BoxGeometry(0.07, 0.26, 0.03), topMat, false);
      lapel.position.set(0.09 * s, 0.88, 0.25);
      lapel.rotation.z = 0.3 * s;
      body.add(lapel);
    }
    for (let i = 0; i < 2; i += 1) {
      const b = mesh(sphere(0.022, 8), gold, false);
      b.position.set(0, 0.66 - i * 0.1, 0.27);
      body.add(b);
    }
  } else if (f.top === 'jersey') {
    // Áo đấu bóng đá: white V-neck trim and a yellow star on the chest
    for (const s of [-1, 1]) {
      const trim = mesh(new BoxGeometry(0.03, 0.14, 0.03), white, false);
      trim.position.set(0.045 * s, 0.97, 0.22);
      trim.rotation.z = 0.5 * s;
      body.add(trim);
    }
    const star = mesh(new ConeGeometry(0.075, 0.01, 5), flat(p.colors.yellow), false);
    star.rotation.set(Math.PI / 2, 0, 0);
    star.position.set(0, 0.76, 0.275);
    body.add(star);
  } else if (f.top === 'jacket') {
    const inner = mesh(new BoxGeometry(0.16, 0.42, 0.04), white, false);
    inner.position.set(0, 0.76, 0.24);
    const zip = mesh(new BoxGeometry(0.015, 0.4, 0.05), toon(p.ink2), false);
    zip.position.set(0.085, 0.76, 0.25);
    body.add(inner, zip);
    for (const s of [-1, 1]) {
      const lapel = mesh(new BoxGeometry(0.08, 0.2, 0.03), topMat, false);
      lapel.position.set(0.1 * s, 0.94, 0.24);
      lapel.rotation.z = 0.35 * s;
      body.add(lapel);
    }
  }

  /* ---------- medal (clap pose of ranks 2 and 3) ---------- */
  if (o.medal) {
    const m = metal(p.medal[o.medal - 1] ?? p.medal[1], 0.15);
    for (const s of [-1, 1]) {
      const band = mesh(new BoxGeometry(0.07, 0.32, 0.02), brandMat, false);
      band.position.set(0.075 * s, 0.9, 0.262);
      band.rotation.z = 0.42 * s;
      body.add(band);
    }
    const disc = mesh(new CylinderGeometry(0.12, 0.12, 0.04, 24), m);
    disc.rotation.x = Math.PI / 2;
    disc.position.set(0, 0.73, 0.295);
    const rim = mesh(new TorusGeometry(0.085, 0.013, 8, 24), m, false);
    rim.position.set(0, 0.73, 0.318);
    body.add(disc, rim);
  }

  /* ---------- back accessories ---------- */
  const wings: Mesh[] = [];
  if (f.accessory === 'wings') {
    const wingMat = new MeshToonMaterial({
      color: p.paper,
      gradientMap: ramp,
      transparent: true,
      opacity: 0.92,
      side: DoubleSide,
    });
    for (const s of [-1, 1]) {
      for (const [w, h, y] of [
        [0.42, 0.26, 0.98],
        [0.3, 0.18, 0.74],
      ] as const) {
        const wing = mesh(sphere(1, 16), wingMat);
        wing.scale.set(w, h, 0.03);
        wing.position.set(0.3 * s, y, -0.3);
        wing.rotation.set(0, -0.5 * s, 0.35 * s);
        body.add(wing);
        wings.push(wing);
      }
    }
  } else if (f.accessory === 'tie') {
    // Cà vạt: red tie under the collar, on top of whatever is worn
    const tieMat = toon(p.colors.red);
    const knot = mesh(new BoxGeometry(0.07, 0.06, 0.04), tieMat, false);
    knot.position.set(0, 0.98, 0.27);
    const blade = mesh(new BoxGeometry(0.075, 0.3, 0.025), tieMat, false);
    blade.position.set(0, 0.8, 0.285);
    const tip = mesh(new ConeGeometry(0.053, 0.06, 4), tieMat, false);
    tip.rotation.set(Math.PI, Math.PI / 4, 0);
    tip.position.set(0, 0.63, 0.285);
    body.add(knot, blade, tip);
  } else if (f.accessory === 'cape') {
    const cape = mesh(
      new CylinderGeometry(0.24, 0.42, 0.78, seg, 1, true, Math.PI * 0.62, Math.PI * 0.76),
      new MeshToonMaterial({ color: p.brand, gradientMap: ramp, side: DoubleSide }),
    );
    cape.position.set(0, 0.62, -0.02);
    body.add(cape);
  } else if (f.accessory === 'backpack') {
    const pack = mesh(new BoxGeometry(0.4, 0.42, 0.2), toon(p.primary));
    pack.position.set(0, 0.74, -0.32);
    const flap = mesh(new BoxGeometry(0.4, 0.14, 0.22), toon(p.ink2), false);
    flap.position.set(0, 0.92, -0.32);
    body.add(pack, flap);
    for (const s of [-1, 1]) {
      const strap = mesh(new BoxGeometry(0.05, 0.36, 0.04), toon(p.ink2), false);
      strap.position.set(0.15 * s, 0.82, 0.22);
      body.add(strap);
    }
  }

  /* ---------- head ---------- */
  const head = new Group();
  head.position.y = 1.6;
  body.add(head);
  const skull = mesh(sphere(0.6, seg + 4), skin);
  skull.scale.set(1.06, 0.96, 1);
  head.add(skull);

  const hairCap = (theta: number) => {
    const cap = mesh(new SphereGeometry(0.635, seg + 4, 14, 0, TAU, 0, Math.PI * theta), hairMat);
    cap.scale.set(1.06, 0.96, 1);
    cap.rotation.x = -0.42;
    head.add(cap);
  };
  const bangs = () => {
    for (const [x, y, z, rz] of [
      [-0.26, 0.3, 0.46, 0.5],
      [0, 0.34, 0.5, 0],
      [0.26, 0.3, 0.46, -0.5],
    ] as const) {
      const bang = mesh(sphere(0.2, 14), hairMat, false);
      bang.scale.set(1.05, 0.62, 0.5);
      bang.position.set(x, y, z);
      bang.rotation.z = rz;
      head.add(bang);
    }
  };
  // A hat covering the crown hides what sticks out of the hair (spikes, bun).
  // the khăn đóng of the áo dài khăn đóng is drawn only when no hat is worn (011 §7, V26-33)
  const khanDong = f.hat === 'none' && outfit === 'aoDaiNam';
  const covered =
    f.hat === 'cap' ||
    f.hat === 'beanie' ||
    f.hat === 'witch' ||
    f.hat === 'nonLa' ||
    f.hat === 'fedora' ||
    khanDong;
  switch (f.hair) {
    case 'spiky': {
      hairCap(0.5);
      bangs();
      for (const [x, y, z] of covered
        ? []
        : ([
            [-0.34, 0.42, -0.2],
            [0, 0.52, -0.18],
            [0.34, 0.42, -0.2],
            [-0.2, 0.55, 0.05],
            [0.2, 0.55, 0.05],
            [0, 0.38, -0.42],
          ] as const)) {
        const spike = mesh(new ConeGeometry(0.13, 0.28, 10), hairMat, false);
        const n = new Vector3(x, y, z).normalize();
        spike.position.copy(n.clone().multiplyScalar(0.6));
        spike.quaternion.setFromUnitVectors(UP, n);
        head.add(spike);
      }
      break;
    }
    case 'side': {
      hairCap(0.52);
      const swoop = mesh(sphere(0.24, 16), hairMat, false);
      swoop.scale.set(1.7, 0.55, 0.6);
      swoop.position.set(0.1, 0.34, 0.44);
      swoop.rotation.z = -0.3;
      const side = mesh(sphere(0.16, 12), hairMat, false);
      side.scale.set(0.6, 1, 0.8);
      side.position.set(-0.55, 0.12, 0.2);
      head.add(swoop, side);
      break;
    }
    case 'bob': {
      hairCap(0.53);
      bangs();
      const bob = mesh(sphere(0.63, seg), hairMat);
      bob.scale.set(1.04, 0.86, 0.9);
      bob.position.set(0, 0.02, -0.16);
      head.add(bob);
      break;
    }
    case 'long': {
      hairCap(0.53);
      bangs();
      const back = mesh(sphere(0.62, seg), hairMat);
      back.scale.set(1.02, 1.25, 0.6);
      back.position.set(0, -0.3, -0.32);
      head.add(back);
      for (const s of [-1, 1]) {
        const lock = mesh(new CapsuleGeometry(0.11, 0.42, 4, 10), hairMat, false);
        lock.position.set(0.57 * s, -0.32, 0.1);
        lock.rotation.z = 0.08 * s;
        head.add(lock);
      }
      break;
    }
    case 'twin': {
      hairCap(0.53);
      bangs();
      for (const s of [-1, 1]) {
        const tail = mesh(sphere(0.2, 14), hairMat);
        tail.scale.set(0.75, 1.45, 0.75);
        tail.position.set(0.66 * s, -0.12, -0.12);
        tail.rotation.z = 0.25 * s;
        const tie = mesh(new TorusGeometry(0.08, 0.025, 6, 14), brandMat, false);
        tie.rotation.y = Math.PI / 2;
        tie.position.set(0.6 * s, 0.14, -0.12);
        head.add(tail, tie);
      }
      break;
    }
    case 'bun': {
      hairCap(0.53);
      bangs();
      if (!covered) {
        const bun = mesh(sphere(0.22, 16), hairMat);
        bun.position.set(0, 0.64, -0.14);
        const band = mesh(new TorusGeometry(0.13, 0.03, 6, 16), brandMat, false);
        band.rotation.x = Math.PI / 2 - 0.3;
        band.position.set(0, 0.5, -0.1);
        head.add(bun, band);
      }
      break;
    }
  }

  /* ---------- hats ---------- */
  switch (f.hat) {
    case 'cap': {
      const dome = mesh(new SphereGeometry(0.665, seg, 12, 0, TAU, 0, Math.PI * 0.42), brandMat);
      dome.scale.set(1.07, 0.98, 1.03);
      dome.position.y = 0.04;
      dome.rotation.x = -0.28;
      const brim = mesh(
        new CylinderGeometry(0.36, 0.36, 0.035, seg, 1, false, -Math.PI / 2, Math.PI),
        toon(p.brandStrong),
        false,
      );
      brim.scale.set(1, 1, 1.25);
      brim.position.set(0, 0.36, 0.42);
      brim.rotation.x = 0.22;
      const button = mesh(sphere(0.05, 8), toon(p.brandStrong), false);
      button.position.set(0, 0.68, -0.08);
      head.add(dome, brim, button);
      break;
    }
    case 'beanie': {
      const dome = mesh(new SphereGeometry(0.67, seg, 12, 0, TAU, 0, Math.PI / 2), toon(p.primary));
      dome.scale.set(1.06, 0.95, 1.02);
      dome.position.y = 0.08;
      dome.rotation.x = -0.22;
      const rim = mesh(new TorusGeometry(0.66, 0.07, 8, seg), white, false);
      rim.rotation.x = Math.PI / 2 - 0.22;
      rim.scale.set(1.06, 1, 1);
      rim.position.set(0, 0.1, 0.02);
      const pom = mesh(sphere(0.13, 12), white);
      pom.position.set(0, 0.74, -0.12);
      head.add(dome, rim, pom);
      break;
    }
    case 'bow': {
      for (const s of [-1, 1]) {
        const wing = mesh(new ConeGeometry(0.12, 0.22, 12), brandMat, false);
        wing.rotation.z = (Math.PI / 2) * s;
        wing.position.set(0.4 + 0.11 * s, 0.46, 0.24);
        head.add(wing);
      }
      const knot = mesh(sphere(0.055, 10), brandMat, false);
      knot.position.set(0.4, 0.46, 0.27);
      head.add(knot);
      break;
    }
    case 'crown': {
      const ring = mesh(new CylinderGeometry(0.33, 0.37, 0.2, seg, 1, true), gold);
      (ring.material as MeshStandardMaterial).side = DoubleSide;
      ring.position.y = 0.62;
      head.add(ring);
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * TAU + Math.PI / 2;
        const spike = mesh(new ConeGeometry(0.07, 0.17, 8), gold, false);
        spike.position.set(Math.cos(a) * 0.33, 0.8, Math.sin(a) * 0.33);
        const gem = mesh(sphere(0.035, 8), flat(i % 2 ? p.brand : p.primary), false);
        gem.position.set(Math.cos(a) * 0.36, 0.62, Math.sin(a) * 0.36);
        head.add(spike, gem);
      }
      break;
    }
    case 'witch': {
      const witch = toon(p.ink2);
      const brim = mesh(new CylinderGeometry(0.78, 0.78, 0.04, seg), witch);
      brim.position.y = 0.46;
      brim.rotation.x = -0.12;
      const cone = mesh(new ConeGeometry(0.42, 0.95, seg), witch);
      cone.position.set(0.04, 0.92, -0.06);
      cone.rotation.z = -0.18;
      const band = mesh(new CylinderGeometry(0.41, 0.43, 0.09, seg), brandMat, false);
      band.position.set(0, 0.53, -0.02);
      head.add(brim, cone, band);
      break;
    }
    case 'nonLa': {
      // conical palm-leaf hat: a wide, flat cone with a few ribs and a chin strap
      const straw = toon(p.colors.yellow.clone().lerp(p.paper, 0.45));
      const cone = mesh(new ConeGeometry(0.98, 0.5, seg), straw);
      cone.position.y = 0.72;
      cone.rotation.x = -0.12;
      head.add(cone);
      for (let i = 1; i <= 2; i += 1) {
        const rib = mesh(
          new TorusGeometry(0.98 - i * 0.3, 0.012, 6, seg),
          toon(p.colors.brown),
          false,
        );
        rib.rotation.x = Math.PI / 2 - 0.12;
        rib.position.set(0, 0.47 + i * 0.15, 0.03 * i);
        head.add(rib);
      }
      const strap = mesh(new TorusGeometry(0.5, 0.015, 6, seg, Math.PI), toon(p.brand), false);
      strap.rotation.set(0, Math.PI / 2, Math.PI);
      strap.position.set(0, 0.0, 0.1);
      head.add(strap);
      break;
    }
    case 'fedora': {
      // Mũ phớt: wide brim, pinched crown, dark band
      const felt = toon(p.colors.brown);
      const brim = mesh(new CylinderGeometry(0.76, 0.76, 0.035, seg), felt);
      brim.position.y = 0.47;
      brim.rotation.x = -0.1;
      const crown = mesh(new CylinderGeometry(0.4, 0.46, 0.34, seg), felt);
      crown.position.set(0, 0.64, -0.02);
      crown.rotation.x = -0.1;
      const band = mesh(new CylinderGeometry(0.465, 0.47, 0.08, seg), toon(p.ink2), false);
      band.position.set(0, 0.52, -0.01);
      band.rotation.x = -0.1;
      head.add(brim, crown, band);
      break;
    }
    default:
      if (khanDong) {
        // khăn đóng: a wrapped turban ring in the colour of the áo dài
        const turban = toon(itemColor('outfit:aoDaiNam'));
        const ring = mesh(new CylinderGeometry(0.6, 0.66, 0.3, seg), turban);
        ring.position.y = 0.44;
        ring.rotation.x = -0.12;
        const top = mesh(new SphereGeometry(0.6, seg, 10, 0, TAU, 0, Math.PI / 2), turban);
        top.scale.set(1, 0.32, 1);
        top.position.set(0, 0.58, -0.02);
        head.add(ring, top);
        for (let i = 0; i < 3; i += 1) {
          const fold = mesh(
            new TorusGeometry(0.64 - i * 0.012, 0.018, 6, seg),
            toon(p.ink2),
            false,
          );
          fold.rotation.x = Math.PI / 2 - 0.12;
          fold.position.set(0, 0.34 + i * 0.1, 0.012 * i);
          head.add(fold);
        }
      }
      break;
  }

  /* ---------- face ---------- */
  // eyes and mouth of one expression; with `moods` all three are built and `setMood` shows one (018 S25)
  const faces = new Map<ChibiMood, Group>();
  const addFace = (kind: ChibiMood) => {
    const face = new Group();
    for (const s of [-1, 1]) {
      if (kind === 'happy') {
        const lid = mesh(new TorusGeometry(0.065, 0.018, 8, 16, Math.PI), eye, false);
        lid.position.set(0.2 * s, -0.04, 0.56);
        face.add(lid);
      } else {
        const ball = mesh(sphere(0.075, 14), eye, false);
        ball.scale.set(0.75, kind === 'sad' ? 0.9 : 1.15, 0.45);
        ball.position.set(0.2 * s, kind === 'sad' ? -0.07 : -0.04, 0.555);
        const glint = mesh(sphere(0.024, 8), shine, false);
        glint.position.set(0.2 * s + 0.02, kind === 'sad' ? -0.04 : 0, 0.59);
        face.add(ball, glint);
      }
      if (kind === 'sad') {
        // brows raised at the inner ends: a worried look
        const brow = mesh(new BoxGeometry(0.11, 0.022, 0.02), eye, false);
        brow.position.set(0.19 * s, 0.07, 0.55);
        brow.rotation.z = -0.38 * s;
        face.add(brow);
      }
    }
    if (kind === 'happy') {
      const mouth = mesh(
        new SphereGeometry(0.08, 14, 10, 0, TAU, Math.PI / 2, Math.PI / 2),
        flat(p.brandStrong),
        false,
      );
      mouth.scale.set(1.2, 1, 0.5);
      mouth.position.set(0, -0.19, 0.56);
      face.add(mouth);
    } else {
      const arc = mesh(new TorusGeometry(0.06, 0.016, 8, 16, Math.PI), eye, false);
      // a smile is the lower half of the ring, a frown the upper half
      arc.rotation.z = kind === 'sad' ? 0 : Math.PI;
      arc.position.set(0, kind === 'sad' ? -0.24 : -0.17, 0.565);
      face.add(arc);
    }
    face.visible = false;
    head.add(face);
    faces.set(kind, face);
  };
  const moods: ChibiMood[] = o.moods ? ['neutral', 'happy', 'sad'] : [happy ? 'happy' : 'neutral'];
  for (const kind of moods) addFace(kind);
  let mood: ChibiMood = moods[0] ?? 'neutral';
  let moodSince = 0;
  let lastT = 0;
  const showFace = () => {
    for (const [kind, face] of faces) face.visible = kind === mood;
  };
  showFace();
  for (const s of [-1, 1]) {
    if (female) {
      const lash = mesh(new BoxGeometry(0.07, 0.018, 0.02), eye, false);
      lash.position.set(0.27 * s, 0.05, 0.52);
      lash.rotation.z = 0.5 * s;
      head.add(lash);
    }
    const blush = mesh(
      new CircleGeometry(0.075, 16),
      new MeshBasicMaterial({ color: p.blush, transparent: true, opacity: 0.6 }),
      false,
    );
    blush.scale.set(1.3, 0.8, 1);
    blush.position.set(0.36 * s, -0.16, 0.46);
    blush.rotation.y = Math.atan2(0.36 * s, 0.46);
    head.add(blush);
  }
  if (f.accessory === 'glasses') {
    const frame = flat(p.ink);
    for (const s of [-1, 1]) {
      const lens = mesh(new TorusGeometry(0.1, 0.015, 8, 20), frame, false);
      lens.position.set(0.2 * s, -0.03, 0.6);
      head.add(lens);
    }
    const bridge = mesh(new BoxGeometry(0.1, 0.015, 0.015), frame, false);
    bridge.position.set(0, -0.01, 0.62);
    head.add(bridge);
  }

  /* ---------- arms; the right hand may hold the cup or a hand-held accessory ---------- */
  const arms = [-1, 1].map((s) => {
    const yaw = new Group();
    yaw.position.set(0.31 * s, 1.0, 0);
    const swing = new Group();
    yaw.add(swing);
    const sleeve = mesh(sphere(0.11, 12), topMat);
    // áo dài has long sleeves; the doll dress short puffed ones
    const bareArm = outfit
      ? outfit === 'dollDress'
      : f.top === 'tee' || f.top === 'shirt' || f.top === 'jersey';
    const arm = mesh(new CapsuleGeometry(0.075, 0.22, 4, 10), bareArm ? skin : topMat);
    arm.position.y = -0.18;
    const hand = mesh(sphere(0.095, 12), skin);
    hand.position.y = -0.38;
    swing.add(sleeve, arm, hand);
    body.add(yaw);
    return { s, yaw, swing };
  });

  let cup: Group | null = null;
  if (champion) {
    const cupGold = new MeshStandardMaterial({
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
    cup.add(mesh(new LatheGeometry(shape, 28), cupGold));
    for (const s of [-1, 1]) {
      const handle = mesh(new TorusGeometry(0.1, 0.024, 8, 18, Math.PI), cupGold, false);
      handle.position.set(0.23 * s, 0.38, 0);
      handle.rotation.z = (-Math.PI / 2) * s;
      cup.add(handle);
    }
    cup.scale.setScalar(1.3);
    cup.position.set(0, -0.6, 0.08);
    arms[1]?.swing.add(cup);
  }
  // 008 §8 (V26-29): a hand-held accessory is not drawn when both hands are busy (cup, clapping).
  let held: Group | null = null;
  if (HANDHELD.has(f.accessory) && !champion && pose !== 'clap') {
    held = new Group();
    if (f.accessory === 'wand') {
      const stick = mesh(new CylinderGeometry(0.018, 0.022, 0.5, 8), toon(p.ink2));
      stick.position.y = 0.2;
      const star = mesh(new ConeGeometry(0.09, 0.09, 5), gold, false);
      star.scale.set(1, 0.4, 1);
      star.rotation.x = Math.PI / 2;
      star.position.y = 0.48;
      const glow = mesh(sphere(0.05, 8), flat(p.medal[0]), false);
      glow.position.y = 0.48;
      held.add(stick, star, glow);
    } else if (f.accessory === 'flag') {
      // Cờ Việt Nam: red field, yellow five-pointed star
      const pole = mesh(new CylinderGeometry(0.016, 0.016, 0.8, 8), toon(p.ink2));
      pole.position.y = 0.32;
      const field = mesh(
        new PlaneGeometry(0.42, 0.28),
        new MeshToonMaterial({ color: p.colors.red, gradientMap: ramp, side: DoubleSide }),
      );
      field.position.set(0.22, 0.58, 0);
      const star = mesh(new ConeGeometry(0.07, 0.01, 5), flat(p.colors.yellow), false);
      star.rotation.set(Math.PI / 2, 0, 0);
      star.position.set(0.22, 0.58, 0.012);
      const back = star.clone();
      back.position.z = -0.012;
      held.add(pole, field, star, back);
    } else if (f.accessory === 'sword') {
      const blade = mesh(new BoxGeometry(0.06, 0.62, 0.015), metal(p.medal[1], 0.1));
      blade.position.y = 0.42;
      const tip = mesh(new ConeGeometry(0.043, 0.1, 4), metal(p.medal[1], 0.1), false);
      tip.scale.set(1, 1, 0.25);
      tip.position.y = 0.78;
      const guard = mesh(new BoxGeometry(0.24, 0.04, 0.05), gold, false);
      guard.position.y = 0.1;
      const grip = mesh(new CylinderGeometry(0.025, 0.025, 0.16, 8), brown);
      const pommel = mesh(sphere(0.035, 8), gold, false);
      pommel.position.y = -0.09;
      held.add(blade, tip, guard, grip, pommel);
    } else {
      // Tấm bằng "HSK9": a framed certificate held up in front of the body
      const face = diplomaTexture(p);
      const board = mesh(
        new BoxGeometry(0.44, 0.33, 0.02),
        face ? new MeshBasicMaterial({ map: face }) : white,
      );
      board.position.set(0, 0.16, 0.02);
      const frame = mesh(new BoxGeometry(0.48, 0.37, 0.015), brandMat, false);
      frame.position.set(0, 0.16, 0.005);
      held.add(frame, board);
    }
    // The right arm swings outwards (+z rotation), which alone would tip anything held upright back over the head:
    // sticks lean outwards instead, away from the head, and the certificate stays upright beside the body.
    if (f.accessory === 'diploma') {
      held.position.set(0.1, -0.4, 0.08);
      held.rotation.set(-0.2, 0, -0.35);
    } else {
      held.position.set(0, -0.4, 0.06);
      held.rotation.set(0.5, 0, -0.85);
    }
    arms[1]?.swing.add(held);
  }

  for (const a of arms) a.swing.rotation.z = 0.2 * a.s;

  const clapRate = 2.4 * TAU;
  const phase = o.phase ?? 0;
  const tick = (t: number) => {
    lastT = t;
    const tt = t + phase;
    for (const [i, w] of wings.entries())
      w.rotation.y = (i < 2 ? 0.5 : -0.5) + 0.25 * Math.sin(tt * 5);
    if (pose === 'champion') {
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
        const lift = a.s > 0 ? 2.15 + 0.18 * tuck : 2.35 + 0.35 * Math.sin(tt * 6);
        a.swing.rotation.z = lift * a.s;
        a.swing.rotation.x = -0.25;
      }
      if (cup) {
        cup.rotation.z = -(arms[1]?.swing.rotation.z ?? 0);
        cup.rotation.x = 0.25;
      }
    } else if (pose === 'cheer') {
      // 006 V26-30: one smooth, continuous bounce — height, squash and arms follow the same sine wave, so nothing snaps at
      // the landing; the scene keeps the figure's turn (no root rotation here)
      const wave = (tt * TAU) / 0.9;
      const up = 0.5 - 0.5 * Math.cos(wave);
      body.position.y = 0.24 * up;
      const sy = 0.95 + 0.08 * up;
      body.scale.set(1 + (1 - sy) * 0.6, sy, 1 + (1 - sy) * 0.6);
      // legs open a little sideways in the air (a star jump) instead of tucking back behind the body, so they stay seen
      for (const h of hips) {
        h.rotation.x = 0;
        h.rotation.z = 0.22 * up * Math.sign(h.position.x);
      }
      head.rotation.z = 0.06 * Math.sin(wave / 2);
      for (const a of arms) {
        a.swing.rotation.z = (2.4 + 0.3 * Math.sin(wave + (a.s > 0 ? Math.PI : 0))) * a.s;
        a.swing.rotation.x = -0.25;
      }
    } else if (pose === 'run') {
      // 017 S23: running — legs and arms swing in opposition, a small bounce at each step; seen from behind
      const stride = tt * 2 * TAU;
      body.position.y = 0.05 * Math.abs(Math.sin(stride));
      for (const h of hips)
        h.rotation.x = 0.7 * Math.sin(stride + (h.position.x > 0 ? 0 : Math.PI));
      for (const a of arms) {
        a.swing.rotation.z = 0.15 * a.s;
        a.swing.rotation.x = 0.8 * Math.sin(stride + (a.s > 0 ? Math.PI : 0));
      }
      head.rotation.z = 0.04 * Math.sin(stride);
    } else if (pose === 'host' && mood !== 'neutral') {
      // 018: the MC reacts too — seated applause for a right answer, a sympathetic slow head shake for a wrong one
      for (const h of hips) {
        h.rotation.x = -1.45;
        h.rotation.z = 0;
      }
      if (mood === 'happy') {
        const beat = Math.pow(0.5 + 0.5 * Math.sin(tt * clapRate), 0.7);
        for (const a of arms) {
          a.swing.rotation.set(-1.25, 0, 0.05 * a.s);
          a.yaw.rotation.y = -a.s * (0.22 + 0.4 * beat);
        }
        body.position.y = 0.02 * Math.abs(Math.sin(tt * clapRate * 0.5));
        head.rotation.x = -0.05;
        head.rotation.y = 0;
        head.rotation.z = 0.08 * Math.sin(tt * 1.6);
      } else {
        const since = Math.max(0, t - moodSince);
        const shake = Math.max(0.25, 1 - since / 3);
        for (const a of arms) {
          a.swing.rotation.set(-0.95, 0, 0.12 * a.s);
          a.yaw.rotation.y = 0;
        }
        body.position.y = 0;
        head.rotation.x = 0.12;
        head.rotation.y = 0.28 * shake * Math.sin(tt * 4);
        head.rotation.z = 0;
      }
    } else if ((pose === 'sit' || pose === 'host') && mood === 'happy') {
      // 018: right answer — seated bounce with both arms up, fading to a happy sway after ~2 s
      const since = Math.max(0, t - moodSince);
      const burst = Math.max(0.35, 1 - since / 2.5);
      for (const h of hips) {
        h.rotation.x = -1.45;
        h.rotation.z = 0;
      }
      body.position.y = 0.09 * burst * Math.abs(Math.sin(tt * 7));
      head.rotation.x = -0.08;
      head.rotation.z = 0.1 * Math.sin(tt * 3);
      for (const a of arms) {
        a.swing.rotation.x = -0.25;
        a.swing.rotation.z =
          (2.2 + 0.25 * Math.sin(tt * 8 + (a.s > 0 ? Math.PI : 0))) * a.s * burst;
        a.yaw.rotation.y = 0;
      }
    } else if ((pose === 'sit' || pose === 'host') && mood === 'sad') {
      // 018: wrong answer — head down, shoulders and arms dropped, a slow small shake of the head
      const since = Math.max(0, t - moodSince);
      const sink = Math.min(1, since / 0.5);
      for (const h of hips) {
        h.rotation.x = -1.45;
        h.rotation.z = 0;
      }
      body.position.y = -0.035 * sink;
      head.rotation.x = 0.32 * sink;
      head.rotation.z = 0.06 * Math.sin(tt * 2.2) * sink;
      for (const a of arms) {
        a.swing.rotation.x = -0.35;
        a.swing.rotation.z = 0.04 * a.s;
        a.yaw.rotation.y = 0;
      }
    } else if (pose === 'sit' || pose === 'host') {
      // 018 S25: seated at the studio desk — thighs forward, hands on the desk, a slow breath and nod; the host (MC)
      // lifts one hand now and then as if speaking
      body.position.y = 0.012 * Math.sin(tt * 1.6);
      for (const h of hips) {
        h.rotation.x = -1.45;
        h.rotation.z = 0;
      }
      head.rotation.z = 0.05 * Math.sin(tt * 0.9);
      head.rotation.x = 0.04 * Math.sin(tt * 1.3);
      head.rotation.y = 0;
      const talk = pose === 'host' ? Math.max(0, Math.sin(tt * 0.8)) ** 2 : 0;
      for (const a of arms) {
        const lift = a.s > 0 ? 0 : talk;
        a.swing.rotation.x = -0.95 - 0.7 * lift;
        a.swing.rotation.z = (0.12 + 0.25 * lift) * a.s;
        a.yaw.rotation.y = 0.2 * lift * Math.sin(tt * 5);
      }
    } else if (pose === 'kneel' || pose === 'pray') {
      // 024: joined palms in front of the chest; kneeling lowers the body and folds the legs back onto the cushion
      const kneel = pose === 'kneel';
      body.position.y = (kneel ? -0.2 : 0) + 0.006 * Math.sin(tt * 1.4);
      for (const h of hips) {
        h.rotation.x = kneel ? 1.5 : 0;
        h.rotation.z = 0;
      }
      head.rotation.set(0.08, 0, 0);
      for (const a of arms) {
        a.swing.rotation.set(-1.25, 0, 0.05 * a.s);
        a.yaw.rotation.y = -a.s * 0.62;
      }
    } else if (pose === 'stand') {
      // 024: standing still, arms down — no wave or other idle gesture in the main hall
      body.position.y = 0.008 * Math.sin(tt * 1.6);
      head.rotation.set(0, 0, 0.025 * Math.sin(tt * 1.1));
      for (const a of arms) {
        a.swing.rotation.set(0, 0, 0.2 * a.s);
        a.yaw.rotation.y = 0;
      }
    } else if (pose === 'clap') {
      const beat = Math.pow(0.5 + 0.5 * Math.sin(tt * clapRate), 0.7);
      for (const a of arms) {
        a.swing.rotation.set(-1.2, 0, 0.05 * a.s);
        a.yaw.rotation.y = -a.s * (0.22 + 0.4 * beat);
      }
      body.position.y = 0.035 * Math.abs(Math.sin(tt * clapRate * 0.5));
      head.rotation.z = 0.09 * Math.sin(tt * 1.6);
      head.rotation.x = -0.05 + 0.04 * Math.sin(tt * clapRate);
    } else {
      // idle / showcase: sway, and every few seconds a wave of the left hand (showcase waves more)
      const wave = pose === 'showcase' ? 1 : 0.6;
      body.position.y = 0.025 * Math.sin(tt * 2.1);
      head.rotation.z = 0.06 * Math.sin(tt * 1.3);
      const w = Math.max(0, Math.sin(tt * 0.9)) ** 3;
      const left = arms[0];
      const right = arms[1];
      if (left) {
        left.swing.rotation.z = -(0.2 + w * wave * 2.2);
        left.swing.rotation.x = -0.1 * w;
        left.yaw.rotation.y = 0.3 * w * Math.sin(tt * 9);
      }
      if (right) {
        right.swing.rotation.z = held ? 0.35 : 0.2;
        right.swing.rotation.x = held ? -0.6 : 0;
      }
    }
  };
  const setMood = (next: ChibiMood) => {
    if (!faces.has(next) || next === mood) return;
    mood = next;
    moodSince = lastT;
    showFace();
  };
  tick(0);
  return { root, tick, setMood };
}

/** Disposes every geometry, material and texture under `root` (not `keep`). */
export function disposeTree(root: Object3D, keep: ReadonlySet<Texture> = new Set()): void {
  const textures = new Set<Texture>();
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    o.geometry.dispose();
    const mats: Material[] = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if ('map' in m && m.map) textures.add(m.map as Texture);
      if ('gradientMap' in m && m.gradientMap) textures.add(m.gradientMap as Texture);
      m.dispose();
    }
  });
  for (const t of textures) if (!keep.has(t)) t.dispose();
}
