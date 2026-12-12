/**
 * V26-99 P2 (S26 draw calls and triangles): everything static on the map — the town's batches, the buildings and the
 * civic places — merged into one mesh per material class and map area. The buildings used to be drawn one mesh per
 * material each and the town as one mesh per material for the whole map (≈ 350 draw calls and ≈ 700 k triangles a
 * frame, mostly out of view). Plain colour materials of one kind (lit / unlit, side, texture) become one material with
 * the colours in the vertices (16-bit, the look unchanged); each area of the map is culled on its own.
 */
import {
  BufferAttribute,
  type BufferGeometry,
  BufferGeometry as Geometry,
  type Color,
  type Material,
  Matrix3,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  type Texture,
  Uint16BufferAttribute,
  Vector3,
} from 'three';

export interface StaticPart {
  mesh: Mesh;
  /** The mesh's world matrix. */
  matrix: Matrix4;
}

/** How a part is drawn once merged: its material (shared) and the colour its vertices carry, if any. */
export interface MaterialClass {
  key: string;
  material: Material;
  colour: Color | null;
}

const tmpN = new Matrix3();
const tmpV = new Vector3();
const IDENTITY = new Matrix4();

const PLAIN_ATTRIBUTES = ['position', 'normal', 'uv'];

/** Whether `mesh` can be merged: one opaque material, plain float position / normal (/ uv), no children. */
export function mergeable(mesh: Mesh): boolean {
  if (mesh.children.length || Array.isArray(mesh.material) || mesh.renderOrder !== 0) return false;
  const m = mesh.material as Material;
  const g = mesh.geometry;
  if (m.transparent || !g.getAttribute('position') || !g.getAttribute('normal')) return false;
  for (const [name, a] of Object.entries(g.attributes))
    if (!PLAIN_ATTRIBUTES.includes(name) || !(a instanceof BufferAttribute) || a.normalized)
      return false;
  return true;
}

/**
 * The shared vertex-coloured materials: a plain Lambert / basic material (only its colour, side and texture set) is
 * drawn by one material per kind, side and texture (`vc:<lambert|basic>:<side>:<texture name>`, the keys of
 * `city-art.ts` `vcClassOf`) with its colour in the vertices; any other material keeps its own. `registry` holds the
 * shared materials (one per key, created on first use); `mapName` names the scene's textures.
 */
export function createMaterialClasses(
  registry: Map<string, Material> = new Map(),
  mapName: (t: Texture) => string | null = () => null,
): {
  classify(m: Material): MaterialClass;
  materials(): Material[];
} {
  const plain = (m: MeshLambertMaterial | MeshBasicMaterial) =>
    !m.transparent &&
    m.opacity === 1 &&
    !m.vertexColors &&
    !m.alphaMap &&
    !m.envMap &&
    !m.aoMap &&
    !m.lightMap &&
    !m.wireframe &&
    m.alphaTest === 0 &&
    (!(m instanceof MeshLambertMaterial) ||
      (m.emissive.getHex() === 0 &&
        !m.emissiveMap &&
        !m.normalMap &&
        !m.bumpMap &&
        !m.flatShading));
  return {
    classify(m) {
      if ((m instanceof MeshLambertMaterial || m instanceof MeshBasicMaterial) && plain(m)) {
        const lit = m instanceof MeshLambertMaterial;
        const tex = m.map ? (mapName(m.map) ?? m.map.uuid) : '';
        const key = `vc:${lit ? 'lambert' : 'basic'}:${m.side}:${tex}${m.toneMapped ? '' : ':nt'}`;
        let s = registry.get(key);
        if (!s) {
          const params = { vertexColors: true, side: m.side, map: m.map, toneMapped: m.toneMapped };
          s = lit ? new MeshLambertMaterial(params) : new MeshBasicMaterial(params);
          registry.set(key, s);
        }
        return { key, material: s, colour: m.color };
      }
      return { key: m.uuid, material: m, colour: null };
    },
    materials: () => [...registry.values()],
  };
}

/**
 * One mesh per material class, shadow flags, uv presence and area of `parts` (world coordinates). A part as large as
 * an area or more (the town's whole-map batches) is split by its triangles' areas first.
 */
export function mergeStaticParts(
  parts: readonly StaticPart[],
  classify: (m: Material) => MaterialClass,
  areaOf: (x: number, z: number) => number,
  areaSize: number,
): Mesh[] {
  const steps = mergeStaticSteps(parts, classify, areaOf, areaSize);
  for (;;) {
    const st = steps.next();
    if (st.done) return st.value;
  }
}

/** `mergeStaticParts` as steps (V26-99 P1-2: the build gives the main thread back between them). */
export function* mergeStaticSteps(
  parts: readonly StaticPart[],
  classify: (m: Material) => MaterialClass,
  areaOf: (x: number, z: number) => number,
  areaSize: number,
): Generator<void, Mesh[]> {
  interface Piece {
    geometry: BufferGeometry;
    matrix: Matrix4;
    colour: Color | null;
  }
  const groups = new Map<
    string,
    {
      material: Material;
      cast: boolean;
      receive: boolean;
      batch: unknown;
      uv: boolean;
      pieces: Piece[];
    }
  >();
  const centre = new Vector3();
  const put = (part: StaticPart, geometry: BufferGeometry, matrix: Matrix4, area: number) => {
    const c = classify(part.mesh.material as Material);
    // an untextured vertex-coloured class needs no texture coordinates (less to upload)
    const textured = !c.colour || !!(c.material as { map?: unknown }).map;
    const uv = textured && geometry.getAttribute('uv') ? 'uv' : '';
    const key = `${c.key}|${part.mesh.castShadow ? 1 : 0}${part.mesh.receiveShadow ? 1 : 0}|${uv}|${area}`;
    let g = groups.get(key);
    if (!g) {
      g = {
        material: c.material,
        cast: part.mesh.castShadow,
        receive: part.mesh.receiveShadow,
        batch: part.mesh.userData['batch'],
        uv: false,
        pieces: [],
      };
      groups.set(key, g);
    }
    g.pieces.push({ geometry, matrix, colour: c.colour });
    g.uv = uv !== '';
  };
  const splits: BufferGeometry[] = [];
  for (const part of parts) {
    yield;
    const geo = part.mesh.geometry;
    if (!geo.boundingSphere) geo.computeBoundingSphere();
    const sphere = geo.boundingSphere;
    const scale = part.matrix.getMaxScaleOnAxis();
    if (sphere && sphere.radius * scale * 2 > areaSize) {
      for (const [area, piece] of splitGeometry(geo, part.matrix, areaOf, areaSize)) {
        splits.push(piece);
        put(part, piece, IDENTITY, area);
      }
    } else {
      centre.copy(sphere?.center ?? centre.set(0, 0, 0)).applyMatrix4(part.matrix);
      put(part, geo, part.matrix, areaOf(centre.x, centre.z));
    }
  }
  const out: Mesh[] = [];
  for (const g of groups.values()) {
    yield;
    const mesh = new Mesh(mergeGeometry(g.pieces, g.uv), g.material);
    mesh.castShadow = g.cast;
    mesh.receiveShadow = g.receive;
    if (g.batch !== undefined) mesh.userData['batch'] = g.batch;
    out.push(mesh);
  }
  for (const s of splits) s.dispose();
  return out;
}

function mergeGeometry(
  pieces: readonly { geometry: BufferGeometry; matrix: Matrix4; colour: Color | null }[],
  hasUv: boolean,
): BufferGeometry {
  const hasColour = pieces[0]?.colour != null;
  let verts = 0;
  let indices = 0;
  for (const { geometry: g } of pieces) {
    const n = g.getAttribute('position').count;
    verts += n;
    indices += g.index ? g.index.count : n;
  }
  const pos = new Float32Array(verts * 3);
  const nor = new Float32Array(verts * 3);
  const uv = hasUv ? new Float32Array(verts * 2) : null;
  const col = hasColour ? new Uint16Array(verts * 3) : null;
  const idx = verts > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
  let v0 = 0;
  let i0 = 0;
  for (const { geometry: g, matrix, colour } of pieces) {
    const p = g.getAttribute('position').array;
    const n = g.getAttribute('normal').array;
    const count = g.getAttribute('position').count;
    const e = matrix.elements;
    const moved = !matrix.equals(IDENTITY);
    tmpN.getNormalMatrix(matrix);
    for (let i = 0; i < count; i++) {
      const o = (v0 + i) * 3;
      const x = p[i * 3] ?? 0;
      const y = p[i * 3 + 1] ?? 0;
      const z = p[i * 3 + 2] ?? 0;
      if (moved) {
        pos[o] = (e[0] ?? 0) * x + (e[4] ?? 0) * y + (e[8] ?? 0) * z + (e[12] ?? 0);
        pos[o + 1] = (e[1] ?? 0) * x + (e[5] ?? 0) * y + (e[9] ?? 0) * z + (e[13] ?? 0);
        pos[o + 2] = (e[2] ?? 0) * x + (e[6] ?? 0) * y + (e[10] ?? 0) * z + (e[14] ?? 0);
        tmpV
          .set(n[i * 3] ?? 0, n[i * 3 + 1] ?? 0, n[i * 3 + 2] ?? 0)
          .applyMatrix3(tmpN)
          .normalize();
        nor[o] = tmpV.x;
        nor[o + 1] = tmpV.y;
        nor[o + 2] = tmpV.z;
      } else {
        pos[o] = x;
        pos[o + 1] = y;
        pos[o + 2] = z;
        nor[o] = n[i * 3] ?? 0;
        nor[o + 1] = n[i * 3 + 1] ?? 0;
        nor[o + 2] = n[i * 3 + 2] ?? 0;
      }
    }
    if (uv) uv.set(g.getAttribute('uv').array as ArrayLike<number>, v0 * 2);
    if (col && colour) {
      const r = Math.round(Math.min(1, Math.max(0, colour.r)) * 65535);
      const gg = Math.round(Math.min(1, Math.max(0, colour.g)) * 65535);
      const b = Math.round(Math.min(1, Math.max(0, colour.b)) * 65535);
      for (let i = 0; i < count; i++) {
        col[(v0 + i) * 3] = r;
        col[(v0 + i) * 3 + 1] = gg;
        col[(v0 + i) * 3 + 2] = b;
      }
    }
    // a mirrored part keeps its faces turned outwards
    const flip = moved && matrix.determinant() < 0;
    const index = g.index?.array;
    const ic = index ? index.length : count;
    for (let k = 0; k < ic; k += 3) {
      const a = index ? (index[k] ?? 0) : k;
      const b = index ? (index[k + 1] ?? 0) : k + 1;
      const c = index ? (index[k + 2] ?? 0) : k + 2;
      idx[i0 + k] = v0 + a;
      idx[i0 + k + 1] = v0 + (flip ? c : b);
      idx[i0 + k + 2] = v0 + (flip ? b : c);
    }
    v0 += count;
    i0 += ic;
  }
  const out = new Geometry();
  out.setAttribute('position', new BufferAttribute(pos, 3));
  out.setAttribute('normal', new BufferAttribute(nor, 3));
  if (uv) out.setAttribute('uv', new BufferAttribute(uv, 2));
  if (col) out.setAttribute('color', new Uint16BufferAttribute(col, 3, true));
  out.setIndex(new BufferAttribute(idx, 1));
  out.computeBoundingBox();
  out.computeBoundingSphere();
  return out;
}

/** The area given to triangles wider than an area (the forest floor, long roads): drawn whenever any of it shows. */
export const WIDE = -1;

/**
 * Splits a geometry (placed by `matrix`) into one geometry per area of its triangles' centres, in world coordinates;
 * a triangle wider than an area goes to `WIDE`.
 */
export function splitGeometry(
  g: BufferGeometry,
  matrix: Matrix4,
  areaOf: (x: number, z: number) => number,
  areaSize: number,
): Map<number, BufferGeometry> {
  const world = matrix.equals(IDENTITY) ? g : g.clone().applyMatrix4(matrix);
  const pos = world.getAttribute('position').array;
  const index = world.index?.array;
  const tris = (index ? index.length : pos.length / 3) / 3;
  const byArea = new Map<number, number[]>();
  for (let t = 0; t < tris; t++) {
    const a = index ? (index[t * 3] ?? 0) : t * 3;
    const b = index ? (index[t * 3 + 1] ?? 0) : t * 3 + 1;
    const c = index ? (index[t * 3 + 2] ?? 0) : t * 3 + 2;
    const ax = pos[a * 3] ?? 0;
    const bx = pos[b * 3] ?? 0;
    const cx = pos[c * 3] ?? 0;
    const az = pos[a * 3 + 2] ?? 0;
    const bz = pos[b * 3 + 2] ?? 0;
    const cz = pos[c * 3 + 2] ?? 0;
    const wide =
      Math.max(ax, bx, cx) - Math.min(ax, bx, cx) > areaSize ||
      Math.max(az, bz, cz) - Math.min(az, bz, cz) > areaSize;
    const k = wide ? WIDE : areaOf((ax + bx + cx) / 3, (az + bz + cz) / 3);
    const list = byArea.get(k);
    if (list) list.push(a, b, c);
    else byArea.set(k, [a, b, c]);
  }
  const out = new Map<number, BufferGeometry>();
  const vertices = world.getAttribute('position').count;
  const stamp = new Int32Array(vertices);
  const local = new Int32Array(vertices);
  let stampOf = 0;
  for (const [area, corners] of byArea) {
    // the area's vertices, renumbered (a stamp per area: no map of indices)
    stampOf += 1;
    const order: number[] = [];
    for (const v of corners)
      if (stamp[v] !== stampOf) {
        stamp[v] = stampOf;
        local[v] = order.length;
        order.push(v);
      }
    const part = new Geometry();
    for (const [name, attr] of Object.entries(world.attributes)) {
      const size = attr.itemSize;
      const from = attr.array as ArrayLike<number>;
      const to = new Float32Array(order.length * size);
      for (let b = 0; b < order.length; b++) {
        const a = order[b] ?? 0;
        for (let j = 0; j < size; j++) to[b * size + j] = from[a * size + j] ?? 0;
      }
      part.setAttribute(name, new BufferAttribute(to, size));
    }
    const idx =
      order.length > 65535 ? new Uint32Array(corners.length) : new Uint16Array(corners.length);
    for (let i = 0; i < corners.length; i++) idx[i] = local[corners[i] ?? 0] ?? 0;
    part.setIndex(new BufferAttribute(idx, 1));
    out.set(area, part);
  }
  if (world !== g) world.dispose();
  return out;
}
