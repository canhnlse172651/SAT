/**
 * V26-99 P2-1 — fewer draw calls on S31 without changing the picture.
 *
 * - `mergeStatic`: the place's batches (one mesh per colour key from `Builder`) become one mesh per material kind — the
 *   colour moves into a vertex colour, which the shader multiplies exactly as it did the material colour.
 * - `batchFigure`: a chibi figure (about 30 meshes, each its own draw call and shadow draw call) becomes one rigidly
 *   skinned mesh per material kind; the figure's own animated groups (body, head, arms, hips…) are the bones, so its
 *   `tick` moves the merged figure exactly as it moved the parts. Which nodes move is found by sampling `tick`.
 */
import {
  type Bone,
  BufferAttribute,
  BufferGeometry,
  Color,
  type Material,
  Matrix3,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshToonMaterial,
  type Object3D,
  Quaternion,
  Skeleton,
  SkinnedMesh,
  Vector3,
} from 'three';
import type { ChibiFigureObject } from '../chibi/figure';

/** Materials made by the merges, shared by every merged mesh of one scene (one program, no per-object uniforms). */
export type MergeCache = Map<string, Material>;

interface Part {
  geo: BufferGeometry;
  /** Geometry space → merged space. */
  matrix: Matrix4;
  color: Color;
  bone: number;
}

const tmpN = new Matrix3();
const tmpV = new Vector3();

/** One geometry of `parts` (position, normal, colour, uv when asked, skin attributes when skinned). */
function mergeParts(parts: readonly Part[], uv: boolean, skinned: boolean): BufferGeometry {
  let verts = 0;
  let indices = 0;
  for (const p of parts) {
    const n = p.geo.getAttribute('position').count;
    verts += n;
    indices += p.geo.getIndex()?.count ?? n;
  }
  const pos = new Float32Array(verts * 3);
  const nor = new Float32Array(verts * 3);
  const col = new Float32Array(verts * 3);
  const uvs = uv ? new Float32Array(verts * 2) : null;
  const skinIndex = skinned ? new Uint16Array(verts * 4) : null;
  const skinWeight = skinned ? new Float32Array(verts * 4) : null;
  const idx = verts > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
  let v = 0;
  let c = 0;
  for (const p of parts) {
    const g = p.geo;
    const P = g.getAttribute('position');
    const N = g.getAttribute('normal');
    const U = g.getAttribute('uv');
    const n = P.count;
    tmpN.getNormalMatrix(p.matrix);
    for (let i = 0; i < n; i++) {
      tmpV.fromBufferAttribute(P, i).applyMatrix4(p.matrix);
      pos[(v + i) * 3] = tmpV.x;
      pos[(v + i) * 3 + 1] = tmpV.y;
      pos[(v + i) * 3 + 2] = tmpV.z;
      if (N) {
        tmpV.fromBufferAttribute(N, i).applyMatrix3(tmpN).normalize();
        nor[(v + i) * 3] = tmpV.x;
        nor[(v + i) * 3 + 1] = tmpV.y;
        nor[(v + i) * 3 + 2] = tmpV.z;
      }
      col[(v + i) * 3] = p.color.r;
      col[(v + i) * 3 + 1] = p.color.g;
      col[(v + i) * 3 + 2] = p.color.b;
      if (uvs && U) {
        uvs[(v + i) * 2] = U.getX(i);
        uvs[(v + i) * 2 + 1] = U.getY(i);
      }
      if (skinIndex && skinWeight) {
        skinIndex[(v + i) * 4] = p.bone;
        skinWeight[(v + i) * 4] = 1;
      }
    }
    // a mirrored part (negative scale) keeps its faces turned outwards
    const flip = p.matrix.determinant() < 0;
    const I = g.getIndex();
    const count = I ? I.count : n;
    for (let k = 0; k < count; k += 3) {
      const a = I ? I.getX(k) : k;
      const b = I ? I.getX(k + 1) : k + 1;
      const d = I ? I.getX(k + 2) : k + 2;
      idx[c++] = v + a;
      idx[c++] = v + (flip ? d : b);
      idx[c++] = v + (flip ? b : d);
    }
    v += n;
  }
  const out = new BufferGeometry();
  out.setAttribute('position', new BufferAttribute(pos, 3));
  out.setAttribute('normal', new BufferAttribute(nor, 3));
  out.setAttribute('color', new BufferAttribute(col, 3));
  if (uvs) out.setAttribute('uv', new BufferAttribute(uvs, 2));
  if (skinIndex && skinWeight) {
    out.setAttribute('skinIndex', new BufferAttribute(skinIndex, 4));
    out.setAttribute('skinWeight', new BufferAttribute(skinWeight, 4));
  }
  out.setIndex(new BufferAttribute(idx, 1));
  out.computeBoundingBox();
  out.computeBoundingSphere();
  return out;
}

/** The merge key of a material, or null when it is drawn as it is (textured figure parts, metal…). */
function kindOf(m: Material, figure: boolean): string | null {
  const side = m.side;
  const alpha = m.transparent ? `t${m.opacity}` : 'o';
  if (m instanceof MeshToonMaterial) {
    if (m.map || m.emissiveMap || m.alphaMap || m.emissive.getHex() !== 0) return null;
    return `toon|${m.gradientMap?.uuid ?? ''}|${side}|${alpha}`;
  }
  if (m instanceof MeshBasicMaterial) {
    if (m.alphaMap || (figure && m.map)) return null;
    return `basic|${m.map?.uuid ?? ''}|${side}|${alpha}`;
  }
  if (m instanceof MeshLambertMaterial && !figure) {
    if (m.emissiveMap || m.alphaMap || m.emissive.getHex() !== 0) return null;
    return `lambert|${m.map?.uuid ?? ''}|${side}|${alpha}`;
  }
  return null;
}

function materialOf(key: string, like: Material, cache: MergeCache): Material {
  let m = cache.get(key);
  if (m) return m;
  const common = {
    vertexColors: true,
    side: like.side,
    transparent: like.transparent,
    opacity: like.opacity,
  };
  if (like instanceof MeshToonMaterial)
    m = new MeshToonMaterial({ ...common, gradientMap: like.gradientMap });
  else if (like instanceof MeshLambertMaterial)
    m = new MeshLambertMaterial({ ...common, map: like.map });
  else m = new MeshBasicMaterial({ ...common, map: (like as MeshBasicMaterial).map });
  cache.set(key, m);
  return m;
}

const colorOf = (m: Material): Color =>
  'color' in m && m.color instanceof Color ? m.color : new Color(1, 1, 1);

/**
 * Static meshes of one parent (the place, a prop group) merged into one mesh per material kind and shadow flag. The
 * returned meshes replace `meshes`, in the same parent space; the inputs' geometries are disposed (their materials stay
 * with whoever made them).
 */
export function mergeStatic(meshes: readonly Mesh[], cache: MergeCache): Mesh[] {
  const groups = new Map<string, { like: Material; cast: boolean; recv: boolean; parts: Part[] }>();
  const out: Mesh[] = [];
  for (const m of meshes) {
    const mat = m.material;
    const kind = Array.isArray(mat) ? null : kindOf(mat, false);
    if (!kind) {
      out.push(m);
      continue;
    }
    const key = `${kind}|${m.castShadow ? 1 : 0}${m.receiveShadow ? 1 : 0}`;
    let g = groups.get(key);
    if (!g) {
      g = { like: mat as Material, cast: m.castShadow, recv: m.receiveShadow, parts: [] };
      groups.set(key, g);
    }
    m.updateMatrix();
    g.parts.push({
      geo: m.geometry,
      matrix: m.matrix.clone(),
      color: colorOf(mat as Material),
      bone: 0,
    });
  }
  for (const [key, g] of groups) {
    const kind = key.slice(0, key.lastIndexOf('|'));
    const material = materialOf(kind, g.like, cache);
    const uv = !!(material as MeshLambertMaterial).map;
    const mesh = new Mesh(mergeParts(g.parts, uv, false), material);
    mesh.castShadow = g.cast;
    mesh.receiveShadow = g.recv;
    for (const p of g.parts) p.geo.dispose();
    out.push(mesh);
  }
  return out;
}

/** The direct mesh children of `group` merged in place (sub-groups untouched). */
export function mergeChildren(group: Object3D, cache: MergeCache): void {
  const meshes = group.children.filter((c): c is Mesh => c instanceof Mesh && c.visible);
  if (meshes.length < 2) return;
  for (const m of meshes) group.remove(m);
  for (const m of mergeStatic(meshes, cache)) group.add(m);
}

/** What a merged part that must stay in the tree draws: nothing (an invisible material is never queued). */
const EMPTY = new BufferGeometry();
const HIDDEN = new MeshBasicMaterial({ visible: false });

/** `tick` times sampled to find what a figure's animation moves (≈ 14 s of every pose's cycles, uneven steps). */
const SAMPLES = Array.from({ length: 80 }, (_, i) => 0.05 + i * 0.173);
const EPS = 1e-6;

/**
 * Merges `fig` in place: every visible part that does not move by itself is drawn by one skinned mesh per material kind,
 * bound to its nearest animated ancestor. Parts with materials that cannot share a program stay as they were. The
 * figure must not be in a scene yet (its root is the merge space).
 */
export function batchFigure(fig: ChibiFigureObject, cache: MergeCache): void {
  const root = fig.root;
  const nodes: Object3D[] = [];
  root.traverse((o) => nodes.push(o));
  const pos0 = nodes.map((o) => o.position.clone());
  const rot0 = nodes.map((o) => o.quaternion.clone());
  const scl0 = nodes.map((o) => o.scale.clone());
  const vis0 = nodes.map((o) => o.visible);
  const moves = new Set<Object3D>();
  /** Nodes the animation shows / hides: a bone cannot do that, so their parts are never merged. */
  const toggles = new Set<Object3D>();
  const q = new Quaternion();
  for (const t of SAMPLES) {
    fig.tick(t);
    nodes.forEach((o, i) => {
      if (o.visible !== vis0[i]) toggles.add(o);
      if (moves.has(o)) return;
      const changed =
        o.position.distanceToSquared(pos0[i] as Vector3) > EPS ||
        Math.abs(q.copy(o.quaternion).dot(rot0[i] as Quaternion)) < 1 - EPS ||
        o.scale.distanceToSquared(scl0[i] as Vector3) > EPS;
      if (changed) moves.add(o);
    });
  }
  // back to the pose the figure was built in (the bind pose)
  nodes.forEach((o, i) => {
    o.position.copy(pos0[i] as Vector3);
    o.quaternion.copy(rot0[i] as Quaternion);
    o.scale.copy(scl0[i] as Vector3);
    o.visible = vis0[i] as boolean;
  });
  fig.tick(0);
  root.updateMatrixWorld(true);
  const toRoot = root.matrixWorld.clone().invert();
  const rel = (o: Object3D) => new Matrix4().multiplyMatrices(toRoot, o.matrixWorld);

  const shown = (o: Object3D): boolean => {
    for (let p: Object3D | null = o; p && p !== root; p = p.parent)
      if (!p.visible || toggles.has(p)) return false;
    return true;
  };
  const bones: Object3D[] = [root];
  const boneOf = (o: Object3D): number => {
    let b: Object3D = root;
    for (let p: Object3D | null = o; p && p !== root; p = p.parent)
      if (moves.has(p)) {
        b = p;
        break;
      }
    let i = bones.indexOf(b);
    if (i < 0) i = bones.push(b) - 1;
    return i;
  };
  const groups = new Map<
    string,
    { like: Material; cast: boolean; parts: Part[]; meshes: Mesh[] }
  >();
  root.traverse((o) => {
    if (!(o instanceof Mesh) || o instanceof SkinnedMesh) return;
    if (!shown(o)) return;
    const mat = o.material;
    if (Array.isArray(mat)) return;
    const kind = kindOf(mat, true);
    if (!kind) return;
    let g = groups.get(kind);
    if (!g) {
      g = { like: mat, cast: false, parts: [], meshes: [] };
      groups.set(kind, g);
    }
    g.cast ||= o.castShadow;
    g.parts.push({ geo: o.geometry, matrix: rel(o), color: colorOf(mat), bone: boneOf(o) });
    g.meshes.push(o);
  });
  if (groups.size === 0) return;
  const inverses = bones.map((b) => rel(b).invert());
  const skeleton = new Skeleton(bones as unknown as Bone[], inverses);
  const used = new Set<Material>();
  root.traverse((o) => {
    if (o instanceof Mesh) used.add(o.material as Material);
  });
  for (const [kind, g] of groups) {
    const material = materialOf(kind, g.like, cache);
    const mesh = new SkinnedMesh(mergeParts(g.parts, false, true), material);
    // flat parts (eyes, shine) and see-through ones lie on the head / body: their own shadow is never visible
    mesh.castShadow = g.cast && kind.startsWith('toon') && !g.like.transparent;
    // the bind-pose bounds would be computed by skinning every vertex on the CPU: the characters stay in view
    mesh.frustumCulled = false;
    mesh.bind(skeleton, new Matrix4());
    for (const m of g.meshes) {
      m.geometry.dispose();
      if (m.children.length === 0 && !moves.has(m)) {
        m.removeFromParent();
        continue;
      }
      // a part that moves by itself (a bone) or carries other parts stays in the tree, drawing nothing
      m.geometry = EMPTY;
      m.material = HIDDEN;
      m.castShadow = false;
      m.frustumCulled = false;
    }
    root.add(mesh);
  }
  // materials no part uses any more (each figure makes its own)
  const left = new Set<Material>();
  root.traverse((o) => {
    if (o instanceof Mesh && !(o instanceof SkinnedMesh)) left.add(o.material as Material);
  });
  for (const m of used)
    if (!left.has(m) && m !== HIDDEN && ![...cache.values()].includes(m)) m.dispose();
}

/** The skeletons' bone textures of `root` (a figure merged by `batchFigure`). */
export function disposeSkeletons(root: Object3D): void {
  const seen = new Set<Skeleton>();
  root.traverse((o) => {
    if (o instanceof SkinnedMesh && !seen.has(o.skeleton)) {
      seen.add(o.skeleton);
      o.skeleton.dispose();
    }
  });
}
