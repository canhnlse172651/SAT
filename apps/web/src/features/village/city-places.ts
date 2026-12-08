/**
 * 022 V26-57 — the places of Phố giao tiếp drawn like the real thing (REQ-22) and the two outskirts complexes, "Sân bay"
 * and "Ga tàu" (REQ-23). Every building follows the feature checklist of spec 022 §7 ("Diện mạo công trình chủ đề"):
 * the keys it draws are reported in `ItemArt.features` for QA, the parts a tap treats as the building (AC-22.4) are
 * separate sub-groups of the item (`ItemArt.parts`), and the decorative motion (lanterns, a revolving door, flags,
 * striped awnings, the milk-tea cup, the taxiing plane) goes through `Animated` so it stops under reduced motion.
 * Local frame of an item: footprint centred on 0, ground at y = 0, front = +z (the camera sees +z and ± x faces).
 */
import {
  CanvasTexture,
  Group,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PlaneGeometry,
  Quaternion,
  SRGBColorSpace,
  Vector3,
} from 'three';
import {
  type HouseStyle,
  ITEM_PLANS,
  PLANE_LENGTH,
  PLANE_PARKS,
  PLATFORM,
  TOWER,
  TRAIN,
} from '@sat/shared';
import {
  type Animated,
  Builder,
  type ItemArt,
  type Palette,
  type PaletteKey,
  bench,
  tex,
  unitBox,
  unitCyl,
  windowAt,
} from './city-art';
import type { SignAtlas } from './sign-atlas';
import type { ItemId } from './village-items';
import {
  type GateInfo,
  MAP_HALL,
  TEMPLE_KEYS,
  bambooGrove,
  censer,
  compoundWall,
  hangingLantern,
  mainHall,
  paifang,
  stoneLantern,
} from '../temple/temple-model';

/** What a place builder gets from the scene besides its own batch builder. */
export interface PlaceContext {
  group: Group;
  p: Palette;
  animated: Animated[];
  material: (key: string) => Material;
  /** CSS font families for the Hanzi signs and for Latin text. */
  hanFont: string;
  font: string;
  anisotropy: number;
  /** V26-99 P1-3: the scene's sign atlas — every sign is drawn into it (one canvas each without it). */
  atlas?: SignAtlas;
}

const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);
const q = (axis: Vector3, a: number) => new Quaternion().setFromAxisAngle(axis, a);

/**
 * A plane with text drawn on a canvas (a signboard): `bg` null = text only. V26-99 P1-3: drawn into the scene's sign
 * atlas when one is given (one shared texture), else on a canvas of its own.
 */
export function signMesh(
  text: string,
  w: number,
  h: number,
  fg: string,
  bg: string | null,
  font: string,
  anisotropy: number,
  atlas?: SignAtlas,
): Mesh | null {
  if (atlas) return atlas.sign(text, w, h, fg, bg, font);
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = Math.max(64, Math.round((512 * h) / w));
  const g = c.getContext('2d');
  if (!g) return null;
  if (bg) {
    g.fillStyle = bg;
    const r = c.height * 0.18;
    g.beginPath();
    g.roundRect(0, 0, c.width, c.height, r);
    g.fill();
  }
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const size = Math.min(c.height * 0.72, (c.width * 0.9) / Math.max(1, text.length) / 0.95);
  g.font = `700 ${Math.round(size)}px ${font}`;
  g.fillText(text, c.width / 2, c.height / 2 + size * 0.04);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = anisotropy;
  const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: t, transparent: true }));
  m.renderOrder = 1;
  return m;
}

/** Helpers over one item: features, pickable / animated parts (sub-groups), signs. */
export class Place {
  readonly features: string[] = [];
  readonly parts: Record<string, Object3D> = {};
  readonly boxes: NonNullable<ItemArt['featureBoxes']> = {};
  constructor(
    readonly b: Builder,
    readonly ctx: PlaceContext,
  ) {}

  feature(...keys: string[]): void {
    this.features.push(...keys);
  }

  /** Where a checklist feature stands (its box in the item's frame, metres) — read by the QA hook for NFR-17. */
  mark(key: string, cx: number, cy: number, cz: number, sx: number, sy: number, sz: number): void {
    this.boxes[key] = [cx, cy, cz, sx, sy, sz];
  }

  /** A separately batched sub-group at (x, y, z) of the item's frame; `anim` makes it move (never under reduced motion). */
  part(
    key: string,
    x: number,
    y: number,
    z: number,
    draw: (pb: Builder) => void,
    anim?: Omit<Animated, 'obj'>,
  ): Group {
    const pb = new Builder();
    draw(pb);
    const g = new Group();
    // named: the "Chỉ đường" icon frames some places by their parts (019 AC-14.7, 024 AC-3.1)
    g.name = key;
    for (const m of pb.meshes(this.ctx.material)) g.add(m);
    g.position.set(x, y, z);
    this.ctx.group.add(g);
    this.parts[key] = g;
    if (anim) this.ctx.animated.push({ ...anim, obj: g });
    return g;
  }

  /** A Hanzi (or Latin) sign facing +z at (x, y, z); `ry` turns it. */
  sign(
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    fg: PaletteKey | 'white',
    bg: PaletteKey | null,
    ry = 0,
    latin = false,
  ): void {
    const col = (k: PaletteKey | 'white') => (k === 'white' ? '#ffffff' : this.ctx.p[k].getStyle());
    const m = signMesh(
      text,
      w,
      h,
      col(fg),
      bg ? col(bg) : null,
      latin ? this.ctx.font : this.ctx.hanFont,
      this.ctx.anisotropy,
      this.ctx.atlas,
    );
    if (!m) return;
    m.position.set(x, y, z);
    m.rotation.y = ry;
    this.ctx.group.add(m);
  }

  art(top: number): ItemArt {
    return { top, features: this.features, parts: this.parts, featureBoxes: this.boxes };
  }
}

/* ---------- small props ---------- */

/** A cylinder along z (axis rotated from y). */
export function cylZ(
  b: Builder,
  key: string,
  x: number,
  y: number,
  z: number,
  r: number,
  len: number,
  seg = 12,
  top = 1,
): void {
  b.add(
    key,
    unitCyl(seg, top),
    new Matrix4().compose(new Vector3(x, y, z), q(X, Math.PI / 2), new Vector3(r, len, r)),
  );
}
/** A cylinder along x. */
export function cylX(
  b: Builder,
  key: string,
  x: number,
  y: number,
  z: number,
  r: number,
  len: number,
  seg = 12,
): void {
  b.add(
    key,
    unitCyl(seg),
    new Matrix4().compose(new Vector3(x, y, z), q(Z, Math.PI / 2), new Vector3(r, len, r)),
  );
}
/** A box tilted about x (a sloped awning, a ramp). */
export function tilted(
  b: Builder,
  key: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  ax: number,
): void {
  b.add(
    key,
    unitBox(),
    new Matrix4().compose(new Vector3(x, y, z), q(X, ax), new Vector3(w, h, d)),
  );
}
/** Four wheels of a vehicle whose length runs along `axis`. */
export function wheels(
  b: Builder,
  cx: number,
  cz: number,
  halfL: number,
  halfW: number,
  r: number,
  axis: 'x' | 'z',
): void {
  for (const a of [-1, 1])
    for (const s of [-1, 1]) {
      if (axis === 'z') cylX(b, 'post', cx + s * halfW, r, cz + a * halfL, r, 0.14, 10);
      else cylZ(b, 'post', cx + a * halfL, r, cz + s * halfW, r, 0.14, 10);
    }
}

/* ---------- the outskirts complexes (REQ-23) ---------- */

/** The passenger plane in its own frame: nose towards +z, ≥ 6 m long, windows along the body, two wings, a tail fin. */
function plane(pb: Builder): void {
  const L = PLANE_LENGTH;
  const body = L * 0.74;
  cylZ(pb, 'wall5', 0, 0.95, 0, 0.56, body, 16);
  pb.add(
    'wall5',
    unitCyl(16, 0.2),
    new Matrix4().compose(
      new Vector3(0, 0.95, body / 2 + 0.6),
      q(X, Math.PI / 2),
      new Vector3(0.56, 1.3, 0.56),
    ),
  );
  pb.add(
    'wall5',
    unitCyl(14, 0.28),
    new Matrix4().compose(
      new Vector3(0, 1.05, -body / 2 - 0.7),
      q(X, -Math.PI / 2),
      new Vector3(0.52, 1.4, 0.5),
    ),
  );
  pb.box('brand', 0, 0.98, 0, 1.15, 0.1, body * 0.96);
  for (let i = 0; i < 11; i++)
    for (const s of [-1, 1])
      pb.box('glass', s * 0.55, 1.08, -body / 2 + 0.9 + i * 0.6, 0.03, 0.18, 0.26);
  pb.box('glass', 0, 1.2, body / 2 + 0.44, 0.7, 0.2, 0.3);
  for (const s of [-1, 1]) {
    pb.add(
      'wall5',
      unitBox(),
      new Matrix4().compose(
        new Vector3(s * 2.3, 0.86, -0.3),
        q(Y, s * 0.32),
        new Vector3(4.4, 0.08, 1.25),
      ),
    );
    cylZ(pb, 'post', s * 1.9, 0.62, 0.2, 0.26, 1.2, 12);
    pb.add(
      'wall5',
      unitBox(),
      new Matrix4().compose(
        new Vector3(s * 1.0, 1.1, -body / 2 - 0.8),
        q(Y, s * 0.3),
        new Vector3(1.6, 0.06, 0.6),
      ),
    );
  }
  pb.add(
    'brand',
    unitBox(),
    new Matrix4().compose(
      new Vector3(0, 1.85, -body / 2 - 0.5),
      q(X, 0.35),
      new Vector3(0.08, 1.6, 1.1),
    ),
  );
  cylX(pb, 'post', 0, 0.2, body / 2 - 0.3, 0.16, 0.3, 10);
  for (const s of [-1, 1]) cylX(pb, 'post', s * 0.9, 0.2, -0.4, 0.18, 0.3, 10);
  for (const s of [-1, 1]) pb.box('post', s * 0.9, 0.5, -0.4, 0.06, 0.5, 0.06);
  pb.box('post', 0, 0.5, body / 2 - 0.3, 0.06, 0.5, 0.06);
}

function airport(pl: Place, w: number, d: number): ItemArt {
  const { b } = pl;
  const fz = d / 2;
  const plan = ITEM_PLANS.airport;
  const doorX = plan.door.x - plan.x;
  const h = 2.5;
  // the passenger terminal: a long glass front under an overhanging roof, 机场 over its sliding door
  b.box('stone', 0, 0.09, 0, w + 0.2, 0.18, d + 0.2);
  b.box('stone', 0, -0.06, 0, w + 0.4, 0.12, d + 0.4);
  b.box('wall5', 0, 0.18 + (h - 0.18) / 2, -0.12, w, h - 0.18, d - 0.24);
  const panes = Math.round(w / 1.2);
  for (let i = 0; i < panes; i++) {
    const u = -w / 2 + (i + 0.5) * (w / panes);
    b.box('glass', u, 0.18 + (h - 0.18) / 2, fz - 0.04, w / panes - 0.06, h - 0.3, 0.04);
    b.box('frame', u - w / panes / 2, h / 2, fz - 0.02, 0.06, h, 0.1);
  }
  b.box('frame', w / 2, h / 2, fz - 0.02, 0.06, h, 0.1);
  b.box('frame', 0, 1.3, fz, w, 0.05, 0.08);
  b.box('roof5', 0, h + 0.1, 0.2, w + 0.5, 0.2, d + 0.9);
  b.box('frame', 0, h + 0.1, fz + 0.55, w + 0.5, 0.22, 0.08);
  for (let i = 0; i <= Math.floor(w / 2.4); i++)
    b.cyl('frame', -w / 2 + 0.4 + i * 2.4, 0.18, fz + 0.5, 0.06, h - 0.1, 8);
  pl.feature('glassFront', 'roofOverhang');
  b.box('frame', doorX, 0.6, fz + 0.015, 1.5, 1.2, 0.05);
  b.box('glass', doorX, 0.6, fz + 0.04, 1.36, 1.08, 0.03);
  b.box('frame', doorX, 0.6, fz + 0.06, 0.04, 1.08, 0.02);
  b.box('post', doorX, 0.06, fz + 0.1, 1.5, 0.04, 0.1);
  pl.sign('机场', doorX, h + 0.55, fz + 0.62, 2.6, 0.62, 'white', 'navy');
  pl.feature('door', 'sign');
  // the control tower, the tallest thing of the airport, with its glass cabin
  pl.part('tower', TOWER.x - plan.x, 0, TOWER.z - plan.z, (pb) => {
    pb.cyl('stone', 0, -0.1, 0, TOWER.r + 0.1, 0.2, 16);
    pb.cyl('wall5', 0, 0, 0, 0.72, 6.2, 16, 0.85);
    pb.box('frame', 0, 6.3, 0, 2.1, 0.2, 2.1);
    pb.box('glass', 0, 6.95, 0, 1.9, 1.1, 1.9);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) pb.box('frame', sx * 0.95, 6.95, sz * 0.95, 0.08, 1.1, 0.08);
    pb.cone('roof5', 0, 7.5, 0, 1.5, 0.5, 4, Math.PI / 4);
    pb.cyl('post', 0, 7.95, 0, 0.03, 1.1, 6);
    pb.sphere('brand', 0, 9.1, 0, 0.07);
  });
  pl.feature('tower');
  // three parked planes on their stands (AC-23.8: standing still — owner decision 2026-11-18, no taxiing)
  PLANE_PARKS.forEach((park, i) => {
    pl.part(`plane${i + 1}`, park.x - plan.x, 0, park.z - plan.z, plane);
    // the stand's centre line on the apron
    b.box('gold', park.x - plan.x, 0.004, park.z - plan.z, 0.12, 0.008, 7.5);
  });
  pl.feature('plane', 'planes3', 'apron');
  return pl.art(h + 1.0);
}

function station(pl: Place, w: number, d: number, rng: () => number): ItemArt {
  const { b } = pl;
  const fz = d / 2;
  const plan = ITEM_PLANS.station;
  const doorX = plan.door.x - plan.x;
  const h = 2.4;
  b.box('stone', 0, 0.09, 0, w + 0.1, 0.18, d + 0.1);
  b.box('stone', 0, -0.06, 0, w + 0.4, 0.12, d + 0.4);
  b.box(tex('wall3', 'brick'), 0, 0.18 + (h - 0.18) / 2, 0, w, h - 0.18, d, 0, 0.9);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) b.box('frame', (sx * w) / 2, h / 2, (sz * d) / 2, 0.1, h, 0.1);
  b.box('frame', 0, 1.22, 0, w + 0.06, 0.08, d + 0.06);
  b.box('roof3', 0, h + 0.08, 0, w + 0.3, 0.16, d + 0.3);
  b.box('frame', 0, h + 0.28, 0, w + 0.3, 0.24, 0.1);
  for (let i = 0; i < 10; i++) {
    const u = -w / 2 + 0.9 + i * ((w - 1.8) / 9);
    if (Math.abs(u - doorX) > 1.1) windowAt(b, 'front', u, 0.78, fz, rng, null, false);
    if (Math.abs(u) > 1.2) windowAt(b, 'front', u, 1.82, fz, rng, null, false);
  }
  // the door onto the forecourt
  b.box('frame', doorX, 0.66, fz + 0.015, 1.7, 1.32, 0.05);
  b.box('door', doorX, 0.64, fz + 0.04, 1.5, 1.2, 0.03);
  b.box('frame', doorX, 0.64, fz + 0.06, 0.04, 1.2, 0.02);
  b.box('stone', doorX, 0.04, fz + 0.22, 1.9, 0.08, 0.4);
  pl.feature('door');
  // (1) the clock tower in the middle of the facade, 火车站 over the door
  b.box(tex('wall3', 'brick'), 0, 2.2, 0, 2.1, 4.4, 2.1, 0, 0.9);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) b.box('frame', sx * 1.05, 2.2, sz * 1.05, 0.1, 4.4, 0.1);
  b.box('frame', 0, 4.42, 0, 2.3, 0.1, 2.3);
  b.cone('roof3', 0, 4.47, 0, 1.6, 0.9, 4, Math.PI / 4);
  b.sphere('gold', 0, 5.42, 0, 0.09);
  pl.part('clock', 0, 3.5, 1.06, (pb) => {
    pb.cyl('frame', 0, -0.03, 0, 0.6, 0.06, 24);
    pb.add(
      'frame',
      unitCyl(24),
      new Matrix4().compose(new Vector3(0, 0, 0), q(X, Math.PI / 2), new Vector3(0.6, 0.06, 0.6)),
    );
    pb.add(
      'post',
      unitCyl(24),
      new Matrix4().compose(
        new Vector3(0, 0, 0.035),
        q(X, Math.PI / 2),
        new Vector3(0.64, 0.01, 0.64),
      ),
    );
    pb.add(
      'frame',
      unitCyl(24),
      new Matrix4().compose(
        new Vector3(0, 0, 0.04),
        q(X, Math.PI / 2),
        new Vector3(0.55, 0.01, 0.55),
      ),
    );
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      pb.box('post', Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0.05, 0.05, 0.05, 0.01);
    }
    pb.add(
      'post',
      unitBox(),
      new Matrix4().compose(new Vector3(0.1, 0.14, 0.06), q(Z, -0.6), new Vector3(0.05, 0.4, 0.01)),
    );
    pb.add(
      'post',
      unitBox(),
      new Matrix4().compose(
        new Vector3(-0.12, 0.04, 0.06),
        q(Z, 1.2),
        new Vector3(0.04, 0.3, 0.01),
      ),
    );
  });
  pl.sign('火车站', doorX, h + 0.28, fz + 0.2, 2.3, 0.5, 'white', 'brand');
  pl.feature('clock', 'sign');
  // (2) the platform with its canopy on a row of posts, beside the tracks, (4) the parked train
  const px = (PLATFORM.x0 + PLATFORM.x1) / 2 - plan.x;
  const pz = (PLATFORM.z0 + PLATFORM.z1) / 2 - plan.z;
  const pw = PLATFORM.x1 - PLATFORM.x0;
  const pd = PLATFORM.z1 - PLATFORM.z0;
  pl.part('platform', px, 0, pz, (pb) => {
    pb.box('kerb', 0, 0.14, 0, pw, 0.3, pd);
    pb.box(tex('paving', 'paving'), 0, 0.3, 0, pw - 0.06, 0.02, pd - 0.06, 0, 0.55);
    pb.box('gold', -pw / 2 + 0.16, 0.315, 0, 0.1, 0.01, pd - 0.2);
    const posts = Math.floor(pd / 2.4);
    for (let i = 0; i <= posts; i++)
      pb.cyl('post', 0.3, 0.3, -pd / 2 + 0.6 + i * ((pd - 1.2) / posts), 0.06, 2.5, 8);
    pb.box('roof5', 0, 2.84, 0, pw + 0.9, 0.08, pd);
    pb.box('frame', 0, 2.9, 0, pw + 0.9, 0.04, 0.08);
    for (let i = 0; i < 3; i++) bench(pb, 0.4, -pd / 2 + 3 + i * 5, Math.PI / 2, 0.31);
    pb.box('navy', 0.55, 1.6, -pd / 2 + 1.0, 0.04, 0.6, 1.0);
    pb.box('frame', 0.52, 1.6, -pd / 2 + 1.0, 0.01, 0.5, 0.9);
  });
  pl.part('train', TRAIN.x - plan.x, 0, TRAIN.z - plan.z, (pb) => {
    const L = TRAIN.length;
    const loco = 3.6;
    const car = (L - loco - 0.4) / 2;
    // the locomotive at the south end, nose towards +z
    const lz = L / 2 - loco / 2;
    pb.box('navy', 0, 0.78, lz, 1.3, 1.0, loco);
    pb.add(
      'navy',
      unitBox(),
      new Matrix4().compose(
        new Vector3(0, 0.78, lz + loco / 2 + 0.1),
        q(X, 0.5),
        new Vector3(1.2, 0.9, 0.5),
      ),
    );
    pb.box('roof5', 0, 1.33, lz, 1.2, 0.12, loco - 0.3);
    pb.box('glass', 0, 1.0, lz + loco / 2 + 0.02, 1.0, 0.36, 0.03);
    for (const s of [-1, 1]) pb.box('glass', s * 0.66, 1.0, lz + 0.9, 0.02, 0.3, 0.7);
    pb.box('gold', 0, 0.44, lz, 1.34, 0.1, loco - 0.2);
    pb.sphere('lamp', 0, 0.9, lz + loco / 2 + 0.3, 0.09, 0.09, 0.05, 8);
    for (let k = 0; k < 2; k++) {
      const cz = lz - loco / 2 - 0.2 - car / 2 - k * (car + 0.2);
      pb.box('wall5', 0, 0.78, cz, 1.26, 1.0, car);
      pb.box('roof5', 0, 1.33, cz, 1.2, 0.12, car - 0.1);
      pb.box('brand', 0, 0.5, cz, 1.3, 0.14, car);
      for (let i = 0; i < 5; i++)
        for (const s of [-1, 1])
          pb.box(
            'glass',
            s * 0.64,
            0.95,
            cz - car / 2 + 0.5 + i * ((car - 1.0) / 4),
            0.02,
            0.36,
            0.5,
          );
      pb.box('door', 0.64, 0.7, cz + car / 2 - 0.3, 0.02, 0.84, 0.4);
    }
    for (let i = 0; i < 10; i++)
      for (const s of [-1, 1])
        cylX(pb, 'post', s * 0.5, 0.22, L / 2 - 0.6 - i * 1.2, 0.22, 0.16, 10);
  });
  pl.feature('platform', 'canopy', 'train');
  return pl.art(5.3);
}

/**
 * 024 #17 "Chùa" (spec 024 §7 "Diện mạo chùa trên bản đồ", V26-67), alone in the west outskirts: a raised compound with
 * red walls under grey tiled caps (#1), the three-bay paifang gate with its 福 plaque and stone steps (#2), bamboo groves on
 * both sides of the paved forecourt (#3), the bronze censer with rising smoke and stone lanterns (#4), the main hall on its
 * two-tier podium with a double stair, red railing, round windows, a round red door and a double hip-and-gable roof (#5 —
 * the largest and tallest building of the outskirts, #6) and two red lanterns at the gate (#7). Drawn in the temple's own
 * frame (gate towards +z, like every builder of `temple-model.ts`) and turned a quarter so the gate faces east onto
 * "Đường lên chùa"; the door point is in front of the gate's middle bay.
 */
function temple(pl: Place, w: number, d: number, rng: () => number): ItemArt {
  const { b } = pl;
  // the temple frame: width W along its facade (world z), depth D from the back (world −x) to the gate (world +x)
  const W = d;
  const D = w;
  const ROT = Math.PI / 2;
  const toItem = (lx: number, lz: number): [number, number] => [lz, -lx];
  /** A separately batched part drawn in the temple frame around its pivot (lx, ly, lz). */
  const part = (
    key: string,
    lx: number,
    ly: number,
    lz: number,
    draw: (pb: Builder) => void,
    anim?: Omit<Animated, 'obj'>,
  ) => {
    const [x, z] = toItem(lx, lz);
    pl.part(
      key,
      x,
      ly,
      z,
      (pb) => {
        pb.push(0, 0, 0, ROT);
        draw(pb);
        pb.pop();
      },
      anim,
    );
  };
  const sign = (
    text: string,
    lx: number,
    ly: number,
    lz: number,
    sw: number,
    sh: number,
    back = false,
  ) => {
    const [x, z] = toItem(lx, lz);
    pl.sign(text, x, ly, z, sw, sh, 'gold', 'navy', ROT + (back ? Math.PI : 0));
  };
  const base = 0.3;
  // (1) the raised base, paved, and the red walls with grey tiled caps (the gap of the gate in the front wall)
  part('wall', 0, 0, 0, (pb) => {
    pb.box(TEMPLE_KEYS.stone, 0, base / 2, 0, W, base, D, 0, 0.45);
    pb.box('kerb', 0, base + 0.01, 0, W + 0.1, 0.03, D + 0.1);
    pb.box(tex('paving', 'paving'), 0, base + 0.03, 0, W - 1.2, 0.01, D - 1.2, 0, 0.4);
    pb.push(0, base, 0);
    const t = 0.5;
    const h = 2.5;
    const x1 = W / 2 - t / 2;
    const z1 = D / 2 - t / 2;
    const gateHalf = 6.3;
    compoundWall(pb, -x1, -z1, x1, -z1, h, t);
    compoundWall(pb, -x1, -z1, -x1, z1, h, t);
    compoundWall(pb, x1, -z1, x1, z1, h, t);
    compoundWall(pb, -x1, z1, -gateHalf, z1, h, t);
    compoundWall(pb, gateHalf, z1, x1, z1, h, t);
    pb.pop();
  });
  pl.feature('compound', 'base', 'walls', 'wallTiles');
  // the stone path from the gate to the hall's stairs
  const gz = D / 2 - 1.3;
  const hallW = 24;
  const hallD = 10.5;
  const hz = -D / 2 + 0.7 + (hallD + 2.8) / 2;
  b.push(0, 0, 0, ROT);
  b.box(TEMPLE_KEYS.stone, 0, base + 0.04, (gz + hz) / 2 + 2, 3.2, 0.02, gz - hz - 2, 0, 0.6);
  b.pop();
  // (2) the paifang on its platform with steps towards the road
  const gate = { info: null as GateInfo | null };
  part('gate', 0, base, gz, (pb) => {
    gate.info = paifang(pb, 1.0);
  });
  const gi = gate.info as GateInfo | null;
  if (gi) {
    sign(
      '福',
      0,
      base + gi.plaque.y,
      gz + gi.plaque.z + 0.01,
      gi.plaque.w * 0.9,
      gi.plaque.h * 0.9,
    );
    sign(
      '福',
      0,
      base + gi.plaque.y,
      gz - gi.plaque.z - 0.01,
      gi.plaque.w * 0.9,
      gi.plaque.h * 0.9,
      true,
    );
    // (7) two red lanterns hanging in the side bays, swaying
    gi.lanterns.forEach((l, i) =>
      part(`lantern${i + 1}`, l.x, base + l.y, gz + l.z, (pb) => hangingLantern(pb, 1.0), {
        kind: 'swing',
        phase: i * 1.3,
      }),
    );
  }
  pl.feature(
    'gate',
    'paifang3',
    'redPillars4',
    'goldBases',
    'goldEaves',
    'dragons',
    'plaque',
    'gateSteps',
    'lanterns',
  );
  // (3) bamboo groves on both sides of the forecourt (V26-102: standing still, no swaying)
  const groves: [number, number][] = [
    [-W / 2 + 4.2, gz - 2.8],
    [W / 2 - 4.2, gz - 2.8],
    [-W / 2 + 4.0, gz - 7.6],
    [W / 2 - 4.0, gz - 7.6],
  ];
  groves.forEach(([x, z], i) =>
    part(`bamboo${i + 1}`, x, base, z, (pb) => bambooGrove(pb, rng, 2.1, 8.2, 12)),
  );
  pl.feature('bamboo', 'bambooGroves4');
  // (4) the bronze censer in the middle of the forecourt (smoke rising) and four stone lanterns along the path
  const cz = (gz + hz + hallD / 2 + 3.6) / 2;
  part('censer', 0, base, cz, (pb) => censer(pb, 0, 0, 1.6));
  part(
    'smoke',
    0,
    base + 2.6,
    cz,
    (pb) => {
      for (let i = 0; i < 6; i++)
        pb.sphere(
          'wall5',
          Math.sin(i * 1.7) * 0.14,
          0.2 + i * 0.36,
          Math.cos(i * 1.3) * 0.1,
          0.12 + i * 0.05,
        );
    },
    { kind: 'spin', phase: 0 },
  );
  b.push(0, base, 0, ROT);
  for (const s of [-1, 1]) for (const z of [cz - 2.6, cz + 2.4]) stoneLantern(b, s * 3.2, z, 1.6);
  b.pop();
  pl.feature('censer', 'smoke', 'stoneLanterns4');
  // (5) the main hall at the end of the forecourt, facing the gate — the map's variant (MAP_HALL: porch folded against
  // the walls, a short lower eave) so its brick walls, round windows and round door show from the 55° view (AC-2.1)
  const hall = { top: 0 };
  part('hall', 0, base, hz, (pb) => {
    const info = mainHall(pb, hallW, hallD, MAP_HALL);
    hall.top = info.top;
    pl.feature(`hallTop:${(base + info.top).toFixed(1)}`);
    const p = info.plaque;
    sign('大雄宝殿', 0, base + p.y, hz + p.z + 0.12, p.w * 0.92, p.h * 0.8);
  });
  pl.feature(
    'hall',
    'podium2',
    'doubleStair',
    'redRailing',
    'redColumns',
    'brickWalls',
    'roundWindows',
    'roundDoor',
  );
  pl.feature('roof:doubleHipGable', 'greyTiles', 'redGables', 'ridgeOrnaments');
  return pl.art(base + hall.top);
}

/** The place builders keyed by item id (every other id is drawn by `buildItem` itself). */
export function buildPlace(
  id: ItemId,
  b: Builder,
  w: number,
  d: number,
  rng: () => number,
  ctx: PlaceContext,
): ItemArt | null {
  const pl = new Place(b, ctx);
  switch (id) {
    case 'airport':
      return airport(pl, w, d);
    case 'station':
      return station(pl, w, d, rng);
    case 'temple':
      return temple(pl, w, d, rng);
    default:
      return null;
  }
}

/**
 * Style keys of the decorative houses (city-art `styledHouse`), same vocabulary as `PLACE_STYLES` (footprint, storeys,
 * roof, wall, windows / balconies) — QA compares every topic place with every house (022 AC-22.3, TC-151).
 */
export const HOUSE_STYLE_KEYS: Record<HouseStyle, string[]> = {
  gable: [
    'footprint:rowHouse',
    'storeys:2',
    'roof:gableAlongStreet',
    'wall:painted',
    'windows:shutters',
  ],
  cottage: [
    'footprint:cottage',
    'storeys:1',
    'roof:hipTiles',
    'wall:painted',
    'windows:flowerBoxes',
  ],
  narrow: [
    'footprint:narrowTownhouse',
    'storeys:3',
    'roof:gableToStreet',
    'wall:painted',
    'balconies:iron',
  ],
  flat: ['footprint:block', 'storeys:2', 'roof:flatTerrace', 'wall:painted', 'windows:wideModern'],
  tower: [
    'footprint:cornerTower',
    'storeys:2',
    'roof:coneAndGable',
    'wall:painted',
    'windows:small',
  ],
  brick: ['footprint:brickHouse', 'storeys:2', 'roof:lowGable', 'wall:brickRed', 'windows:plain'],
  timber: [
    'footprint:timberHouse',
    'storeys:2',
    'roof:steepGable',
    'wall:halfTimber',
    'windows:lattice4',
  ],
  villa: ['footprint:villa', 'storeys:2', 'roof:hipPortico', 'wall:painted', 'columns:4'],
  mansard: [
    'footprint:townhouseMansard',
    'storeys:2',
    'roof:mansard',
    'wall:painted',
    'windows:dormers',
  ],
};

/** Style keys of a place for AC-22.3 (footprint, storeys, roof, walls, windows, balconies) — QA compares pairs. */
export const PLACE_STYLES: Partial<Record<ItemId, string[]>> = {
  conv1: [
    'footprint:pavilion',
    'storeys:2',
    'roof:curvedDoubleEave',
    'wall:creamRedColumns',
    'awning:red',
    'windows:lattice',
  ],
  conv2: [
    'footprint:tower',
    'storeys:10',
    'roof:crownSpire',
    'wall:glassTeal',
    'balconies:14',
    'windows:curtain',
  ],
  conv3: [
    'footprint:hall',
    'storeys:1',
    'roof:glassVault',
    'wall:whiteRedBase',
    'windows:glassFront',
    'stalls:8',
  ],
  conv4: [
    'footprint:round',
    'storeys:1',
    'roof:giantCup',
    'wall:glassPink',
    'windows:order',
    'awning:striped',
  ],
  conv5: [
    'footprint:terminal',
    'storeys:1',
    'roof:gullWing',
    'wall:glass',
    'windows:none',
    'taxi:yes',
  ],
  // V26-70: the hospital is a landmark (city-civic buildHospital)
  conv6: [
    'footprint:landmark',
    'storeys:6',
    'roof:helipadCross',
    'wall:white',
    'windows:ribbons',
    'ramp:yes',
  ],
  conv7: [
    'footprint:double',
    'storeys:2',
    'roof:pedimentClockTower',
    'wall:stoneOchre',
    'columns:6',
    'windows:arched',
  ],
  airport: [
    'footprint:long',
    'storeys:1',
    'roof:overhang',
    'wall:glass',
    'windows:panes',
    'tower:yes',
  ],
  temple: [
    'footprint:compound',
    'storeys:2',
    'roof:doubleHipGable',
    'wall:red',
    'gate:paifang',
    'bamboo:4',
  ],
  station: [
    'footprint:long',
    'storeys:2',
    'roof:clockTower',
    'wall:brick',
    'windows:rows',
    'platform:yes',
  ],
};
