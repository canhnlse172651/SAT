/**
 * 024 V26-67 — the temple's buildings, shared by the city map (S26, `village/city-places.ts`) and the courtyard of S32
 * (`temple-art.ts`), so the gate and the main hall look the same in both (AC-4.7; spec §7 "Diện mạo chùa trên bản đồ" #2 – #5,
 * "Sân chùa" #1 – #6):
 * - `paifang` — the three-bay gate 牌楼: 4 red pillars on gold bases, a high middle roof and two lower side roofs of dark
 *   grey tiles with gold edges and upturned gold eaves, gold dragons on the ridge, painted beams, a gold-framed plaque, on
 *   a stone platform with steps in front;
 * - `mainHall` — the hall on a two-tier grey podium with a red railing, a double stair with white balustrades, red columns,
 *   grey brick walls with round windows, a round red door with gold studs, and a double hip-and-gable roof 重檐歇山顶 of
 *   dark grey tiles with strongly upturned eaves, ornaments on the ridge's ends and red gables with gold relief;
 * - `bambooGrove`, `censer`, `stoneLantern`.
 * Everything is procedural (NFR-1: no model files). Local frame of every builder: centred on x = 0, front (the face the
 * visitor walks up to) towards +z, ground at y = 0.
 */
import {
  BufferGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  Matrix4,
  Quaternion,
  Vector3,
} from 'three';
import { type Builder, template, tex, unitBox, unitCyl, unitSphere } from '../village/city-art';

const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);
const tmpQ = new Quaternion();

/** Tile keys of the temple: dark grey tiles, gold eave edges, the ridge. */
export const TEMPLE_KEYS = {
  tiles: tex('roof5', 'tiles'),
  ridge: 'post',
  stone: tex('stone', 'paving'),
  brick: tex('stone', 'brick'),
} as const;

function boxAt(b: Builder, key: string, p: Vector3, rot: Quaternion, s: Vector3): void {
  b.add(key, unitBox(), new Matrix4().compose(p, rot, s));
}

/* ---------- the curved roof ---------- */

interface RoofOptions {
  /** Width (x) and depth (z) of the eave's rectangle, its rise from the eave to the ridge. */
  w: number;
  d: number;
  rise: number;
  /** 0 = a hip roof; > 0 = hip-and-gable (歇山): the side hips stop at this share of the rise, a gable rises above. */
  gable?: number;
  /** Cut the roof flat above this share (a skirt roof under an upper storey). */
  cap?: number;
  /** How far the four corners sweep up (飞檐), in the roof's units. */
  lift: number;
  /** Concave profile: height = rise · s^exp (flat at the eave, steep near the ridge). */
  exp?: number;
}

/** Share of the way from the eave (0) to the ridge (1) at (u, v), and the eave edge it belongs to. */
function roofShare(o: RoofOptions, u: number, v: number, right: boolean): number {
  const half = o.d / 2;
  const sz = Math.max(0, (half - Math.abs(v)) / half);
  const sx = Math.max(0, (o.w / 2 - Math.abs(u)) / half);
  let s = Math.min(sx, sz);
  if (o.gable) {
    // beyond the gable line the front / back slopes run to the end; inside it the side hip is cut at `gable`
    if (right) s = sz;
    else s = Math.min(s, o.gable);
  }
  return Math.min(s, o.cap ?? 1);
}

function roofHeight(o: RoofOptions, u: number, v: number, s: number): number {
  const a = Math.abs(u) / (o.w / 2);
  const c = Math.abs(v) / (o.d / 2);
  const corner = Math.min(1, a ** 6 + c ** 6);
  // `corner` is 1 along every eave (a or c is 1 there), so it only lifts the whole eave line; the 飞檐 tips sweep up on
  // top of it towards the four corners, where both a and c reach 1 (QA 024 TC-008 2026-12-08: the corners looked flat)
  const tip = (a * c) ** 5;
  return o.rise * s ** (o.exp ?? 1.45) + o.lift * (corner + tip) * (1 - Math.min(1, s * 2.2)) ** 2;
}

/**
 * The roof's surface as one geometry (flat-shaded facets, tiled on top and underneath) with its eave fascia: a height
 * field over the eave rectangle, concave, its corners swept up. Returns the geometry and the height of its gable line.
 */
function roofGeometry(o: RoofOptions): BufferGeometry {
  const half = o.d / 2;
  // columns: regular, plus a doubled column at each gable line (the vertical gable face between them)
  const ug = o.gable ? o.w / 2 - o.gable * half : null;
  const nx = 30;
  const nz = 14;
  const cols: { u: number; right: boolean }[] = [];
  for (let i = 0; i <= nx; i++) {
    const u = -o.w / 2 + (i / nx) * o.w;
    if (ug !== null && Math.abs(Math.abs(u) - ug) < o.w / nx / 2) continue;
    cols.push({ u, right: ug !== null && Math.abs(u) < ug });
  }
  if (ug !== null)
    for (const s of [-1, 1]) {
      cols.push({ u: s * ug, right: false }, { u: s * ug, right: true });
    }
  cols.sort((p, q) => p.u - q.u || (p.right === q.right ? 0 : p.u < 0 === p.right ? 1 : -1));
  const rows: number[] = [];
  for (let j = 0; j <= nz; j++) rows.push(-half + (j / nz) * o.d);
  const pt = (
    c: { u: number; right: boolean },
    v: number,
  ): [number, number, number, number, number] => {
    const s = roofShare(o, c.u, v, c.right);
    const y = roofHeight(o, c.u, v, s);
    // tile rows run along the nearest eave
    const sz = (half - Math.abs(v)) / half;
    const sx = (o.w / 2 - Math.abs(c.u)) / half;
    const along = sx < sz && !c.right ? v : c.u;
    return [c.u, y, v, along, s * half * 1.4];
  };
  const pos: number[] = [];
  const uv: number[] = [];
  const tri = (a: number[], b: number[], c: number[], dy = 0, flip = false) => {
    const list = flip ? [a, c, b] : [a, b, c];
    for (const p of list) {
      pos.push(p[0] ?? 0, (p[1] ?? 0) + dy, p[2] ?? 0);
      uv.push((p[3] ?? 0) * 0.9, (p[4] ?? 0) * 0.9);
    }
  };
  const thick = Math.max(0.03, o.rise * 0.035);
  for (let i = 0; i < cols.length - 1; i++) {
    const c0 = cols[i];
    const c1 = cols[i + 1];
    if (!c0 || !c1) continue;
    for (let j = 0; j < rows.length - 1; j++) {
      const v0 = rows[j] ?? 0;
      const v1 = rows[j + 1] ?? 0;
      const a = pt(c0, v0);
      const b = pt(c0, v1);
      const c = pt(c1, v0);
      const d = pt(c1, v1);
      // top (normal up), then the underside a little lower, facing down
      tri(a, b, c);
      tri(c, b, d);
      tri(a, b, c, -thick, true);
      tri(c, b, d, -thick, true);
    }
  }
  // the eave fascia all round (a band hanging from the edge)
  const ring: [number, number][] = [];
  const steps = 24;
  for (let i = 0; i < steps; i++) ring.push([-o.w / 2 + (i / steps) * o.w, half]);
  for (let i = 0; i < steps / 2; i++) ring.push([o.w / 2, half - (i / (steps / 2)) * o.d]);
  for (let i = 0; i < steps; i++) ring.push([o.w / 2 - (i / steps) * o.w, -half]);
  for (let i = 0; i < steps / 2; i++) ring.push([-o.w / 2, -half + (i / (steps / 2)) * o.d]);
  for (let i = 0; i < ring.length; i++) {
    const [u0, v0] = ring[i] ?? [0, 0];
    const [u1, v1] = ring[(i + 1) % ring.length] ?? [0, 0];
    const y0 = roofHeight(o, u0, v0, 0);
    const y1 = roofHeight(o, u1, v1, 0);
    const p0 = [u0, y0, v0, u0 + v0, 0];
    const p1 = [u1, y1, v1, u1 + v1, 0];
    const q0 = [u0, y0 - thick * 2.2, v0, u0 + v0, 0.2];
    const q1 = [u1, y1 - thick * 2.2, v1, u1 + v1, 0.2];
    // both faces (the band is seen from outside and, at the swept corners, from below)
    tri(p0, q0, p1);
    tri(p1, q0, q1);
    tri(p0, q0, p1, 0, true);
    tri(p1, q0, q1, 0, true);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

const roofCache = new Map<string, BufferGeometry>();
/** Disposes the cached roof geometries (with the scene). */
export function disposeTempleModel(): void {
  for (const g of roofCache.values()) g.dispose();
  roofCache.clear();
}

/**
 * Adds a curved roof whose eave sits at (x, y, z), `key` for the tiles; with `trim` a key for the eave edge band (the
 * gate's gold edges) — the fascia is part of the geometry, the trim a thin band just outside it. Returns the ridge's
 * height and the gable line's half width (for the gable faces and ridge ornaments).
 */
export function curvedRoof(
  b: Builder,
  key: string,
  x: number,
  y: number,
  z: number,
  o: RoofOptions,
  trim?: string,
): { top: number; ridgeHalf: number; gableY: number } {
  const id = JSON.stringify(o);
  let g = roofCache.get(id);
  if (!g) {
    g = roofGeometry(o);
    roofCache.set(id, g);
  }
  b.add(key, g, new Matrix4().makeTranslation(x, y, z));
  const half = o.d / 2;
  const top = y + roofHeight(o, 0, 0, Math.min(1, o.cap ?? 1));
  if (trim) {
    // gold edges: thin bars along the four eaves, following their sweep (short pieces)
    const n = 12;
    const edge = (u0: number, v0: number, u1: number, v1: number) => {
      for (let i = 0; i < n; i++) {
        const ua = u0 + ((u1 - u0) * i) / n;
        const va = v0 + ((v1 - v0) * i) / n;
        const ub = u0 + ((u1 - u0) * (i + 1)) / n;
        const vb = v0 + ((v1 - v0) * (i + 1)) / n;
        const ya = roofHeight(o, ua, va, 0);
        const yb = roofHeight(o, ub, vb, 0);
        const len = Math.hypot(ub - ua, yb - ya, vb - va);
        const dir = new Vector3(ub - ua, yb - ya, vb - va).normalize();
        const rot = new Quaternion().setFromUnitVectors(X, dir);
        boxAt(
          b,
          trim,
          new Vector3(x + (ua + ub) / 2, y + (ya + yb) / 2 + 0.01, z + (va + vb) / 2),
          rot,
          new Vector3(len + 0.02, Math.max(0.05, o.rise * 0.07), Math.max(0.05, o.rise * 0.07)),
        );
      }
    };
    edge(-o.w / 2, half, o.w / 2, half);
    edge(-o.w / 2, -half, o.w / 2, -half);
    edge(-o.w / 2, -half, -o.w / 2, half);
    edge(o.w / 2, -half, o.w / 2, half);
  }
  const ridgeHalf = o.gable ? o.w / 2 - o.gable * half : Math.max(0.1, (o.w - o.d) / 2);
  const gableY = y + roofHeight(o, ridgeHalf, 0, o.gable ?? 0);
  return { top, ridgeHalf, gableY };
}

/** The ridge along x at height `y` with an ornament at each end (鸱吻: a curled hook) and a pearl in the middle. */
export function ridge(
  b: Builder,
  x: number,
  y: number,
  z: number,
  half: number,
  size: number,
  ornament: string,
  pearl: string | null,
): number {
  b.box(TEMPLE_KEYS.ridge, x, y + size * 0.3, z, half * 2 + size, size * 0.6, size * 0.7);
  b.box('kerb', x, y + size * 0.62, z, half * 2 + size * 0.8, size * 0.08, size * 0.5);
  for (const s of [-1, 1]) {
    const ex = x + s * (half + size * 0.4);
    b.box(ornament, ex, y + size * 0.85, z, size * 0.55, size * 1.1, size * 0.5);
    boxAt(
      b,
      ornament,
      new Vector3(ex - s * size * 0.32, y + size * 1.45, z),
      tmpQ.setFromAxisAngle(Z, s * 0.75),
      new Vector3(size * 0.75, size * 0.32, size * 0.42),
    );
    b.sphere(ornament, ex + s * size * 0.12, y + size * 1.4, z, size * 0.2);
  }
  if (pearl) b.sphere(pearl, x, y + size * 0.9, z, size * 0.32);
  return y + size * 1.6;
}

/** A red gable triangle with a gold relief on each end of a hip-and-gable roof. */
export function gables(
  b: Builder,
  x: number,
  z: number,
  ridgeHalf: number,
  baseY: number,
  topY: number,
  halfDepth: number,
): void {
  const h = topY - baseY;
  if (h <= 0.05) return;
  for (const s of [-1, 1]) {
    const gx = x + s * (ridgeHalf - 0.02);
    // a triangular prism (3-sided cylinder lying along x), very thin: the gable face
    b.add(
      'brand',
      unitCyl(3),
      new Matrix4().compose(
        // apex up: the 3-sided cylinder's vertex at +z turned to +x (Y), then its axis laid along x (Z); the scale's z
        // is the triangle's height (1.5 × from apex to base), its x the half base / 0.866, its y the thickness
        new Vector3(gx, baseY + h / 3, z),
        new Quaternion()
          .setFromAxisAngle(Z, Math.PI / 2)
          .multiply(tmpQ.setFromAxisAngle(Y, Math.PI / 2)),
        new Vector3((halfDepth * 0.95) / 0.866, 0.04, h / 1.5),
      ),
    );
    // the gold relief: a round medallion with a ring of small studs
    const ry = baseY + h * 0.38;
    b.add(
      'gold',
      unitCyl(16),
      new Matrix4().compose(
        new Vector3(gx + s * 0.03, ry, z),
        tmpQ.setFromAxisAngle(Z, Math.PI / 2),
        new Vector3(h * 0.17, 0.03, h * 0.17),
      ),
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      b.sphere(
        'gold',
        gx + s * 0.04,
        ry + Math.sin(a) * h * 0.26,
        z + Math.cos(a) * h * 0.26,
        h * 0.035,
      );
    }
  }
}

/* ---------- the gate 牌楼 ---------- */

export interface GateInfo {
  /** Total height (with the dragons). */
  top: number;
  /** Where the plaque goes (centre, size) — the caller adds its 福 sign on the front and the back. */
  plaque: { y: number; z: number; w: number; h: number };
  /** Hanging points of the two red lanterns (under the side bays' beams). */
  lanterns: { x: number; y: number; z: number }[];
  /** Half width of the opening of the middle bay (the door). */
  door: number;
}

/** Where the gate's plaque and lanterns are (the signs and the moving lanterns are added by the caller). */
export function paifangLayout(g: number): Pick<GateInfo, 'plaque' | 'lanterns'> {
  const top = 0.42 * g;
  return {
    plaque: { y: top + 4.42 * g, z: 0.27 * g, w: 1.5 * g, h: 0.75 * g },
    lanterns: [-1, 1].map((s) => ({ x: s * 3.75 * g, y: top + 3.1 * g, z: 0 })),
  };
}

/**
 * The three-bay paifang, `g` = its scale (1 → 12 units wide on its stone platform). Pillars at ±2.1g / ±5.4g, the middle
 * bay is the door; the platform's steps run along its front (+z).
 */
export function paifang(b: Builder, g: number, steps = true): GateInfo {
  const ph = 0.42 * g; // platform height
  // stone platform with a light kerb and steps in front (both faces when `steps`)
  b.box(TEMPLE_KEYS.stone, 0, ph / 2, 0, 12.4 * g, ph, 2.4 * g, 0, 0.5);
  b.box('kerb', 0, ph + 0.02 * g, 0, 12.6 * g, 0.04 * g, 2.6 * g);
  if (steps)
    for (const side of [1, -1])
      for (let i = 0; i < 3; i++)
        b.box(
          'stone',
          0,
          (ph / 3) * (i + 0.5) - (ph / 3) * 0.5 + ph / 6,
          side * (1.2 * g + (2 - i) * 0.3 * g + 0.15 * g),
          11.6 * g - i * 0.2 * g,
          (ph / 3) * (i + 1),
          0.3 * g,
        );
  const xs = [-5.4, -2.1, 2.1, 5.4].map((v) => v * g);
  const top = ph;
  // the pillars on gold bases (a block and a drum), red shafts, a gold collar under the beams
  for (const x of xs) {
    b.box('gold', x, top + 0.28 * g, 0, 0.95 * g, 0.56 * g, 0.95 * g);
    b.cyl('gold', x, top + 0.56 * g, 0, 0.42 * g, 0.22 * g, 16);
    b.cyl('brand', x, top + 0.78 * g, 0, 0.3 * g, 4.7 * g, 16);
    b.cyl('gold', x, top + 5.3 * g, 0, 0.34 * g, 0.16 * g, 16);
    // a stone clasp in front of and behind the base (抱鼓石)
    for (const s of [-1, 1])
      b.box('stone', x, top + 0.45 * g, s * 0.75 * g, 0.4 * g, 0.9 * g, 0.55 * g);
  }
  // painted beams: the middle bay two lintels with the plaque between, the side bays one lintel each
  const beam = (x: number, y: number, w: number, h: number) => {
    b.box('brand', x, y, 0, w, h, 0.5 * g);
    // painted panels (blue / green / gold), front and back
    for (const s of [-1, 1]) {
      b.box('primary', x, y, s * 0.255 * g, w * 0.92, h * 0.6, 0.02 * g);
      b.box('pine', x, y, s * 0.262 * g, w * 0.5, h * 0.38, 0.02 * g);
      for (const e of [-1, 1])
        b.box('gold', x + (e * w) / 2.6, y, s * 0.268 * g, 0.18 * g, h * 0.7, 0.02 * g);
    }
    b.box('gold', x, y + h / 2 + 0.03 * g, 0, w + 0.06 * g, 0.06 * g, 0.55 * g);
  };
  beam(0, top + 3.75 * g, 4.6 * g, 0.5 * g);
  beam(0, top + 5.05 * g, 4.6 * g, 0.42 * g);
  for (const s of [-1, 1]) beam(s * 3.75 * g, top + 3.35 * g, 3.6 * g, 0.42 * g);
  // the plaque frame (gold) between the middle bay's lintels
  const { plaque } = paifangLayout(g);
  b.box('gold', 0, plaque.y, 0, plaque.w + 0.22 * g, plaque.h + 0.22 * g, 0.5 * g);
  b.box('navy', 0, plaque.y, 0, plaque.w, plaque.h, 0.52 * g);
  // bracket sets (斗拱) under the roofs: rows of small gold and green blocks
  const brackets = (x: number, y: number, w: number) => {
    const n = Math.round(w / (0.55 * g));
    for (let i = 0; i < n; i++) {
      const bx = x - w / 2 + (i + 0.5) * (w / n);
      b.box(i % 2 ? 'gold' : 'pine', bx, y, 0, 0.32 * g, 0.26 * g, 0.9 * g);
    }
  };
  brackets(0, top + 5.42 * g, 4.6 * g);
  for (const s of [-1, 1]) brackets(s * 3.75 * g, top + 3.72 * g, 3.4 * g);
  // the roofs: the middle one high and wide, the side ones lower; dark tiles, gold edges, upturned gold eaves
  const mid = curvedRoof(
    b,
    TEMPLE_KEYS.tiles,
    0,
    top + 5.6 * g,
    0,
    { w: 6.0 * g, d: 2.4 * g, rise: 1.5 * g, lift: 0.95 * g },
    'gold',
  );
  for (const s of [-1, 1])
    curvedRoof(
      b,
      TEMPLE_KEYS.tiles,
      s * 3.95 * g,
      top + 3.88 * g,
      0,
      { w: 3.9 * g, d: 2.0 * g, rise: 1.1 * g, lift: 0.75 * g },
      'gold',
    );
  for (const s of [-1, 1])
    ridge(b, s * 3.95 * g, top + 3.88 * g + 1.1 * g, 0, 0.85 * g, 0.24 * g, 'gold', null);
  const ridgeTop = ridge(b, 0, mid.top, 0, mid.ridgeHalf + 0.6 * g, 0.3 * g, 'gold', 'flower3');
  // two gold dragons on the middle ridge, facing the pearl: a wavy body of beads, a head and a tail
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const dx = s * (0.35 + t * 1.5) * g;
      const dy = mid.top + 0.42 * g + Math.sin(t * Math.PI * 2) * 0.13 * g;
      b.sphere(
        'gold',
        dx,
        dy,
        0,
        (0.1 - t * 0.04) * g,
        (0.1 - t * 0.04) * g,
        (0.12 - t * 0.04) * g,
      );
    }
    b.box('gold', s * 0.3 * g, mid.top + 0.5 * g, 0, 0.26 * g, 0.18 * g, 0.2 * g);
    boxAt(
      b,
      'gold',
      new Vector3(s * 0.26 * g, mid.top + 0.64 * g, 0),
      tmpQ.setFromAxisAngle(Z, s * 0.6),
      new Vector3(0.06 * g, 0.22 * g, 0.06 * g),
    );
  }
  return {
    top: ridgeTop,
    plaque,
    lanterns: paifangLayout(g).lanterns,
    door: 1.9 * g,
  };
}

/** A red lantern hanging from (0, 0, 0): cord, gold caps, the red body, a tassel. */
export function hangingLantern(b: Builder, g: number): void {
  b.box('post', 0, -0.15 * g, 0, 0.03 * g, 0.3 * g, 0.03 * g);
  b.cyl('gold', 0, -0.38 * g, 0, 0.13 * g, 0.08 * g, 12);
  b.sphere('awning', 0, -0.68 * g, 0, 0.3 * g, 0.34 * g, 0.3 * g, 14);
  b.cyl('gold', 0, -1.06 * g, 0, 0.13 * g, 0.08 * g, 12);
  b.box('gold', 0, -1.22 * g, 0, 0.05 * g, 0.24 * g, 0.05 * g);
}

/* ---------- the main hall ---------- */

export interface HallInfo {
  /** Height of the ridge ornaments' top. */
  top: number;
  /** Depth used in front of the hall's footprint by the podium and the stairs (from its front wall line). */
  front: number;
  /** Where the plaque 大雄宝殿 goes (above the round door, on the front wall). */
  plaque: { y: number; z: number; w: number; h: number };
}

/**
 * How the hall is drawn for a far, steep view. The defaults are S32's hall (a deep porch: walls 1.7 u behind the columns'
 * line, a wide lower eave); the city map (S26, a fixed 55° view from a corner) passes `MAP_HALL` so its facade — the
 * brick walls, round windows and the round door — is not hidden under the porch beam and the lower eave.
 */
export interface HallOptions {
  /** How far (u) the front wall stands behind the footprint's front edge z = d / 2 (S32: 1.7, the deep porch). */
  wallBack?: number;
  /** x (u) of the front columns right of the middle (mirrored); S32: 8 evenly spaced from −12 u to 12 u. */
  columns?: number[];
  /** x (u) of the round windows right of the door (mirrored); S32: 5.6 and 9.4. */
  windows?: number[];
  /** Depth (u) of the porch beam over the columns (its brackets are 1.4 × as deep); S32: 0.5. */
  beam?: number;
  /** How far (u) the lower roof reaches beyond the footprint on every side; S32: 1.9. */
  eave?: number;
  /** Factor on how far the corners of both roofs sweep up; S32: 1. */
  sweep?: number;
}

/**
 * The city map's hall (024 AC-2.1, TC-008 / TC-110): the same parts, colours and heights as S32's, with the porch
 * folded against the walls — the 8 front columns stand engaged in the wall between the door and the windows (the windows
 * moved in to the bays between them), a thin beam — and a lower eave reaching 0.5 u beyond the footprint with stronger
 * upturned corners, so the whole facade shows from the map's 55° corner view.
 */
export const MAP_HALL: HallOptions = {
  wallBack: 0.6,
  columns: [2.4, 5.5, 8.6, 12],
  windows: [3.95, 7.05],
  beam: 0.3,
  eave: 0.5,
  sweep: 1.5,
};

/** The hall's plaque (above the round door) and how far its podium and stairs reach in front of z = d / 2. */
export function hallLayout(
  w: number,
  d: number,
  opts: HallOptions = {},
): Pick<HallInfo, 'plaque' | 'front'> {
  const u = w / 26;
  const beamY = 1.4 * u + 4.6 * u;
  const wz = d / 2 - (opts.wallBack ?? 1.7) * u;
  return {
    plaque: { y: beamY - 0.62 * u, z: wz + 0.18 * u, w: 4.4 * u, h: 1.0 * u },
    front: 1.4 * u + 7 * 0.34 * u,
  };
}

/**
 * The main hall, `w` wide (x, its facade) and `d` deep; heights scale with `u` = w / 26. Podium (two tiers), double
 * stair, railing, columns, brick walls with round windows and the round door, two roofs. The podium's lower tier reaches
 * `front` beyond z = d / 2 (plus the stairs).
 */
export function mainHall(b: Builder, w: number, d: number, opts: HallOptions = {}): HallInfo {
  const u = w / 26;
  const t1 = 0.7 * u;
  const t2 = 1.4 * u;
  // the podium: two grey tiers with light kerbs
  b.box(TEMPLE_KEYS.stone, 0, t1 / 2, 0, w + 2.6 * u, t1, d + 2.8 * u, 0, 0.5);
  b.box('kerb', 0, t1 + 0.02 * u, 0, w + 2.7 * u, 0.05 * u, d + 2.9 * u);
  b.box(TEMPLE_KEYS.stone, 0, t1 + (t2 - t1) / 2, 0, w + 1.0 * u, t2 - t1, d + 1.2 * u, 0, 0.5);
  b.box('kerb', 0, t2 + 0.02 * u, 0, w + 1.1 * u, 0.05 * u, d + 1.3 * u);
  const front2 = d / 2 + 0.6 * u; // front edge of the upper tier
  const front1 = d / 2 + 1.4 * u; // front edge of the lower tier
  // the double stair: two flights from the court up to the upper tier, white stone balustrades
  const n = 7;
  const run = 0.34 * u;
  const flightW = 2.6 * u;
  const stairX = 3.4 * u;
  for (const s of [-1, 1]) {
    const sx = s * stairX;
    for (let i = 0; i < n; i++) {
      const hgt = (t2 * (i + 1)) / n;
      b.box('stone', sx, hgt / 2, front1 + (n - 1 - i) * run + run / 2, flightW, hgt, run);
    }
    const len = Math.hypot(n * run, t2);
    const slope = Math.atan2(t2, n * run);
    for (const e of [-1, 1]) {
      const bx = sx + e * (flightW / 2 + 0.1 * u);
      // the sloped balustrade with its rail and posts
      boxAt(
        b,
        'frame',
        new Vector3(bx, t2 / 2 + 0.35 * u, front1 + (n * run) / 2),
        tmpQ.setFromAxisAngle(X, slope),
        new Vector3(0.2 * u, 0.5 * u, len),
      );
      boxAt(
        b,
        'crossing',
        new Vector3(bx, t2 / 2 + 0.66 * u, front1 + (n * run) / 2),
        tmpQ.setFromAxisAngle(X, slope),
        new Vector3(0.26 * u, 0.1 * u, len + 0.1 * u),
      );
      for (let k = 0; k <= 3; k++) {
        const pz = front1 + n * run - (k / 3) * n * run;
        const py = (k / 3) * t2;
        b.box('frame', bx, py + 0.45 * u, pz, 0.28 * u, 0.9 * u, 0.28 * u);
        b.sphere('crossing', bx, py + 0.95 * u, pz, 0.15 * u);
      }
    }
  }
  // the red wooden railing round the upper tier (open at the two stairs)
  const railY = t2;
  const rail = (x0: number, x1: number, z0: number, z1: number) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    const ry = Math.atan2(-(z1 - z0), x1 - x0);
    b.box('brand', cx, railY + 0.62 * u, cz, len, 0.09 * u, 0.12 * u, ry);
    b.box('brand', cx, railY + 0.22 * u, cz, len, 0.07 * u, 0.1 * u, ry);
    const posts = Math.max(2, Math.round(len / (0.9 * u)));
    for (let i = 0; i <= posts; i++) {
      const t = i / posts;
      b.box(
        'brand',
        x0 + (x1 - x0) * t,
        railY + 0.36 * u,
        z0 + (z1 - z0) * t,
        0.13 * u,
        0.72 * u,
        0.13 * u,
      );
    }
    // thin balusters between the rails
    const bal = Math.round(len / (0.3 * u));
    for (let i = 1; i < bal; i++) {
      const t = i / bal;
      b.box(
        'brand',
        x0 + (x1 - x0) * t,
        railY + 0.42 * u,
        z0 + (z1 - z0) * t,
        0.04 * u,
        0.4 * u,
        0.04 * u,
      );
    }
  };
  const rx = w / 2 + 0.4 * u;
  const rz = front2 - 0.15 * u;
  const gap0 = stairX - flightW / 2;
  const gap1 = stairX + flightW / 2;
  rail(-rx, -gap1, rz, rz);
  rail(-gap0, gap0, rz, rz);
  rail(gap1, rx, rz, rz);
  rail(-rx, -rx, rz, -d / 2 - 0.4 * u);
  rail(rx, rx, rz, -d / 2 - 0.4 * u);
  // the walls of grey brick, set back behind the porch columns (the map: right behind them); the back wall stays put
  const wallH = 4.6 * u;
  const wz = d / 2 - (opts.wallBack ?? 1.7) * u; // front wall
  const wallD = d - (opts.wallBack === undefined ? 2.4 : opts.wallBack + 0.7) * u;
  b.box(TEMPLE_KEYS.brick, 0, t2 + wallH / 2, wz - wallD / 2, w - 1.6 * u, wallH, wallD, 0, 0.9);
  b.box('stone', 0, t2 + 0.25 * u, wz - wallD / 2, w - 1.5 * u, 0.5 * u, wallD + 0.1 * u);
  // the round red door with gold studs and a gold rim
  const doorR = 1.75 * u;
  const doorY = t2 + 0.15 * u + doorR;
  const disc = (key: string, x: number, y: number, z: number, r: number, t: number, seg = 32) =>
    b.add(
      key,
      unitCyl(seg),
      new Matrix4().compose(
        new Vector3(x, y, z),
        tmpQ.setFromAxisAngle(X, Math.PI / 2),
        new Vector3(r, t, r),
      ),
    );
  disc('gold', 0, doorY, wz + 0.02 * u, doorR + 0.22 * u, 0.06 * u);
  disc('brand', 0, doorY, wz + 0.07 * u, doorR, 0.06 * u);
  b.box('door', 0, doorY, wz + 0.11 * u, 0.06 * u, doorR * 2, 0.02 * u);
  for (let row = -3; row <= 3; row++)
    for (let col = -3; col <= 3; col++) {
      const sx = col * 0.42 * u;
      const sy = row * 0.42 * u;
      if (Math.hypot(sx, sy) > doorR - 0.25 * u || Math.abs(sx) < 0.12 * u) continue;
      b.sphere('gold', sx, doorY + sy, wz + 0.12 * u, 0.07 * u);
    }
  for (const s of [-1, 1]) b.sphere('gold', s * 0.3 * u, doorY, wz + 0.14 * u, 0.13 * u);
  // round windows with a lattice, two on each side of the door
  const windows = opts.windows ? opts.windows.flatMap((x) => [-x, x]) : [-9.4, -5.6, 5.6, 9.4];
  for (const wx of windows) {
    const x = wx * u;
    const y = t2 + 2.5 * u;
    const r = 1.05 * u;
    disc('brand', x, y, wz + 0.03 * u, r + 0.16 * u, 0.06 * u);
    disc('door', x, y, wz + 0.07 * u, r, 0.04 * u);
    // the lattice: four bars through the centre (horizontal, vertical, both diagonals)
    for (const a of [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4])
      boxAt(
        b,
        'gold',
        new Vector3(x, y, wz + 0.1 * u),
        tmpQ.setFromAxisAngle(Z, a),
        new Vector3(r * 1.9, 0.06 * u, 0.02 * u),
      );
    b.add(
      'gold',
      unitSphere(16, 4),
      new Matrix4().compose(
        new Vector3(x, y, wz + 0.1 * u),
        tmpQ.setFromAxisAngle(X, Math.PI / 2),
        new Vector3(r * 0.45, 0.01 * u, r * 0.45),
      ),
    );
  }
  // the porch: red columns on stone bases, a painted beam with brackets above them
  const colZ = d / 2 - 0.35 * u;
  const cols = 8;
  const colXs = opts.columns
    ? opts.columns.flatMap((x) => [-x * u, x * u])
    : Array.from({ length: cols }, (_, i) => -w / 2 + 1.0 * u + (i * (w - 2.0 * u)) / (cols - 1));
  for (const x of colXs) {
    b.cyl('stone', x, t2, colZ, 0.42 * u, 0.22 * u, 12);
    b.cyl('brand', x, t2 + 0.22 * u, colZ, 0.3 * u, wallH - 0.22 * u, 14);
  }
  for (const s of [-1, 1])
    for (const z of [wz - wallD * 0.5, -d / 2 + 0.35 * u]) {
      const x = s * (w / 2 - 1.0 * u);
      b.cyl('stone', x, t2, z, 0.42 * u, 0.22 * u, 12);
      b.cyl('brand', x, t2 + 0.22 * u, z, 0.3 * u, wallH - 0.22 * u, 14);
    }
  const beamY = t2 + wallH;
  const beamD = (opts.beam ?? 0.5) * u;
  const beamF = opts.beam === undefined ? 0 : beamD / 2 - 0.25 * u; // the beam's front face moved by (map: thinner)
  b.box('brand', 0, beamY + 0.25 * u, colZ, w - 1.4 * u, 0.5 * u, beamD);
  b.box('primary', 0, beamY + 0.25 * u, colZ + 0.26 * u + beamF, w - 2.2 * u, 0.3 * u, 0.02 * u);
  for (let i = 0; i < 14; i++)
    b.box(
      i % 2 ? 'pine' : 'gold',
      -w / 2 + 1.6 * u + i * ((w - 3.2 * u) / 13),
      beamY + 0.25 * u,
      colZ + 0.28 * u + beamF,
      0.5 * u,
      0.22 * u,
      0.02 * u,
    );
  b.box('brand', 0, beamY + 0.25 * u, 0, w - 1.4 * u, 0.5 * u, d - 0.4 * u);
  for (let i = 0; i < 22; i++)
    b.box(
      i % 2 ? 'gold' : 'pine',
      -w / 2 + 1.0 * u + i * ((w - 2 * u) / 21),
      beamY + 0.68 * u,
      colZ,
      0.34 * u,
      0.32 * u,
      opts.beam === undefined ? 0.7 * u : beamD * 1.4,
    );
  const { plaque } = hallLayout(w, d, opts);
  b.box('gold', 0, plaque.y, wz + 0.08 * u, plaque.w + 0.3 * u, plaque.h + 0.3 * u, 0.16 * u);
  // the lower roof (a skirt round the hall) and the upper storey
  const sweep = opts.sweep ?? 1;
  const lowY = beamY + 0.82 * u;
  const lowW = w + 3.8 * u;
  const lowD = d + 3.8 * u;
  const cap = 0.52;
  const capH = lowY + 2.7 * u * cap ** 1.4;
  const inset = (cap * lowD) / 2;
  const upW = lowW - 2 * inset;
  const upD = lowD - 2 * inset;
  if (opts.eave === undefined)
    curvedRoof(
      b,
      TEMPLE_KEYS.tiles,
      0,
      lowY,
      0,
      { w: lowW, d: lowD, rise: 2.7 * u, lift: 1.2 * u * sweep, cap, exp: 1.4 },
      'post',
    );
  else {
    // a narrower skirt that still meets the upper storey at the same height (steeper, the same tiles and eave edge)
    const nw = w + 2 * opts.eave * u;
    const nd = d + 2 * opts.eave * u;
    const nCap = 1 - upD / nd;
    curvedRoof(
      b,
      TEMPLE_KEYS.tiles,
      0,
      lowY,
      0,
      {
        w: nw,
        d: nd,
        rise: (capH - lowY) / nCap ** 1.4,
        lift: 1.2 * u * sweep,
        cap: nCap,
        exp: 1.4,
      },
      'post',
    );
  }
  const upH = 1.7 * u;
  b.box('brand', 0, capH + upH / 2 - 0.1 * u, 0, upW - 0.4 * u, upH + 0.2 * u, upD - 0.4 * u);
  // the upper storey's lattice panels and posts
  for (let i = 0; i < 10; i++) {
    const x = -upW / 2 + 0.6 * u + (i * (upW - 1.2 * u)) / 9;
    b.box('brand', x, capH + upH / 2, upD / 2 - 0.18 * u, 0.26 * u, upH, 0.12 * u);
    if (i < 9)
      b.box(
        'door',
        x + (upW - 1.2 * u) / 18,
        capH + upH / 2,
        upD / 2 - 0.19 * u,
        (upW - 1.2 * u) / 9 - 0.4 * u,
        upH * 0.6,
        0.06 * u,
      );
  }
  b.box('primary', 0, capH + upH - 0.05 * u, upD / 2 - 0.17 * u, upW - 0.6 * u, 0.24 * u, 0.06 * u);
  for (let i = 0; i < 16; i++)
    b.box(
      i % 2 ? 'gold' : 'pine',
      -upW / 2 + 0.6 * u + i * ((upW - 1.2 * u) / 15),
      capH + upH + 0.12 * u,
      upD / 2 - 0.2 * u,
      0.3 * u,
      0.26 * u,
      0.6 * u,
    );
  // the upper roof: hip-and-gable, strongly swept-up corners, red gables with gold relief
  const upY = capH + upH + 0.25 * u;
  const upper = curvedRoof(
    b,
    TEMPLE_KEYS.tiles,
    0,
    upY,
    0,
    {
      w: upW + 3.0 * u,
      d: upD + 3.0 * u,
      rise: 3.6 * u,
      lift: 1.5 * u * sweep,
      gable: 0.42,
      exp: 1.45,
    },
    'post',
  );
  gables(b, 0, 0, upper.ridgeHalf, upper.gableY, upper.top, ((upD + 3.0 * u) / 2) * (1 - 0.42));
  const top = ridge(b, 0, upper.top, 0, upper.ridgeHalf, 0.55 * u, 'post', 'gold');
  return { top, front: front1 - d / 2 + n * run, plaque };
}

/* ---------- small pieces ---------- */

/**
 * A bamboo grove: `count` (≥ 8) culms of different heights within radius `r`, slightly leaning, with nodes and a crown of
 * leaves; `h` = the tallest culm. Drawn around (0, 0, 0) — the caller makes it a part (it sways as a whole).
 */
export function bambooGrove(b: Builder, rng: () => number, r: number, h: number, count = 10): void {
  // V26-99 P2-2: a few centimetres across at every camera distance — 6-sided open culms and node rings, and flat, pointed
  // leaves (the upper half of a diamond: the cameras look down on them) look the same at a fifth of the triangles
  const culm = bambooCulm();
  const node = culm;
  const leaf = bambooLeaf();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + rng() * 0.6;
    // V26-73: every culm stands on the soil mound (radius 0.7 r), its foot at most 0.6 r from the centre
    const d = r * (0.1 + rng() * 0.5);
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    const ch = h * (0.55 + rng() * 0.45);
    const thick = h * 0.012 + rng() * h * 0.004;
    const lean = new Vector3(x, 0, z).normalize().multiplyScalar(0.06 + rng() * 0.08);
    const dir = new Vector3(lean.x, 1, lean.z).normalize();
    const rot = new Quaternion().setFromUnitVectors(Y, dir);
    const segs = 6;
    for (let k = 0; k < segs; k++) {
      const c = dir.clone().multiplyScalar((ch * (k + 0.5)) / segs);
      b.add(
        k % 2 ? 'leaf2' : 'leaf',
        culm,
        new Matrix4().compose(
          new Vector3(x + c.x, c.y, z + c.z),
          rot,
          new Vector3(thick, ch / segs, thick),
        ),
      );
      const n = dir.clone().multiplyScalar((ch * (k + 1)) / segs);
      b.add(
        'hedge',
        node,
        new Matrix4().compose(
          new Vector3(x + n.x, n.y, z + n.z),
          rot,
          new Vector3(thick * 1.3, ch * 0.012, thick * 1.3),
        ),
      );
    }
    // the crown: sprays of narrow, drooping leaves on short twigs along the upper part of the culm
    const sprays = 7;
    for (let k = 0; k < sprays; k++) {
      const t = 0.5 + (k / sprays) * 0.5;
      const c = dir.clone().multiplyScalar(ch * t);
      const ta = rng() * Math.PI * 2;
      const twig = h * 0.06 * (1.1 - t * 0.5);
      const tx = x + c.x + Math.cos(ta) * twig;
      const tz = z + c.z + Math.sin(ta) * twig;
      for (let l = 0; l < 5; l++) {
        const la = ta + (l - 2) * 0.5 + (rng() - 0.5) * 0.3;
        const len = h * (0.055 + rng() * 0.025);
        const droop = 0.35 + rng() * 0.45;
        // a leaf: a flat, thin, pointed ellipsoid pointing out and down from the twig
        const q = new Quaternion()
          .setFromAxisAngle(Y, -la)
          .multiply(new Quaternion().setFromAxisAngle(Z, -droop));
        const off = new Vector3(len * 0.5, 0, 0).applyQuaternion(q);
        b.add(
          l % 3 === 0 ? 'leaf2' : l % 3 === 1 ? 'leaf' : 'hedge',
          leaf,
          new Matrix4().compose(
            new Vector3(tx + off.x, c.y + off.y, tz + off.z),
            q,
            new Vector3(len * 0.5, h * 0.0035, h * 0.009),
          ),
        );
      }
    }
  }
  // the clump's foot: a low mound of soil
  b.cyl('trunk', 0, 0, 0, r * 0.7, h * 0.008, 14);
}

/** A bamboo culm segment: an open 6-sided tube (unit radius and height, centred). */
const bambooCulm = () => template('bamboo-culm', () => new CylinderGeometry(1, 1, 1, 6, 1, true));
/**
 * A bamboo leaf: the upper half of a diamond pointed at both ends (unit half-axes, flattened by the caller's scale) — 4
 * faces; the cameras of S26 and S32 always look down on the leaves.
 */
const bambooLeaf = () =>
  template('bamboo-leaf', () => {
    const px = [1, 0, 0];
    const nx = [-1, 0, 0];
    const pz = [0, 0, 1];
    const nz = [0, 0, -1];
    const top = [0, 1, 0];
    const g = new BufferGeometry();
    g.setAttribute(
      'position',
      new Float32BufferAttribute([px, top, pz, pz, top, nx, nx, top, nz, nz, top, px].flat(), 3),
    );
    g.setAttribute('uv', new Float32BufferAttribute(new Array(24).fill(0), 2));
    g.computeVertexNormals();
    return g;
  });

/** The bronze censer (香炉): three legs, a round belly, a gold rim, a lid, two handles, incense sticks; height ≈ 1.5s. */
export function censer(b: Builder, x: number, z: number, s: number): void {
  b.box('stone', x, 0.08 * s, z, 1.3 * s, 0.16 * s, 1.3 * s);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    b.cyl(
      'trim',
      x + Math.cos(a) * 0.38 * s,
      0.16 * s,
      z + Math.sin(a) * 0.38 * s,
      0.07 * s,
      0.32 * s,
      6,
    );
  }
  b.sphere('trim', x, 0.74 * s, z, 0.55 * s, 0.38 * s, 0.55 * s, 16);
  b.cyl('gold', x, 1.0 * s, z, 0.5 * s, 0.06 * s, 16);
  b.cyl('trim', x, 1.06 * s, z, 0.32 * s, 0.18 * s, 12);
  b.cone('trim', x, 1.22 * s, z, 0.3 * s, 0.4 * s, 8);
  b.sphere('gold', x, 1.66 * s, z, 0.07 * s);
  for (const sx of [-1, 1])
    b.box('gold', x + sx * 0.55 * s, 0.98 * s, z, 0.08 * s, 0.26 * s, 0.22 * s);
  for (let i = 0; i < 5; i++) {
    const ix = x + (i - 2) * 0.09 * s;
    b.box('flower3', ix, 1.1 * s + 0.25 * s, z + 0.2 * s, 0.02 * s, 0.5 * s, 0.02 * s);
    b.box('flat:lamp', ix, 1.1 * s + 0.52 * s, z + 0.2 * s, 0.035 * s, 0.04 * s, 0.035 * s);
  }
}

/** A stone lantern (石灯笼): base, post, light box, small roof; height ≈ 1.45s. */
export function stoneLantern(b: Builder, x: number, z: number, s = 1): void {
  b.box('stone', x, 0.08 * s, z, 0.42 * s, 0.16 * s, 0.42 * s);
  b.cyl('stone', x, 0.16 * s, z, 0.08 * s, 0.6 * s, 8);
  b.box('stone', x, 0.82 * s, z, 0.34 * s, 0.06 * s, 0.34 * s);
  b.box('lamp', x, 0.98 * s, z, 0.24 * s, 0.26 * s, 0.24 * s);
  b.cone('stone', x, 1.11 * s, z, 0.3 * s, 0.26 * s, 4, Math.PI / 4);
  b.sphere('stone', x, 1.4 * s, z, 0.05 * s);
}

/** A red compound wall from (x0, z0) to (x1, z1), `h` high, with a grey tiled cap (a small gable roof). */
export function compoundWall(
  b: Builder,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  h: number,
  t: number,
): void {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const ry = Math.atan2(-(z1 - z0), x1 - x0);
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  b.box('stone', cx, h * 0.08, cz, len, h * 0.16, t * 1.15, ry);
  b.box('brand', cx, h * 0.16 + (h * 0.84) / 2, cz, len, h * 0.84, t, ry);
  b.box('gold', cx, h - h * 0.06, cz, len, h * 0.04, t * 1.02, ry);
  // the cap: two tiled slopes and a dark ridge
  const cap = t * 2.2;
  for (const s of [-1, 1]) {
    // a slope tilted down away from the ridge, shifted sideways (perpendicular to the wall)
    const off = new Vector3(0, 0, s * cap * 0.24).applyAxisAngle(Y, ry);
    b.add(
      TEMPLE_KEYS.tiles,
      unitBox(),
      new Matrix4().compose(
        new Vector3(cx + off.x, h + cap * 0.12, cz + off.z),
        new Quaternion().setFromAxisAngle(Y, ry).multiply(tmpQ.setFromAxisAngle(X, s * 0.5)),
        new Vector3(len + t, t * 0.22, cap * 0.62),
      ),
    );
  }
  b.box(TEMPLE_KEYS.ridge, cx, h + cap * 0.3, cz, len + t * 1.2, t * 0.3, t * 0.35, ry);
}
