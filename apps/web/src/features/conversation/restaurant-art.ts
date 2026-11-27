/**
 * 022 V26-55 S31 — the procedural dining room (spec §7 "Phòng ăn"): front door, cashier counter by the door, six tables
 * with chairs, the kitchen counter along the back wall with its open kitchen, red lanterns and a Hanzi menu board; the
 * dishes of your table; the props that make the staff recognisable (§7 "Nhân vật trong nhà hàng"). Same plan as
 * `@sat/shared` `room.ts` (the walkable floor), drawn with the 019 `Builder`. No model files (NFR-11).
 */
import {
  CASHIER_COUNTER,
  CHAIR_DX,
  CHAIR_HALF,
  type Dish,
  type DrawableFigure,
  KITCHEN_COUNTER,
  ROOM,
  ROOM_DOOR,
  ROOM_TABLES,
  type RoomCharacter,
  TABLE_HALF,
  seeded,
} from '@sat/shared';
import {
  CanvasTexture,
  Group,
  type Material,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from 'three';
import { Builder, bench, lamp, planter, tree } from '../village/city-art';

export const WALL_H = 2.6;
export const TABLE_TOP = 0.5;
export const SEAT_TOP = 0.3;
const yours = (ROOM_TABLES.find((t) => t.yours) ?? ROOM_TABLES[0]) as (typeof ROOM_TABLES)[number];

/** The fixed figures of the room's characters (§7: the companion differs from 011's default figure). */
export const NPC_FIGURES: Readonly<Record<Exclude<RoomCharacter, 'you'>, DrawableFigure>> = {
  friend: figure('female', 'golden', 'long', 'brown', 'hoodie', 'pants', 'sneakers'),
  waiter: figure('male', 'light', 'side', 'black', 'shirt', 'pants', 'leather', 'tie'),
  chef: figure('male', 'tan', 'spiky', 'black', 'shirt', 'pants', 'leather'),
  cashier: figure('female', 'light', 'bun', 'black', 'vest', 'skirt', 'leather'),
  guest1: figure('male', 'light', 'spiky', 'brown', 'jacket', 'pants', 'sneakers'),
  guest2: figure('female', 'rosy', 'twin', 'black', 'sweater', 'skirt', 'sneakers'),
  guest3: figure('male', 'tan', 'side', 'black', 'tee', 'shorts', 'sandals', 'glasses'),
  guest4: figure('female', 'light', 'bob', 'brown', 'shirt', 'flare', 'boots'),
};

function figure(
  base: 'male' | 'female',
  skin: DrawableFigure['skin'],
  hair: DrawableFigure['hair'],
  hairColor: DrawableFigure['hairColor'],
  top: DrawableFigure['top'],
  bottom: DrawableFigure['bottom'],
  shoes: DrawableFigure['shoes'],
  accessory: DrawableFigure['accessory'] = 'none',
): DrawableFigure {
  return {
    base,
    skin,
    hair,
    hairColor,
    hat: 'none',
    top,
    bottom,
    outfit: 'none',
    topColor: 'white',
    bottomColor: 'black',
    outfitColor: 'red',
    accessory,
    shoes,
  };
}

/** The dining room, all static parts (one geometry per material key). */
export function buildRoom(b: Builder): void {
  const { x0, x1, z0, z1 } = ROOM;
  const w = x1 - x0;
  const d = z1 - z0;
  // floor: warm tiles in the dining room, grey tiles in the kitchen
  b.box('court@tiles', 0, -0.05, 0, w, 0.1, d, 0, 1);
  b.box(
    'stone@tiles',
    0,
    -0.04,
    (z0 + KITCHEN_COUNTER.z0) / 2,
    w - 0.02,
    0.1,
    KITCHEN_COUNTER.z0 - z0,
    0,
    1,
  );
  // back wall and side walls (full height), front wall low with the door gap (the camera looks over it)
  b.box('wall2', 0, WALL_H / 2, z0 - 0.1, w + 0.4, WALL_H, 0.2);
  for (const s of [-1, 1]) b.box('wall1', s * (x1 + 0.1), WALL_H / 2, 0, 0.2, WALL_H, d + 0.4);
  // wainscot along the side walls
  for (const s of [-1, 1]) b.box('wood', s * (x1 - 0.01), 0.35, 0, 0.04, 0.7, d);
  const doorL = ROOM_DOOR.x - ROOM_DOOR.half;
  const doorR = ROOM_DOOR.x + ROOM_DOOR.half;
  b.box('wall1', (x0 + doorL) / 2, 0.2, z1 + 0.1, doorL - x0 + 0.2, 0.4, 0.2);
  b.box('wall1', (doorR + x1) / 2, 0.2, z1 + 0.1, x1 - doorR + 0.2, 0.4, 0.2);
  for (const x of [doorL, doorR]) b.box('door', x, 0.45, z1 + 0.1, 0.16, 0.9, 0.26);
  b.box('trim', ROOM_DOOR.x, 0.005, z1 - 0.45, ROOM_DOOR.half * 1.6, 0.01, 0.7); // doormat

  // kitchen counter: wooden front, stone top
  const k = KITCHEN_COUNTER;
  const kw = k.x1 - k.x0;
  const kd = k.z1 - k.z0;
  b.box('wood', (k.x0 + k.x1) / 2, 0.42, (k.z0 + k.z1) / 2, kw, 0.84, kd);
  b.box('stone', (k.x0 + k.x1) / 2, 0.87, (k.z0 + k.z1) / 2, kw + 0.06, 0.06, kd + 0.08);
  // the open kitchen: stove with pots, a shelf with bowls, a fridge, a big plant
  b.box('post', -2.0, 0.42, -4.55, 1.8, 0.84, 0.7);
  b.box('stone', -2.0, 0.86, -4.55, 1.86, 0.04, 0.76);
  b.cyl('stone', -2.5, 0.88, -4.55, 0.24, 0.32, 16);
  b.cyl('stone', -1.6, 0.88, -4.55, 0.2, 0.26, 16);
  b.box('wood', 2.2, 1.5, -4.82, 2.4, 0.06, 0.32);
  b.box('wood', 2.2, 1.05, -4.82, 2.4, 0.06, 0.32);
  for (let i = 0; i < 6; i++) b.cyl('frame', 1.25 + i * 0.38, 1.53, -4.82, 0.12, 0.12, 12, 1.3);
  b.box('frame', 5.6, 0.95, -4.4, 1.1, 1.9, 0.8);
  b.box('glass', 5.6, 1.1, -3.99, 0.9, 1.2, 0.02);
  plant(b, -5.6, -4.3, 1.3);
  plant(b, -6.3, 4.2, 1.0);
  plant(b, 6.3, 4.4, 0.9);

  // cashier counter by the door, register and a QR plate
  const c = CASHIER_COUNTER;
  b.box('wood', (c.x0 + c.x1) / 2, 0.45, (c.z0 + c.z1) / 2, c.x1 - c.x0, 0.9, c.z1 - c.z0);
  b.box(
    'stone',
    (c.x0 + c.x1) / 2,
    0.92,
    (c.z0 + c.z1) / 2,
    c.x1 - c.x0 + 0.08,
    0.05,
    c.z1 - c.z0 + 0.08,
  );
  b.box('post', (c.x0 + c.x1) / 2 + 0.05, 1.06, (c.z0 + c.z1) / 2 + 0.4, 0.36, 0.22, 0.4);
  b.box('frame', c.x0 - 0.01, 1.1, (c.z0 + c.z1) / 2 - 0.4, 0.02, 0.26, 0.22);
  b.box('wood', 6.75, 1.3, 2.4, 0.3, 0.06, 2.0);

  // tables and chairs
  for (const t of ROOM_TABLES) {
    b.box('wood', t.x, TABLE_TOP, t.z, TABLE_HALF * 2, 0.06, TABLE_HALF * 2);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        b.box(
          'trim',
          t.x + sx * (TABLE_HALF - 0.08),
          TABLE_TOP / 2,
          t.z + sz * (TABLE_HALF - 0.08),
          0.07,
          TABLE_TOP,
          0.07,
        );
    for (const s of [-1, 1]) {
      const cx = t.x + s * CHAIR_DX;
      b.box('wood', cx, SEAT_TOP - 0.03, t.z, CHAIR_HALF * 2, 0.06, CHAIR_HALF * 2);
      b.box('wood', cx + s * (CHAIR_HALF - 0.03), SEAT_TOP + 0.24, t.z, 0.06, 0.5, CHAIR_HALF * 2);
      for (const sx of [-1, 1])
        for (const sz of [-1, 1])
          b.box(
            'trim',
            cx + sx * (CHAIR_HALF - 0.05),
            SEAT_TOP / 2,
            t.z + sz * (CHAIR_HALF - 0.05),
            0.05,
            SEAT_TOP,
            0.05,
          );
    }
    // the guests' meals stay on their tables
    if (t.guests > 0) {
      bowl(b, t.x - 0.22, t.z, 'wall3');
      if (t.guests > 1) bowl(b, t.x + 0.22, t.z, 'flower3');
      b.cyl('glass', t.x, TABLE_TOP + 0.03, t.z - 0.3, 0.05, 0.16, 10);
    }
  }

  // red lanterns along the back wall and over the front corners
  for (const x of [-6, -3.2, 3.2, 6]) lantern(b, x, 2.05, z0 + 0.25);
  for (const [x, z] of [
    [-6.6, 1.5],
    [6.6, -0.8],
  ] as const)
    lantern(b, x, 2.0, z);
}

/**
 * What surrounds the restaurant (owner 2026-11-27): an ordinary pedestrian sidewalk on every side — paving with a few
 * trees, street lamps, signs and benches — and, on the right, the restaurant's outdoor tables with parasols. No road, no
 * neighbouring buildings. Decoration only — the walkable floor stays the room (`room.ts`).
 */
export function buildOutside(b: Builder): void {
  const rng = seeded(31);
  const { x0, x1, z1 } = ROOM;
  // the paving everywhere, a band of darker stones along the front, a line of kerb stones along each side
  b.box('paving@paving', 0, -0.09, 0, 90, 0.1, 70, 0, 1);
  b.box('kerb', 0, -0.035, z1 + 0.75, 90, 0.01, 0.9);
  for (const x of [x1 + 3.2, x1 + 9.5]) b.box('kerb', -x, -0.036, 0, 0.5, 0.01, 70);
  b.box('kerb', x1 + 7.4, -0.036, 0, 0.5, 0.01, 70);

  const treeAt = (x: number, z: number) => {
    b.box('post', x, -0.035, z, 1.1, 0.02, 1.1);
    b.box('trunk', x, -0.03, z, 0.9, 0.02, 0.9);
    tree(b, x, z, 1.25, rng, -0.04);
  };
  /** A blue pedestrian sign over a green street-name plate. */
  const sign = (x: number, z: number) => {
    b.cyl('post', x, -0.04, z, 0.04, 2.1, 8);
    b.box('primary', x, 1.85, z + 0.04, 0.5, 0.5, 0.03);
    b.box('frame', x, 1.85, z + 0.06, 0.06, 0.3, 0.01);
    b.box('frame', x, 1.92, z + 0.06, 0.16, 0.05, 0.01);
    b.box('pine', x, 1.42, z + 0.04, 0.7, 0.2, 0.03);
    b.box('frame', x, 1.42, z + 0.06, 0.56, 0.05, 0.01);
  };
  for (const sx of [-1, 1]) {
    const near = sx * (x1 + 1.3);
    // lamps along the sidewalk, bollards at the front corner, a bin, benches on the front sidewalk
    lamp(b, near, z1 + 0.9, -0.04);
    lamp(b, near, -2.4, -0.04);
    for (let k = 0; k < 3; k++)
      b.cyl('post', sx * (x1 + 0.45), -0.04, z1 + 0.6 - k * 0.7, 0.07, 0.5, 8);
    b.cyl('roof5', near, -0.04, -0.6, 0.18, 0.6, 10);
    b.cyl('post', near, 0.56, -0.6, 0.2, 0.04, 10);
    bench(b, sx * (x1 + 2.6), z1 + 1.3, Math.PI, -0.04);
    bench(b, sx * (x1 + 5.4), z1 + 1.3, Math.PI, -0.04);
  }
  // left: trees in tree pits, stone benches between them facing the restaurant, a sign
  treeAt(-(x1 + 3.2), -4.2);
  treeAt(-(x1 + 3.2), 3.2);
  bench(b, -(x1 + 3.3), -2.0, Math.PI / 2, -0.04);
  bench(b, -(x1 + 3.3), 0.5, Math.PI / 2, -0.04);
  sign(-(x1 + 2.2), 1.9);
  lamp(b, -(x1 + 6.4), -1.0, -0.04);
  // right: the restaurant's outdoor tables beside it, a sign, trees further out
  terrace(b, x1 + 1.9);
  sign(x1 + 1.3, 2.2);
  treeAt(x1 + 7.6, -4.2);
  treeAt(x1 + 7.6, 0.2);
  treeAt(x1 + 7.6, 4.0);
  // planters beside the door
  planter(b, x0 + 2.5, z1 + 0.8, rng, -0.04);
  planter(b, ROOM_DOOR.x + 1.4, z1 + 0.8, rng, -0.04);
  // the menu stand beside the door and the doormat path
  b.push(ROOM_DOOR.x - 1.4, -0.04, z1 + 0.65, 0.2);
  b.box('timber', 0, 0.45, 0, 0.62, 0.9, 0.08);
  b.box('post', 0, 0.5, 0.045, 0.52, 0.66, 0.01);
  b.pop();
  b.box('trim', ROOM_DOOR.x, -0.035, z1 + 0.7, ROOM_DOOR.half * 1.6, 0.01, 0.9);
}

/** The restaurant's outdoor tables on the right sidewalk: round tables, chairs and parasols, a low rope fence. */
function terrace(b: Builder, xs: number): void {
  const tops = ['awning', 'awning2', 'awning', 'awning2'];
  let n = 0;
  const cols = [xs + 1.0, xs + 3.3];
  const rows = [-2.2, 0.6, 3.2] as const;
  for (const tz of rows)
    for (const tx of cols) {
      b.cyl('post', tx, -0.03, tz, 0.05, 0.72, 8);
      b.cyl('frame', tx, 0.68, tz, 0.42, 0.05, 16);
      for (const a of [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4]) {
        const cx = tx + Math.sin(a) * 0.66;
        const cz = tz + Math.cos(a) * 0.66;
        b.box('wood', cx, 0.4, cz, 0.34, 0.05, 0.34, a);
        b.box('wood', cx + Math.sin(a) * 0.16, 0.6, cz + Math.cos(a) * 0.16, 0.34, 0.4, 0.04, a);
      }
      b.cyl('post', tx, 0.7, tz, 0.025, 1.4, 6);
      b.cone(tops[n++ % tops.length] as string, tx, 1.85, tz, 0.85, 0.36, 8, Math.PI / 8);
    }
  // a low fence round the tables: posts and a rope
  const fx0 = xs + 0.1;
  const fx1 = xs + 4.3;
  const fz0 = rows[0] - 1.2;
  const fz1 = rows[2] + 1.2;
  for (const [x, z] of [
    [fx0, fz0],
    [fx1, fz0],
    [fx0, fz1],
    [fx1, fz1],
    [fx1, (fz0 + fz1) / 2],
  ] as const)
    b.cyl('timber', x, -0.04, z, 0.05, 0.65, 8);
  b.box('brand', (fx0 + fx1) / 2, 0.52, fz0, fx1 - fx0, 0.03, 0.03);
  b.box('brand', (fx0 + fx1) / 2, 0.52, fz1, fx1 - fx0, 0.03, 0.03);
  b.box('brand', fx1, 0.52, (fz0 + fz1) / 2, 0.03, 0.03, fz1 - fz0);
}

function plant(b: Builder, x: number, z: number, s: number): void {
  b.cyl('brick', x, 0, z, 0.28 * s, 0.42 * s, 14, 1.15);
  b.sphere('leaf', x, 0.72 * s, z, 0.42 * s);
  b.sphere('leaf2', x + 0.16 * s, 0.98 * s, z + 0.08, 0.3 * s);
}

function lantern(b: Builder, x: number, y: number, z: number): void {
  b.cyl('post', x, y + 0.32, z, 0.01, 0.4, 6);
  b.cyl('gold', x, y + 0.24, z, 0.1, 0.06, 12);
  b.sphere('brand', x, y, z, 0.24);
  b.cyl('gold', x, y - 0.3, z, 0.1, 0.06, 12);
  b.cyl('gold', x, y - 0.42, z, 0.02, 0.12, 6);
}

function bowl(b: Builder, x: number, z: number, food: string): void {
  b.cyl('frame', x, TABLE_TOP + 0.03, z, 0.15, 0.09, 16, 1.35);
  b.cyl(food, x, TABLE_TOP + 0.1, z, 0.17, 0.02, 16);
}

/** The menu board and the "餐厅" banner of the back wall: Hanzi drawn into canvases (decoration). */
export function wallSigns(font: string): { meshes: Mesh[]; dispose: () => void } {
  const out: Mesh[] = [];
  const textures: CanvasTexture[] = [];
  const materials: Material[] = [];
  const sign = (
    w: number,
    h: number,
    paint: (g: CanvasRenderingContext2D, cw: number, ch: number) => void,
  ): Mesh | null => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = Math.round((512 * h) / w);
    const g = canvas.getContext('2d');
    if (!g) return null;
    paint(g, canvas.width, canvas.height);
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    const m = new MeshBasicMaterial({ map: t });
    textures.push(t);
    materials.push(m);
    return new Mesh(new PlaneGeometry(w, h), m);
  };
  const menu = sign(2.4, 1.2, (g, cw, ch) => {
    g.fillStyle = '#2b2a26';
    g.fillRect(0, 0, cw, ch);
    g.strokeStyle = '#e9b949';
    g.lineWidth = 10;
    g.strokeRect(8, 8, cw - 16, ch - 16);
    g.fillStyle = '#f6efe4';
    g.textAlign = 'center';
    g.font = `bold 64px ${font}`;
    g.fillText('菜单', cw / 2, 82);
    g.font = `36px ${font}`;
    g.fillText('牛肉面 · 饺子', cw / 2, 150);
    g.fillText('西红柿鸡蛋面 · 米饭', cw / 2, 200);
    g.fillText('茶 · 果汁', cw / 2, 248);
  });
  if (menu) {
    menu.position.set(-4.6, 1.75, ROOM.z0 + 0.02);
    out.push(menu);
  }
  const banner = sign(1.6, 0.6, (g, cw, ch) => {
    g.fillStyle = '#c0362c';
    g.fillRect(0, 0, cw, ch);
    g.strokeStyle = '#e9b949';
    g.lineWidth = 8;
    g.strokeRect(6, 6, cw - 12, ch - 12);
    g.fillStyle = '#ffe7a3';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `bold 120px ${font}`;
    g.fillText('餐厅', cw / 2, ch / 2 + 6);
  });
  if (banner) {
    banner.position.set(0, 2.15, ROOM.z0 + 0.02);
    out.push(banner);
  }
  return {
    meshes: out,
    dispose: () => {
      for (const t of textures) t.dispose();
      for (const m of materials) m.dispose();
      for (const m of out) m.geometry.dispose();
    },
  };
}

/** One group per dish of your table, placed on its top; the scene shows the ones in `RoomState.dishes`. */
export function dishGroups(material: (key: string) => Material): Record<Dish, Group> {
  const at = (dx: number, dz: number) => ({ x: yours.x + dx, z: yours.z + dz });
  const make = (draw: (b: Builder) => void): Group => {
    const b = new Builder();
    draw(b);
    const g = new Group();
    for (const m of b.meshes(material)) g.add(m);
    return g;
  };
  const you = at(-0.24, 0);
  const mid = at(0.02, 0.2);
  return {
    beefNoodles: make((b) => {
      bowl(b, you.x, you.z, 'wall3');
      for (let i = 0; i < 3; i++)
        b.box('trunk', you.x - 0.06 + i * 0.06, TABLE_TOP + 0.12, you.z + 0.03, 0.05, 0.015, 0.08);
    }),
    tomatoNoodles: make((b) => {
      bowl(b, you.x, you.z, 'wall3');
      b.sphere('flower3', you.x - 0.04, TABLE_TOP + 0.12, you.z, 0.05);
      b.sphere('flower2', you.x + 0.05, TABLE_TOP + 0.12, you.z + 0.03, 0.045);
    }),
    dumplings: make((b) => {
      b.cyl('frame', mid.x, TABLE_TOP + 0.03, mid.z, 0.2, 0.02, 20);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        b.sphere(
          'wall1',
          mid.x + Math.cos(a) * 0.1,
          TABLE_TOP + 0.08,
          mid.z + Math.sin(a) * 0.1,
          0.05,
        );
      }
    }),
    juice: make((b) => {
      const p = at(0.28, -0.12);
      b.cyl('glass', p.x, TABLE_TOP + 0.03, p.z, 0.06, 0.18, 12);
      b.cyl('flower3', p.x, TABLE_TOP + 0.04, p.z, 0.052, 0.14, 12);
    }),
    rice: make((b) => {
      const p = at(-0.02, -0.22);
      b.cyl('frame', p.x, TABLE_TOP + 0.03, p.z, 0.11, 0.08, 14, 1.3);
      b.sphere('frame', p.x, TABLE_TOP + 0.11, p.z, 0.1);
    }),
    chopsticks: make((b) => {
      const p = at(-0.4, 0.22);
      for (const dz of [-0.02, 0.02])
        b.box('wood', p.x, TABLE_TOP + 0.04, p.z + dz, 0.02, 0.015, 0.3, 0.15);
    }),
    emptyBowls: make((b) => {
      for (const p of [you, at(0.22, 0.05)]) {
        b.cyl('frame', p.x, TABLE_TOP + 0.03, p.z, 0.15, 0.09, 16, 1.35);
        b.cyl('stone', p.x, TABLE_TOP + 0.1, p.z, 0.13, 0.01, 16);
      }
    }),
  };
}

/**
 * Props of a staff member in figure units (before `FIGURE_SCALE`): the waiter's red apron and order pad, the chef's tall
 * white hat and apron, the cashier's badge (§7 "Hình dáng").
 */
export function propsFor(
  who: RoomCharacter,
  material: (key: string) => Material,
): { group: Group; box?: Group; pan?: Group } {
  const b = new Builder();
  const group = new Group();
  let box: Group | undefined;
  let pan: Group | undefined;
  if (who === 'waiter' || who === 'chef') {
    b.box(who === 'waiter' ? 'brand' : 'frame', 0, 0.6, 0.27, 0.62, 0.66, 0.05);
    for (const s of [-1, 1])
      b.box(who === 'waiter' ? 'brand' : 'frame', s * 0.2, 0.98, 0.25, 0.05, 0.22, 0.04);
  }
  if (who === 'waiter') b.box('frame', 0.36, 0.6, 0.16, 0.16, 0.22, 0.05);
  if (who === 'chef') {
    b.cyl('frame', 0, 2.05, -0.02, 0.36, 0.42, 20);
    b.sphere('frame', 0, 2.52, -0.02, 0.44);
    b.sphere('frame', 0.18, 2.48, 0.1, 0.28);
    b.sphere('frame', -0.18, 2.48, 0.1, 0.28);
  }
  if (who === 'cashier') b.box('gold', 0.14, 0.92, 0.27, 0.12, 0.08, 0.03);
  for (const m of b.meshes(material)) group.add(m);
  if (who === 'waiter') {
    const bb = new Builder();
    bb.box('frame', 0, 0.78, 0.48, 0.46, 0.28, 0.34);
    bb.box('brand', 0, 0.93, 0.48, 0.48, 0.03, 0.12);
    box = new Group();
    for (const m of bb.meshes(material)) box.add(m);
    box.visible = false;
    group.add(box);
  }
  if (who === 'chef') {
    const pb = new Builder();
    pb.cyl('post', 0, 0.95, 0.75, 0.26, 0.06, 18);
    pb.box('post', 0, 0.98, 0.46, 0.05, 0.03, 0.4);
    pan = new Group();
    for (const m of pb.meshes(material)) pan.add(m);
    group.add(pan);
  }
  return { group, box, pan };
}
