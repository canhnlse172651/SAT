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
import { ITEM_PLANS, PLANE_LENGTH, PLANE_PARKS, PLATFORM, TOWER, TRAIN } from '@sat/shared';
import {
  type Animated,
  Builder,
  type ItemArt,
  type Palette,
  type PaletteKey,
  bench,
  house,
  tex,
  unitBox,
  unitCyl,
  windowAt,
} from './city-art';
import type { ItemId } from './village-items';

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
}

const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);
const q = (axis: Vector3, a: number) => new Quaternion().setFromAxisAngle(axis, a);

/** A plane with text drawn on a canvas (a signboard): `bg` null = text only. */
function signMesh(
  text: string,
  w: number,
  h: number,
  fg: string,
  bg: string | null,
  font: string,
  anisotropy: number,
): Mesh | null {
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
class Place {
  readonly features: string[] = [];
  readonly parts: Record<string, Object3D> = {};
  constructor(
    readonly b: Builder,
    readonly ctx: PlaceContext,
  ) {}

  feature(...keys: string[]): void {
    this.features.push(...keys);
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
    );
    if (!m) return;
    m.position.set(x, y, z);
    m.rotation.y = ry;
    this.ctx.group.add(m);
  }

  art(top: number): ItemArt {
    return { top, features: this.features, parts: this.parts };
  }
}

/* ---------- small props ---------- */

/** A cylinder along z (axis rotated from y). */
function cylZ(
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
function cylX(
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
function tilted(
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
function wheels(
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
function table(
  b: Builder,
  x: number,
  z: number,
  r: number,
  chairs: number,
  key: PaletteKey = 'wood',
): void {
  b.cyl(key, x, 0.52, z, r, 0.04, 14);
  b.cyl('post', x, 0, z, 0.03, 0.52, 6);
  b.cyl('post', x, 0.0, z, 0.14, 0.03, 10);
  for (let i = 0; i < chairs; i++) {
    const a = (i / chairs) * Math.PI * 2 + Math.PI / 2;
    const cx = x + Math.cos(a) * (r + 0.2);
    const cz = z + Math.sin(a) * (r + 0.2);
    b.box(key, cx, 0.3, cz, 0.22, 0.04, 0.22);
    b.box('post', cx, 0.15, cz, 0.03, 0.3, 0.03);
    // the back on the far side
    b.box(
      key,
      cx + Math.cos(a) * 0.1,
      0.46,
      cz + Math.sin(a) * 0.1,
      0.2,
      0.3,
      0.03,
      -a + Math.PI / 2,
    );
  }
}
function pot(b: Builder, x: number, z: number, key: PaletteKey = 'wall4'): void {
  b.cyl(key, x, 0, z, 0.16, 0.26, 10, 0.8);
  b.sphere('leaf', x, 0.42, z, 0.2, 0.22, 0.2, 8);
}

/* ---------- the seven places of Phố giao tiếp (REQ-22) ---------- */

function restaurant(pl: Place, w: number, d: number, rng: () => number): ItemArt {
  const { b } = pl;
  const fz = d / 2;
  const bodyD = 2.4;
  const bz = -fz + bodyD / 2; // the body stands at the back, the terrace in front of it
  b.push(0, 0, bz);
  const { top } = house(
    b,
    {
      w,
      d: bodyD,
      h: 2.0,
      wall: 'wall1',
      roof: 'roof1',
      ridge: 'x',
      door: true,
      shop: true,
      chimney: false,
      balcony: false,
      shutters: null,
    },
    rng,
  );
  b.pop();
  const front = bz + bodyD / 2;
  pl.feature('redRoof');
  // (1) a red awning the whole width of the front, over the window and the door
  tilted(b, 'brand', 0, 1.56, front + 0.3, w + 0.1, 0.04, 0.62, 0.42);
  for (const s of [-1, 1]) b.box('post', (s * (w + 0.1)) / 2, 0.78, front + 0.56, 0.05, 1.5, 0.05);
  pl.feature('awning');
  // (2) 餐厅 over the door — on the awning's fascia, where the eaves cannot hide it
  b.box('brand', 0, 1.38, front + 0.6, w + 0.1, 0.34, 0.05);
  pl.sign('餐厅', 0, 1.38, front + 0.64, 1.1, 0.3, 'white', 'brand');
  pl.feature('sign');
  // (3) two red lanterns, swinging from the awning's corners
  for (const s of [-1, 1])
    pl.part(
      s < 0 ? 'lantern1' : 'lantern2',
      s * (w / 2 - 0.3),
      1.5,
      front + 0.42,
      (pb) => {
        pb.cyl('post', 0, -0.16, 0, 0.012, 0.16, 6);
        pb.cyl('gold', 0, -0.22, 0, 0.09, 0.06, 10);
        pb.sphere('brand', 0, -0.42, 0, 0.16, 0.2, 0.16, 10);
        pb.cyl('gold', 0, -0.66, 0, 0.09, 0.05, 10);
        pb.cyl('gold', 0, -0.78, 0, 0.015, 0.12, 6);
      },
      { kind: 'swing', phase: s },
    );
  pl.feature('lanterns');
  // (4) the terrace: two tables with two chairs each, a parasol over the left one
  pl.part('terrace', 0, 0, front + 0.95, (pb) => {
    pb.box(tex('paving', 'paving'), 0, 0.008, 0, w - 0.2, 0.016, 1.5, 0, 0.55);
    table(pb, -0.78, 0.05, 0.27, 2);
    table(pb, 0.78, 0.05, 0.27, 2);
    pb.cyl('post', -0.78, 0, 0.05, 0.025, 1.45, 6);
    pb.cone('awning', -0.78, 1.42, 0.05, 0.62, 0.22, 10);
    pb.sphere('gold', -0.78, 1.66, 0.05, 0.03);
  });
  pl.feature('terrace', 'parasol');
  // (5) the menu board beside the door
  pl.part('menu', w / 2 - 0.28, 0, front + 0.36, (pb) => {
    for (const s of [-1, 1]) {
      pb.box('post', s * 0.16, 0.42, -0.04, 0.03, 0.84, 0.03);
      pb.box('post', s * 0.16, 0.42, 0.04, 0.03, 0.84, 0.03, 0.2);
    }
    pb.box('post', 0, 0.5, 0, 0.42, 0.56, 0.03);
    pb.box('frame', 0, 0.5, 0.02, 0.36, 0.48, 0.01);
    for (let i = 0; i < 4; i++)
      pb.box('trim', -0.02, 0.66 - i * 0.1, 0.03, 0.24 - (i % 2) * 0.08, 0.025, 0.005);
  });
  pl.feature('menuBoard');
  // (6) a table with two chairs seen in the big window
  b.box('wood', -0.62, 0.62, front + 0.07, 0.3, 0.03, 0.12);
  b.box('post', -0.62, 0.52, front + 0.07, 0.03, 0.2, 0.03);
  for (const s of [-1, 1]) b.box('wood', -0.62 + s * 0.22, 0.6, front + 0.07, 0.08, 0.2, 0.04);
  pl.feature('windowTable');
  return pl.art(top + 0.25);
}

function hotel(pl: Place, w: number, d: number, rng: () => number): ItemArt {
  const { b } = pl;
  const fz = d / 2;
  const bodyD = 2.6;
  const bz = -fz + bodyD / 2;
  const front = bz + bodyD / 2;
  const h = 4.45; // four storeys — the tallest of the street
  b.box('stone', 0, 0.09, bz, w + 0.08, 0.18, bodyD + 0.08);
  b.box('wall6', 0, 0.18 + (h - 0.18) / 2, bz, w, h - 0.18, bodyD);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      b.box('trim', (sx * w) / 2, h / 2, bz + (sz * bodyD) / 2, 0.09, h, 0.09);
  for (let f = 1; f < 4; f++) b.box('trim', 0, 0.1 + f * 1.08, bz, w + 0.05, 0.06, bodyD + 0.05);
  b.box('roof5', 0, h + 0.08, bz, w + 0.24, 0.16, bodyD + 0.24);
  b.box('trim', 0, h + 0.3, bz, w + 0.24, 0.28, 0.1);
  pl.feature('storeys4');
  // (2) rows of windows on every upper storey, balconies on four of them
  let balconies = 0;
  for (let f = 1; f < 4; f++) {
    const fy = 0.1 + f * 1.08 + 0.62;
    for (const u of [-0.62, 0.62]) {
      windowAt(b, 'front', u, fy, front, rng, null, false);
      if (f < 3) {
        b.box('stone', u, fy - 0.42, front + 0.2, 0.96, 0.06, 0.4);
        for (let i = -2; i <= 2; i++)
          b.box('post', u + i * 0.22, fy - 0.26, front + 0.38, 0.025, 0.3, 0.025);
        b.box('post', u, fy - 0.1, front + 0.38, 0.96, 0.03, 0.03);
        balconies += 1;
      }
    }
    for (const face of ['left', 'right'] as const)
      for (const u of [bz - 0.6, bz + 0.6]) windowAt(b, face, u, fy, w / 2, rng, null, false);
  }
  pl.feature('windowRows', `balconies${balconies}`);
  // (3) the canopy from the entrance to the kerb (the sidewalk edge is 0.9 beyond the front)
  pl.part('canopy', 0, 0, front, (pb) => {
    pb.box('brand', 0, 1.36, 0.62, 1.7, 0.08, 1.3);
    pb.box('gold', 0, 1.3, 1.27, 1.7, 0.1, 0.04);
    for (const s of [-1, 1]) pb.box('post', s * 0.78, 0.66, 1.2, 0.06, 1.32, 0.06);
  });
  pl.feature('canopy');
  // (4) the revolving door: a glass drum with four turning panels
  b.cyl('glass', 0, 0.02, front + 0.02, 0.46, 1.06, 20);
  b.cyl('trim', 0, 1.08, front + 0.02, 0.5, 0.06, 20);
  pl.part(
    'door',
    0,
    0.04,
    front + 0.02,
    (pb) => {
      pb.box('frame', 0, 0.52, 0, 0.86, 1.0, 0.03);
      pb.box('frame', 0, 0.52, 0, 0.03, 1.0, 0.86);
      pb.cyl('post', 0, 0, 0, 0.03, 1.04, 6);
    },
    { kind: 'revolve', phase: 0 },
  );
  pl.feature('revolvingDoor');
  // (5) 酒店 high on the facade
  pl.sign('酒店', 0, h - 0.52, front + 0.07, 1.3, 0.48, 'gold', 'navy');
  pl.feature('sign');
  // (6) flagpoles with flags and potted plants either side of the entrance
  for (const s of [-1, 1]) {
    b.cyl('post', s * 1.1, 0, front + 0.8, 0.03, 2.3, 6);
    b.sphere('gold', s * 1.1, 2.33, front + 0.8, 0.04);
    pl.part(
      s < 0 ? 'flag1' : 'flag2',
      s * 1.1,
      2.05,
      front + 0.8,
      (pb) => pb.box('brand', 0.19, 0, 0, 0.36, 0.22, 0.02),
      { kind: 'flag', phase: s * 1.3 },
    );
    pot(b, s * 0.74, front + 0.42);
  }
  pl.feature('flagpoles2', 'plants2');
  return pl.art(h + 0.7);
}

function supermarket(pl: Place, w: number, d: number): ItemArt {
  const { b } = pl;
  const fz = d / 2;
  const bodyD = 2.2;
  const bz = -fz + bodyD / 2;
  const front = bz + bodyD / 2;
  const h = 1.7;
  b.box('stone', 0, 0.09, bz, w + 0.08, 0.18, bodyD + 0.08);
  b.box('wall5', 0, 0.18 + (h - 0.18) / 2, bz, w, h - 0.18, bodyD);
  b.box('roof5', 0, h + 0.06, bz, w + 0.2, 0.12, bodyD + 0.2);
  b.box('brand', 0, h + 0.2, bz + bodyD / 2 + 0.06, w + 0.2, 0.26, 0.1);
  pl.feature('oneStoreyWide');
  // (1) the glass front across the whole width, with mullions and a sliding door in the middle
  b.box('frame', 0, 0.74, front + 0.015, w - 0.3, 1.2, 0.05);
  b.box('glass', 0, 0.74, front + 0.04, w - 0.4, 1.1, 0.03);
  for (const u of [-1.2, -0.4, 0.4, 1.2]) b.box('frame', u, 0.74, front + 0.06, 0.04, 1.1, 0.02);
  b.box('frame', 0, 1.3, front + 0.06, w - 0.4, 0.04, 0.02);
  b.box('post', 0, 0.06, front + 0.07, 0.8, 0.04, 0.03);
  pl.feature('glassFront');
  // (2) 超市
  pl.sign('超市', 0, h + 0.2, front + 0.13, 1.3, 0.4, 'white', 'brand');
  pl.feature('sign');
  // (3) a row of shopping carts in front of the door
  pl.part('carts', -0.95, 0, front + 0.5, (pb) => {
    for (let i = 0; i < 3; i++) {
      const x = i * 0.42;
      pb.box('frame', x, 0.42, 0, 0.3, 0.26, 0.34);
      pb.box('stone', x, 0.42, 0, 0.26, 0.2, 0.3);
      pb.box('post', x, 0.62, -0.2, 0.32, 0.03, 0.03);
      for (const s of [-1, 1]) pb.box('post', x + s * 0.15, 0.5, -0.19, 0.025, 0.24, 0.025);
      for (const s of [-1, 1])
        for (const a of [-1, 1])
          pb.sphere('post', x + s * 0.13, 0.06, a * 0.14, 0.05, 0.05, 0.05, 6);
      for (const s of [-1, 1]) pb.box('post', x + s * 0.13, 0.2, 0, 0.02, 0.26, 0.02);
    }
  });
  pl.feature('carts');
  // (4) two market stalls beside the shop, under striped canopies, (5) crates of fruit in three colours
  const stall = (key: string, x: number) => {
    pl.part(key, x, 0, front + 0.95, (pb) => {
      pb.box('wood', 0, 0.56, 0, 0.92, 0.06, 0.62);
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) pb.box('wood', sx * 0.4, 0.27, sz * 0.25, 0.05, 0.54, 0.05);
      const crates: [number, PaletteKey][] = [
        [-0.28, 'brand'],
        [0, 'flower2'],
        [0.28, 'leaf2'],
      ];
      for (const [cx, c] of crates) {
        pb.box('wood', cx, 0.65, 0.04, 0.26, 0.12, 0.3);
        for (let i = 0; i < 3; i++)
          pb.sphere(c, cx + (i - 1) * 0.07, 0.74, 0.04 + (i % 2) * 0.06, 0.05, 0.05, 0.05, 6);
      }
      for (const s of [-1, 1]) pb.box('post', s * 0.44, 0.9, -0.24, 0.035, 1.8, 0.035);
    });
    pl.part(
      `${key}Canopy`,
      x,
      1.78,
      front + 0.72,
      (pb) => {
        for (let i = 0; i < 5; i++)
          tilted(pb, i % 2 ? 'awning2' : 'awning', -0.4 + i * 0.2, 0, 0.36, 0.2, 0.03, 0.74, 0.3);
      },
      { kind: 'flutter', phase: x },
    );
  };
  stall('stall1', 0.58);
  stall('stall2', 1.3);
  pl.feature('stalls2', 'stripedCanopies', 'fruit3colours');
  return pl.art(h + 0.55);
}

function milkTea(pl: Place, w: number, d: number, rng: () => number): ItemArt {
  const { b } = pl;
  const fz = d / 2;
  const bodyD = 1.6;
  const bz = -fz + bodyD / 2;
  b.push(0, 0, bz);
  const { top } = house(
    b,
    {
      w,
      d: bodyD,
      h: 1.5,
      wall: 'wall7',
      roof: 'roof4',
      ridge: 'x',
      door: false,
      shop: true,
      chimney: false,
      balcony: false,
      shutters: null,
    },
    rng,
  );
  b.pop();
  const front = bz + bodyD / 2;
  pl.feature('smallest');
  // (2) the giant milk-tea cup on the roof: cup, lid, straw, pearls — it turns slowly
  pl.part(
    'cup',
    0,
    top - 0.08,
    bz,
    (pb) => {
      pb.cyl('wall2', 0, 0, 0, 0.34, 0.74, 18, 0.88);
      pb.cyl('wall5', 0, 0.74, 0, 0.32, 0.06, 18);
      pb.sphere('wall5', 0, 0.8, 0, 0.3, 0.1, 0.3, 12);
      pb.add(
        'brand',
        unitCyl(8),
        new Matrix4().compose(
          new Vector3(0.12, 1.05, 0),
          q(Z, -0.28),
          new Vector3(0.035, 0.6, 0.035),
        ),
      );
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        pb.sphere(
          'timber',
          Math.cos(a) * 0.3,
          0.12 + (i % 2) * 0.1,
          Math.sin(a) * 0.3,
          0.06,
          0.06,
          0.06,
          6,
        );
      }
    },
    { kind: 'spin', phase: 0 },
  );
  pl.feature('cupOnRoof', 'straw', 'pearls');
  // (3) the order window: a counter at the sidewalk side under the shop window
  b.box('wood', -0.28, 0.42, front + 0.2, 0.9, 0.08, 0.34);
  b.box('wall5', -0.28, 0.2, front + 0.2, 0.86, 0.36, 0.3);
  b.cyl('wall5', -0.5, 0.46, front + 0.26, 0.05, 0.12, 8);
  b.cyl('wall5', -0.34, 0.46, front + 0.26, 0.05, 0.14, 8);
  pl.feature('orderWindow');
  // (4) 奶茶 on the board, a coffee-cup sign with 咖啡 hanging at the side
  pl.sign('奶茶', 0, Math.min(1.48, 1.5 - 0.2), front + 0.09, 1.0, 0.2, 'brand', null);
  pl.part('coffeeSign', w / 2 + 0.08, 1.0, front - 0.3, (pb) => {
    pb.box('post', 0, 0.3, 0, 0.03, 0.03, 0.4);
    pb.cyl('wall5', 0, -0.02, 0.2, 0.11, 0.16, 12, 0.85);
    pb.cyl('trunk', 0, 0.14, 0.2, 0.1, 0.02, 12);
    pb.box('wall5', 0.14, 0.06, 0.2, 0.06, 0.1, 0.03);
  });
  pl.sign('咖啡', w / 2 + 0.08, 0.84, front - 0.1, 0.34, 0.15, 'white', 'trunk');
  pl.feature('signs');
  // (5) two small tables outside
  pl.part('tables', 0, 0, front + 0.82, (pb) => {
    table(pb, -0.5, 0, 0.2, 2, 'wall5');
    table(pb, 0.5, 0, 0.2, 2, 'wall5');
  });
  pl.feature('tables2');
  return pl.art(top + 1.1);
}

function transport(pl: Place, w: number, d: number): ItemArt {
  const { b } = pl;
  b.box(tex('paving', 'paving'), 0, 0.006, 0, w, 0.012, d, 0, 0.55);
  // (3) the metro entrance: steps going down between two low walls with railings, 地铁 on a post — the building's door
  for (const s of [-1, 1]) {
    b.box('stone', s * 0.5, 0.2, 0.25, 0.12, 0.4, 1.2);
    for (const z of [-0.3, 0.25, 0.8]) b.box('post', s * 0.5, 0.6, z, 0.03, 0.4, 0.03);
    b.box('post', s * 0.5, 0.8, 0.25, 0.03, 0.03, 1.14);
  }
  b.box('post', 0, -0.03, 0.2, 0.86, 0.02, 1.1);
  for (let i = 0; i < 5; i++) b.box('kerb', 0, 0.16 - i * 0.05, 0.8 - i * 0.22, 0.86, 0.04, 0.22);
  b.box('stone', 0, 0.2, -0.38, 0.9, 0.42, 0.08);
  b.cyl('post', 0.9, 0, 1.2, 0.03, 1.5, 6);
  pl.sign('地铁', 0.9, 1.4, 1.22, 0.56, 0.26, 'white', 'navy');
  pl.feature('metroStairs', 'railings', 'metroSign');
  // (1) the bus shelter with a bench
  pl.part('shelter', -1.0, 0, -0.9, (pb) => {
    for (const z of [-0.55, 0.55]) pb.box('post', 0.5, 0.78, z, 0.05, 1.56, 0.05);
    pb.box('roof5', 0, 1.58, 0, 1.1, 0.06, 1.3);
    pb.box('glass', -0.5, 0.82, 0, 0.03, 1.4, 1.2);
    pb.box('frame', -0.5, 1.52, 0, 0.05, 0.05, 1.2);
    pb.box('wood', -0.2, 0.44, 0, 0.3, 0.05, 0.96);
    for (const z of [-0.4, 0.4]) pb.box('post', -0.2, 0.22, z, 0.04, 0.44, 0.04);
    pb.box('navy', -0.47, 1.0, 0, 0.02, 0.36, 0.5);
  });
  pl.feature('shelter', 'shelterBench');
  // (2) a yellow taxi at the kerb with its "TAXI" roof light
  pl.part('taxi', 0.8, 0, 1.42, (pb) => {
    pb.box('gold', 0, 0.32, 0, 0.52, 0.28, 1.14);
    pb.box('gold', 0, 0.58, -0.05, 0.5, 0.26, 0.62);
    pb.box('glass', 0, 0.6, 0.28, 0.44, 0.2, 0.03);
    pb.box('glass', 0, 0.6, -0.38, 0.44, 0.2, 0.03);
    for (const s of [-1, 1]) pb.box('glass', s * 0.25, 0.6, -0.05, 0.02, 0.18, 0.5);
    pb.box('post', 0, 0.2, 0.58, 0.46, 0.08, 0.04);
    for (const s of [-1, 1]) pb.sphere('lamp', s * 0.18, 0.34, 0.57, 0.04, 0.04, 0.02, 6);
    wheels(pb, 0, 0, 0.36, 0.26, 0.1, 'z');
    pb.box('frame', 0, 0.78, -0.05, 0.3, 0.1, 0.1);
  });
  pl.sign('TAXI', 0.8, 0.78, 1.42 - 0.05 + 0.06, 0.28, 0.08, 'post', null, 0, true);
  pl.feature('taxi', 'taxiRoofLight');
  // (4) the signpost with three arrow boards
  pl.part('signpost', -1.15, 0, 1.35, (pb) => {
    pb.cyl('post', 0, 0, 0, 0.035, 1.95, 8);
    const boards: [number, PaletteKey, number][] = [
      [1.2, 'cyan', 1],
      [1.45, 'gold', -1],
      [1.7, 'awning', 1],
    ];
    for (const [y, c, dir] of boards) {
      pb.box(c, dir * 0.2, y, 0, 0.42, 0.14, 0.04);
      pb.cone(c, dir * 0.46, y - 0.07, 0, 0.07, 0.12, 4, dir > 0 ? -Math.PI / 2 : Math.PI / 2);
    }
  });
  pl.feature('signpost3');
  return pl.art(2.2);
}

function hospital(pl: Place, w: number, d: number, rng: () => number): ItemArt {
  const { b } = pl;
  const fz = d / 2;
  const bodyD = 2.2;
  const bz = -fz + bodyD / 2;
  const front = bz + bodyD / 2;
  const h = 3.5;
  b.box('stone', 0, 0.09, bz, w + 0.08, 0.18, bodyD + 0.08);
  b.box('wall5', 0, 0.18 + (h - 0.18) / 2, bz, w, h - 0.18, bodyD);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      b.box('frame', (sx * w) / 2, h / 2, bz + (sz * bodyD) / 2, 0.08, h, 0.08);
  b.box('roof5', 0, h + 0.07, bz, w + 0.2, 0.14, bodyD + 0.2);
  b.box('frame', 0, h + 0.26, bz, w + 0.2, 0.24, 0.08);
  pl.feature('whiteBuilding3');
  for (let f = 1; f < 3; f++) {
    const fy = 0.3 + f * 1.1 + 0.5;
    for (const u of [-0.85, 0, 0.85]) windowAt(b, 'front', u, fy, front, rng, null, false);
    for (const face of ['left', 'right'] as const)
      windowAt(b, face, bz, fy, w / 2, rng, null, false);
  }
  // (2) the red cross and 医院 on the facade
  b.box('brand', 0, 2.62, front + 0.05, 0.2, 0.72, 0.06);
  b.box('brand', 0, 2.62, front + 0.05, 0.72, 0.2, 0.06);
  // the 医院 board stands on the roof's front edge, above the parapet (never hidden by the eaves)
  for (const s of [-1, 1]) b.box('post', s * 0.55, h + 0.42, front - 0.1, 0.04, 0.5, 0.04);
  pl.sign('医院', 0, h + 0.62, front - 0.06, 1.2, 0.4, 'brand', 'frame');
  pl.feature('redCross', 'sign');
  // (3) the entrance with a canopy and a ramp
  b.box('frame', 0.2, 0.56, front + 0.015, 0.82, 1.08, 0.05);
  b.box('glass', 0.2, 0.56, front + 0.04, 0.72, 0.98, 0.03);
  b.box('frame', 0.2, 0.56, front + 0.06, 0.03, 0.98, 0.02);
  pl.part('canopy', 0.2, 0, front, (pb) => {
    pb.box('wall5', 0, 1.3, 0.42, 1.3, 0.08, 0.86);
    pb.box('brand', 0, 1.3, 0.86, 1.3, 0.1, 0.03);
    for (const s of [-1, 1]) pb.box('frame', s * 0.6, 0.64, 0.8, 0.05, 1.28, 0.05);
  });
  tilted(b, 'stone', 0.75, 0.09, front + 0.5, 0.5, 0.05, 1.0, -0.14);
  b.box('post', 1.02, 0.14, front + 0.5, 0.025, 0.2, 1.0);
  pl.feature('canopy', 'ramp');
  // (4) an ambulance parked before the entrance
  pl.part('ambulance', -0.78, 0, front + 0.85, (pb) => {
    pb.box('wall5', 0, 0.42, 0.08, 0.6, 0.56, 0.92);
    pb.box('wall5', 0, 0.36, -0.55, 0.56, 0.4, 0.3);
    pb.box('glass', 0, 0.44, -0.71, 0.46, 0.2, 0.02);
    pb.box('brand', 0, 0.3, 0.08, 0.62, 0.08, 0.94);
    pb.box('brand', 0.31, 0.56, 0.1, 0.02, 0.26, 0.08);
    pb.box('brand', 0.31, 0.56, 0.1, 0.02, 0.08, 0.26);
    pb.box('cyan', 0, 0.74, -0.2, 0.44, 0.06, 0.1);
    wheels(pb, 0, -0.02, 0.4, 0.3, 0.1, 'z');
  });
  pl.feature('ambulance');
  // (5) the pharmacy at the ground floor: a green cross and 药店
  b.box('frame', -0.85, 0.64, front + 0.015, 0.9, 0.9, 0.05);
  b.box('glass', -0.85, 0.64, front + 0.04, 0.8, 0.8, 0.03);
  b.box('leaf', -0.85, 1.32, front + 0.06, 0.12, 0.4, 0.05);
  b.box('leaf', -0.85, 1.32, front + 0.06, 0.4, 0.12, 0.05);
  pl.sign('药店', -0.85, 1.62, front + 0.09, 0.7, 0.24, 'white', 'leaf');
  pl.feature('pharmacy', 'greenCross');
  return pl.art(h + 0.6);
}

function bankPost(pl: Place, w: number, d: number, rng: () => number): ItemArt {
  const { b } = pl;
  const fz = d / 2;
  const bodyD = 2.6;
  const bz = -fz + bodyD / 2;
  const front = bz + bodyD / 2;
  // the bank: a stone facade with four columns, steps and a pediment
  const bw = 3.4;
  const bx = -w / 2 + bw / 2;
  const bh = 2.6;
  b.box('stone', bx, 0.09, bz, bw + 0.08, 0.18, bodyD + 0.08);
  b.box('stone', bx, 0.18 + (bh - 0.18) / 2, bz, bw, bh - 0.18, bodyD);
  b.box('roof5', bx, bh + 0.06, bz, bw + 0.16, 0.12, bodyD + 0.16);
  for (let i = 0; i < 3; i++)
    b.box('kerb', bx, 0.06 + i * 0.1, front + 0.5 - i * 0.14, 2.6 - i * 0.1, 0.1, 0.9 - i * 0.28);
  for (const u of [-1.15, -0.4, 0.4, 1.15])
    b.cyl('frame', bx + u, 0.3, front + 0.38, 0.13, 2.1, 12);
  b.box('frame', bx, 2.5, front + 0.38, 3.0, 0.26, 0.5);
  b.tri(
    'frame',
    new Vector3(bx - 1.6, 2.63, front + 0.64),
    new Vector3(bx + 1.6, 2.63, front + 0.64),
    new Vector3(bx, 3.3, front + 0.64),
  );
  b.box('door', bx, 0.72, front + 0.03, 0.8, 1.08, 0.05);
  windowAt(b, 'front', bx - 1.1, 1.5, front, rng, null, false);
  windowAt(b, 'front', bx + 1.1, 1.5, front, rng, null, false);
  pl.sign('银行', bx, 2.1, front + 0.08, 1.3, 0.4, 'gold', 'navy');
  pl.feature('columns4', 'steps', 'pediment', 'bankSign');
  // (3) the ATM in the outer wall beside the entrance
  pl.part('atm', bx + 1.52, 0, front + 0.1, (pb) => {
    pb.box('navy', 0, 0.78, 0, 0.5, 1.3, 0.2);
    pb.box('cyan', 0, 0.98, 0.1, 0.3, 0.22, 0.02);
    pb.box('frame', 0, 0.7, 0.1, 0.32, 0.08, 0.02);
    pb.box('post', 0, 0.5, 0.1, 0.26, 0.03, 0.02);
  });
  pl.feature('atm');
  // (4) the post office beside it, green trim and 邮局
  const pw = w - bw - 0.1;
  const px = w / 2 - pw / 2;
  b.push(px, 0, bz);
  house(
    b,
    {
      w: pw,
      d: bodyD,
      h: 1.95,
      wall: 'wall1',
      roof: 'roof3',
      ridge: 'z',
      door: true,
      shop: false,
      chimney: false,
      balcony: false,
      shutters: null,
    },
    rng,
  );
  b.pop();
  b.box('leaf', px, 1.74, front + 0.04, pw - 0.2, 0.12, 0.06);
  pl.sign('邮局', px, 1.56, front + 0.08, 0.9, 0.3, 'white', 'leaf');
  pl.feature('postOffice', 'postSign');
  // (5) a green mailbox on the sidewalk
  pl.part('mailbox', px + 0.62, 0, front + 0.78, (pb) => {
    pb.cyl('leaf', 0, 0, 0, 0.17, 0.76, 14);
    pb.sphere('leaf', 0, 0.76, 0, 0.17, 0.12, 0.17, 10);
    pb.box('post', 0, 0.62, 0.15, 0.16, 0.03, 0.04);
    pb.box('frame', 0, 0.4, 0.17, 0.18, 0.12, 0.01);
  });
  pl.feature('mailbox');
  return pl.art(3.5);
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
 * 024 #17 "Chùa" (spec 024 §7 "Diện mạo chùa trên bản đồ"): a raised compound with stone steps up to a three-bay gate with
 * swept eaves and the plaque 安乐寺 (on both faces — the camera sees the inner one), red walls with tiled caps, the main
 * hall with a double yellow roof and red columns, a seven-storey pagoda, a bronze censer with rising smoke, pines, stone
 * lanterns and two red lanterns at the gate. The gate faces the road (−z); the door point is in front of its middle bay.
 */
function temple(pl: Place, w: number, d: number): ItemArt {
  const { b } = pl;
  const gz = -d / 2 + 0.35;
  // (1) the raised base and the stone steps up to the gate
  b.box(tex('stone', 'paving'), 0, 0.12, 0, w, 0.24, d, 0, 0.5);
  b.box(tex('paving', 'paving'), 0, 0.245, 0, w - 0.6, 0.01, d - 0.6, 0, 0.5);
  for (let i = 0; i < 3; i++) b.box('stone', 0, 0.04 + i * 0.08, -d / 2 - 0.12 + i * 0.12, 2.4 - i * 0.2, 0.08, 0.22);
  for (const s of [-1, 1]) b.box('stone', s * 1.3, 0.2, -d / 2 - 0.02, 0.12, 0.4, 0.4);
  pl.feature('base', 'steps');
  // (3) red walls with tiled caps all round (gap for the gate)
  const wallH = 0.75;
  const wall = (x: number, z: number, ww: number, dd: number) => {
    b.box('brand', x, 0.24 + wallH / 2, z, ww, wallH, dd);
    b.box(tex('roof5', 'tiles'), x, 0.24 + wallH + 0.05, z, ww + 0.16, 0.1, dd + 0.16);
  };
  wall(-w / 2 + 0.12, 0, 0.18, d - 0.1);
  wall(w / 2 - 0.12, 0, 0.18, d - 0.1);
  wall(0, d / 2 - 0.12, w - 0.1, 0.18);
  for (const s of [-1, 1]) wall(s * (w / 4 + 0.85), gz, w / 2 - 1.7, 0.18);
  pl.feature('walls');
  // (2) the gate (山门): three bays, red columns, a swept roof, the plaque over the middle bay
  for (const x of [-1.4, -0.48, 0.48, 1.4]) b.cyl('brand', x, 0.24, gz, 0.09, 1.25, 10);
  b.box('brand', 0, 1.52, gz, 3.1, 0.2, 0.5);
  b.box('gold', 0, 1.64, gz, 3.2, 0.05, 0.55);
  const eave = (x: number, y: number, z: number, ww: number, dd: number, h: number, key: string) => {
    for (const s of [-1, 1])
      b.add(
        key,
        unitBox(),
        new Matrix4().compose(
          new Vector3(x, y + h / 2, z + (s * dd) / 4),
          q(X, s * Math.atan2(h, dd / 2)),
          new Vector3(ww, 0.08, Math.hypot(h, dd / 2) + 0.04),
        ),
      );
    b.box('roof2', x, y + h + 0.03, z, ww * 0.8, 0.1, 0.12);
    // the swept-up corners (飞檐)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        b.add(
          key,
          unitBox(),
          new Matrix4().compose(
            new Vector3(x + sx * (ww / 2 + 0.04), y + 0.1, z + sz * (dd / 2 + 0.03)),
            q(Z, -sx * 0.6),
            new Vector3(0.36, 0.07, 0.18),
          ),
        );
  };
  eave(0, 1.66, gz, 3.8, 1.0, 0.45, tex('gold', 'tiles'));
  pl.sign('安乐寺', 0, 1.52, gz - 0.26, 1.1, 0.3, 'gold', 'navy', Math.PI);
  pl.sign('安乐寺', 0, 1.52, gz + 0.26, 1.1, 0.3, 'gold', 'navy');
  pl.feature('gate', 'flyingEaves', 'plaque');
  // (7) two red lanterns at the gate, swaying
  for (const s of [-1, 1])
    pl.part(
      `lantern${s}`,
      s * 0.95,
      1.4,
      gz - 0.28,
      (pb) => {
        pb.box('post', 0, -0.1, 0, 0.02, 0.2, 0.02);
        pb.sphere('awning', 0, -0.32, 0, 0.14, 0.17, 0.14, 12);
        pb.box('gold', 0, -0.52, 0, 0.04, 0.1, 0.04);
      },
      { kind: 'swing', phase: s },
    );
  pl.feature('lanterns');
  // (4) the main hall at the far end: platform, red columns, double yellow roof — the tallest but the pagoda
  const hz = d / 2 - 1.75;
  const hw = 5.0;
  b.box('stone', 0, 0.36, hz, hw + 0.4, 0.24, 2.4);
  b.box('brand', 0, 0.48 + 0.6, hz + 0.15, hw - 0.6, 1.2, 1.7);
  for (let i = 0; i < 6; i++) b.cyl('brand', -hw / 2 + 0.4 + i * ((hw - 0.8) / 5), 0.48, hz - 0.85, 0.08, 1.2, 10);
  for (let i = 0; i < 4; i++) b.box('door', -1.2 + i * 0.8, 0.48 + 0.5, hz - 0.69, 0.5, 0.95, 0.02);
  eave(0, 1.68, hz, hw + 1.2, 2.9, 0.55, tex('gold', 'tiles'));
  b.box('brand', 0, 2.3, hz, hw - 1.8, 0.45, 1.6);
  eave(0, 2.72, hz, hw - 0.6, 2.1, 0.62, tex('gold', 'tiles'));
  b.sphere('flower3', 0, 3.42, hz, 0.1);
  pl.sign('大雄宝殿', 0, 1.42, hz - 0.95, 1.2, 0.26, 'gold', 'navy', Math.PI);
  pl.feature('hall', 'doubleEaves', 'yellowTiles', 'redColumns');
  // (5) a seven-storey pagoda beside the hall
  const px = w / 2 - 1.3;
  const pz = d / 2 - 1.3;
  for (let i = 0; i < 7; i++) {
    const r = 0.62 - i * 0.06;
    const y = 0.24 + i * 0.55;
    b.cyl('brick', px, y, pz, r * 0.78, 0.42, 8);
    b.cyl(tex('roof5', 'tiles'), px, y + 0.42, pz, r + 0.12, 0.08, 8);
  }
  b.cone('gold', px, 0.24 + 7 * 0.55, pz, 0.12, 0.5, 8);
  pl.feature('pagoda7');
  // (6) the bronze censer in the court with rising smoke, pines and stone lanterns
  const cz = gz + 1.35;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    b.cyl('trim', Math.cos(a) * 0.18, 0.24, cz + Math.sin(a) * 0.18, 0.035, 0.18, 6);
  }
  b.sphere('trim', 0, 0.55, cz, 0.3, 0.2, 0.3, 14);
  b.cyl('gold', 0, 0.68, cz, 0.27, 0.04, 14);
  pl.part(
    'smoke',
    0,
    0.75,
    cz,
    (pb) => {
      for (let i = 0; i < 5; i++)
        pb.sphere('wall5', Math.sin(i * 1.7) * 0.08, 0.15 + i * 0.22, Math.cos(i * 1.3) * 0.06, 0.07 + i * 0.03);
    },
    { kind: 'spin', phase: 0 },
  );
  pl.feature('censer', 'smoke');
  const pine = (x: number, z: number) => {
    b.cyl('trunk', x, 0.24, z, 0.07, 0.4, 6);
    for (let i = 0; i < 3; i++) b.cone('pine', x, 0.55 + i * 0.34, z, 0.42 - i * 0.1, 0.55, 8);
  };
  for (const [x, z] of [
    [-w / 2 + 0.8, gz + 0.8],
    [w / 2 - 0.8, gz + 0.8],
    [-w / 2 + 0.8, d / 2 - 0.8],
    [-hw / 2 - 0.9, hz - 1.2],
  ] as const)
    pine(x, z);
  for (const s of [-1, 1]) {
    const lx = s * 0.9;
    const lz = cz + 0.8;
    b.box('stone', lx, 0.3, lz, 0.18, 0.12, 0.18);
    b.cyl('stone', lx, 0.36, lz, 0.04, 0.3, 6);
    b.box('lamp', lx, 0.72, lz, 0.14, 0.14, 0.14);
    b.cone('stone', lx, 0.79, lz, 0.16, 0.14, 4, Math.PI / 4);
  }
  pl.feature('pines4', 'stoneLanterns2');
  return pl.art(4.4);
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
    case 'conv1':
      return restaurant(pl, w, d, rng);
    case 'conv2':
      return hotel(pl, w, d, rng);
    case 'conv3':
      return supermarket(pl, w, d);
    case 'conv4':
      return milkTea(pl, w, d, rng);
    case 'conv5':
      return transport(pl, w, d);
    case 'conv6':
      return hospital(pl, w, d, rng);
    case 'conv7':
      return bankPost(pl, w, d, rng);
    case 'airport':
      return airport(pl, w, d);
    case 'station':
      return station(pl, w, d, rng);
    case 'temple':
      return temple(pl, w, d);
    default:
      return null;
  }
}

/** Style keys of a place for AC-22.3 (footprint, storeys, roof, walls, windows, balconies) — QA compares pairs. */
export const PLACE_STYLES: Partial<Record<ItemId, string[]>> = {
  conv1: [
    'footprint:terrace',
    'storeys:2',
    'roof:gableRed',
    'wall:cream',
    'awning:red',
    'windows:shop',
  ],
  conv2: [
    'footprint:tower',
    'storeys:4',
    'roof:flatParapet',
    'wall:teal',
    'balconies:4',
    'windows:rows',
  ],
  conv3: [
    'footprint:wide',
    'storeys:1',
    'roof:flatFascia',
    'wall:white',
    'windows:glassFront',
    'stalls:2',
  ],
  conv4: [
    'footprint:tiny',
    'storeys:1',
    'roof:gableBlueCup',
    'wall:pink',
    'windows:order',
    'awning:striped',
  ],
  conv5: ['footprint:open', 'storeys:0', 'roof:shelter', 'wall:none', 'windows:none', 'taxi:yes'],
  conv6: [
    'footprint:block',
    'storeys:3',
    'roof:flatCross',
    'wall:white',
    'windows:grid',
    'ramp:yes',
  ],
  conv7: [
    'footprint:double',
    'storeys:2',
    'roof:flatPediment',
    'wall:stone',
    'columns:4',
    'windows:tall',
  ],
  airport: [
    'footprint:long',
    'storeys:1',
    'roof:overhang',
    'wall:glass',
    'windows:panes',
    'tower:yes',
  ],
  temple: ['footprint:compound', 'storeys:2', 'roof:doubleYellow', 'wall:red', 'gate:3bays', 'pagoda:7'],
  station: [
    'footprint:long',
    'storeys:2',
    'roof:clockTower',
    'wall:brick',
    'windows:rows',
    'platform:yes',
  ],
};
