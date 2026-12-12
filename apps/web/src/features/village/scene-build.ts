/**
 * V26-99 round 2 (S26 first open): everything static of the map is built off the main thread — the town, the civic
 * places, the buildings, the merge per material class and sixteenth of the map, the walk grid — and handed over as plain
 * typed arrays and descriptions (`SceneBuild`). The main thread only creates the three objects and uploads them
 * (`city-scene.ts`). No DOM here: it runs in `town.worker.ts` (or, without a worker, step by step on the main thread).
 * The result is what the worker caches in IndexedDB, so a later visit skips the build.
 */
import {
  Box3,
  Color,
  Group,
  InstancedMesh,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  type Object3D,
  Texture,
  Vector3,
} from 'three';
import { ITEM_PLANS, buildWalkGrid, seeded } from '@sat/shared';
import {
  type Animated,
  type BatchArrays,
  Builder,
  type Palette,
  type Textures,
  buildItem,
  materialFor,
  releaseBatchPool,
  groundColour,
  vcClassOf,
} from './city-art';
import { buildTownSteps } from './city-town';
import { buildPlace } from './city-places';
import { buildCivicSteps, buildCommunity, buildHospital } from './city-civic';
import { buildBarn, buildFarm } from './city-farm';
import { buildLandmark, buildTopicCourtsSteps } from './city-landmarks';
import { type AtlasRecording, SignAtlas } from './sign-atlas';
import {
  createMaterialClasses,
  mergeable,
  mergeStaticSteps,
  type StaticPart,
} from './merge-static';
import type { ItemId } from './village-items';

/** Bumped whenever the shape of `SceneBuild` changes (cached results of another format are ignored). */
export const SCENE_BUILD_FORMAT = 2;

export interface TownJob {
  /** The palette's colours (linear RGB) by palette key. */
  colours: Record<string, [number, number, number]>;
  /** The map's areas: `x0`, `z0` corner, `w` × `d` cells, `n` per side, `size` = a primitive wider than this is "wide". */
  area: { x0: number; z0: number; w: number; d: number; n: number; size: number };
  /** The buildings, in the scene's order. */
  items: ItemId[];
  /** CSS font families of the Latin and the Hanzi signs. */
  font: string;
  hanFont: string;
}

/** A material of the static scene: a key of `material(key)`, an atlas page, or plain parameters. */
export type MaterialDesc =
  | { key: string }
  | { atlas: number }
  | {
      type: 'lambert' | 'basic';
      color: [number, number, number];
      emissive?: [number, number, number];
      map: string | null;
      side: number;
      transparent: boolean;
      opacity: number;
      depthWrite: boolean;
      depthTest: boolean;
      toneMapped: boolean;
      vertexColors: boolean;
      alphaTest: number;
      polygonOffset: [boolean, number, number];
    };

export interface GeometryDesc {
  attributes: {
    name: string;
    array: Float32Array | Uint16Array;
    itemSize: number;
    normalized: boolean;
  }[];
  index: Uint16Array | Uint32Array | null;
  groups: { start: number; count: number; materialIndex: number }[];
}

/** One object of what stays outside the merge (moving parts, signs, transparent parts), parents before children. */
export interface NodeDesc {
  /** Index of the parent node, -1 = a root. */
  parent: number;
  mesh: { geometry: number; material: number | number[] } | null;
  name: string;
  position: [number, number, number];
  rotation: [number, number, number, string];
  scale: [number, number, number];
  /** Only when the object's matrix is not recomposed from the above. */
  matrix: number[] | null;
  visible: boolean;
  renderOrder: number;
  castShadow: boolean;
  receiveShadow: boolean;
  frustumCulled: boolean;
  layers: number;
  userData: Record<string, unknown>;
}

type Box6 = [number, number, number, number, number, number];

/** A named part of a building: a node of the kept tree, or (merged away) only its world matrix. */
export interface PartDesc {
  node: number;
  matrix: number[] | null;
  /** Its world box when it stood still at the merge. */
  box: Box6 | null;
}

/** World-space triangles of one material side (taps: the buildings, the ground under a tap). */
export interface HitGeometry {
  side: number;
  pos: Float32Array;
  idx: Uint16Array | Uint32Array;
  box: Box6;
}

export interface SceneBuild {
  format: number;
  /** The town (streets, park, houses, forest) by material class and area. */
  town: BatchArrays[];
  roof: [number, number, number];
  /** The buildings and the civic places merged per material class (key) and area. */
  merged: (BatchArrays & { receive: boolean; batch: string | null })[];
  materials: MaterialDesc[];
  geometries: GeometryDesc[];
  nodes: NodeDesc[];
  civic: number;
  items: {
    id: ItemId;
    node: number;
    top: number;
    box: Box6 | null;
    features: string[] | null;
    parts: Record<string, PartDesc> | null;
    /** 022 NFR-17 (QA): the world box of each checklist feature of the building. */
    featureBoxes: Record<string, Box6> | null;
    /** Its static meshes as they were before the merge, for taps. */
    pick: HitGeometry[];
  }[];
  animated: { node: number; kind: Animated['kind']; phase: number }[];
  /** The civic places' meshes (the ground under a tap). */
  ground: HitGeometry[];
  atlas: AtlasRecording;
  walk: { n: number; ok: Uint8Array };
}

const boxOf = (b: Box3): Box6 | null =>
  b.isEmpty() ? null : [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z];

/** The buffers of a build (to transfer them). */
export function buildBuffers(r: SceneBuild): ArrayBuffer[] {
  const out = new Set<ArrayBuffer>();
  const add = (a: ArrayBufferView | null | undefined) => {
    if (a) out.add(a.buffer as ArrayBuffer);
  };
  for (const a of [...r.town, ...r.merged]) {
    add(a.pos);
    add(a.nor);
    add(a.uv);
    add(a.col);
    add(a.idx);
  }
  for (const g of r.geometries) {
    for (const a of g.attributes) add(a.array);
    add(g.index);
  }
  for (const h of [...r.ground, ...r.items.flatMap((i) => i.pick)]) {
    add(h.pos);
    add(h.idx);
  }
  add(r.walk.ok);
  return [...out];
}

/** Total bytes of a build's buffers (the cache's size check). */
export const buildBytes = (r: SceneBuild): number =>
  buildBuffers(r).reduce((s, b) => s + b.byteLength, 0);

const rgb = (c: Color): [number, number, number] => [c.r, c.g, c.b];

/**
 * Builds the static scene of `job` as steps (the main-thread fallback gives the main thread back between them; the
 * worker runs them through). Same objects, same order and the same merge as the scene built before (V26-99 P2).
 */
export function* buildStaticSteps(
  job: TownJob,
  hooks: { atlas?: (rec: AtlasRecording) => void } = {},
): Generator<void, SceneBuild> {
  const { area } = job;
  const cell = (v: number, lo: number, size: number) =>
    Math.min(area.n - 1, Math.max(0, Math.floor((v - lo) / size)));
  const areaOf = (x: number, z: number) =>
    cell(x, area.x0, area.w) * area.n + cell(z, area.z0, area.d);
  const areaSize = area.size;
  const P = {} as Palette;
  for (const [k, [r, g, b]] of Object.entries(job.colours)) {
    const c = new Color();
    c.r = r;
    c.g = g;
    c.b = b;
    (P as Record<string, Color>)[k] = c;
  }
  // stand-in textures: the materials only need to know which texture they show (the scene has the real ones)
  const names = ['cobble', 'paving', 'roof', 'grass', 'blob', 'brick', 'tiles'] as const;
  const stand: Record<string, Texture> = {};
  for (const n of names) {
    const t = new Texture();
    t.name = n;
    stand[n] = t;
  }
  const textures = { ...stand, all: Object.values(stand) } as unknown as Textures;
  const materials = new Map<string, Material>();
  const classMaterials = new Map<string, Material>();
  const material = (key: string): Material => {
    let m = materials.get(key);
    if (!m) {
      m = materialFor(key, P, textures);
      m.userData['key'] = key;
      materials.set(key, m);
    }
    return m;
  };
  const classes = createMaterialClasses(classMaterials, (t) => t.name || null);
  const atlas = new SignAtlas(1, true);

  /* ---------- the town ---------- */
  const town = new Builder({
    areaOf,
    areaSize,
    classOf: (key) => {
      const c = vcClassOf(key);
      return { cls: c.cls, colour: c.mix ? groundColour(key, P) : P[c.colour] };
    },
  });
  const townSteps = buildTownSteps(town);
  let ts = townSteps.next();
  while (!ts.done) {
    yield;
    ts = townSteps.next();
  }
  const townBatches = town.exportBatches();
  const roof = ts.value.roof;

  /* ---------- the civic places, the farm, the forecourts ---------- */
  const animated: Animated[] = [];
  const civic = new Group();
  const civicCtx = {
    group: civic,
    p: P,
    material,
    font: job.font,
    hanFont: job.hanFont,
    anisotropy: 1,
    animated,
    atlas,
  };
  const groundMeshes: Mesh[] = [];
  yield;
  const civicSteps = buildCivicSteps(civicCtx);
  let cs = civicSteps.next();
  while (!cs.done) {
    yield;
    cs = civicSteps.next();
  }
  groundMeshes.push(...cs.value.meshes);
  yield;
  groundMeshes.push(...buildFarm(civicCtx).meshes);
  yield;
  const courtSteps = buildTopicCourtsSteps(civicCtx);
  let co = courtSteps.next();
  while (!co.done) {
    yield;
    co = courtSteps.next();
  }
  groundMeshes.push(...co.value.meshes);

  /* ---------- the buildings ---------- */
  const groups = new Map<ItemId, Group>();
  const features = new Map<ItemId, string[]>();
  const parts = new Map<ItemId, Record<string, Object3D>>();
  const featureBoxes = new Map<ItemId, Record<string, Box6>>();
  const tops = new Map<ItemId, number>();
  for (const id of job.items) {
    yield;
    const world = ITEM_PLANS[id];
    // V26-76: a landmark turned to face the town's centre — drawn in its own frame (front = +z), the group turned
    const turn = world.ry ?? 0;
    const across = Math.round(Math.abs(Math.sin(turn))) === 1;
    const plan = { ...world, w: across ? world.d : world.w, d: across ? world.w : world.d };
    const g = new Group();
    g.rotation.y = turn;
    const b = new Builder();
    const ctx = {
      group: g,
      p: P,
      animated,
      material,
      hanFont: job.hanFont,
      font: job.font,
      anisotropy: 1,
      atlas,
    };
    // (as before: the community house, the hospital and the barn get no list of moving parts)
    const landmarkCtx = {
      group: g,
      p: P,
      material,
      font: job.font,
      hanFont: job.hanFont,
      anisotropy: 1,
      atlas,
    };
    const rng = () => seeded(id.length * 97 + plan.w * 13);
    const landmark =
      buildLandmark(id, b, plan.w, plan.d, rng(), ctx) ??
      (id === 'community'
        ? buildCommunity(b, plan.w, plan.d, landmarkCtx)
        : id === 'conv6'
          ? buildHospital(b, plan.w, plan.d, landmarkCtx)
          : id === 'farm'
            ? buildBarn(b, plan.w, plan.d, landmarkCtx)
            : null);
    const art =
      landmark ?? buildPlace(id, b, plan.w, plan.d, rng(), ctx) ?? buildItem(id, b, g, P, animated);
    if (art.features) features.set(id, art.features);
    if (art.parts) parts.set(id, art.parts);
    for (const m of b.meshes(material)) g.add(m);
    g.position.set(plan.x, 0.075, plan.z);
    if (art.featureBoxes) {
      g.updateMatrixWorld(true);
      const world: Record<string, Box6> = {};
      for (const [key, [cx, cy, cz, sx, sy, sz]] of Object.entries(art.featureBoxes)) {
        const box = new Box3();
        for (let i = 0; i < 8; i++)
          box.expandByPoint(
            new Vector3(
              cx + (i & 1 ? sx : -sx) / 2,
              cy + (i & 2 ? sy : -sy) / 2,
              cz + (i & 4 ? sz : -sz) / 2,
            ).applyMatrix4(g.matrixWorld),
          );
        world[key] = [box.min.x, box.min.y, box.min.z, box.max.x, box.max.y, box.max.z];
      }
      featureBoxes.set(id, world);
    }
    g.userData['id'] = id;
    groups.set(id, g);
    tops.set(id, art.top + 0.25);
    g.traverse((o) => {
      if (o instanceof Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
  }

  // every sign is drawn by now: the page may draw the atlas while the merge runs here
  hooks.atlas?.(atlas.recording());

  /* ---------- the merge (V26-99 P2) ---------- */
  yield;
  civic.updateMatrixWorld(true);
  for (const g of groups.values()) g.updateMatrixWorld(true);
  const inMotion = new Set<Object3D>(animated.map((a) => a.obj));
  const still = (o: Object3D) => {
    for (let p: Object3D | null = o; p; p = p.parent)
      if (inMotion.has(p) || !p.visible) return false;
    return true;
  };
  const itemBoxes = new Map<ItemId, Box3>();
  const staticBoxes = new Map<Object3D, Box3>();
  for (const [id, g] of groups) {
    const box = new Box3();
    g.traverse((o) => {
      if (o instanceof Mesh) box.expandByObject(o);
    });
    itemBoxes.set(id, box);
    for (const o of Object.values(parts.get(id) ?? {}))
      if (still(o)) staticBoxes.set(o, new Box3().setFromObject(o));
  }
  const found: StaticPart[] = [];
  const owners: (ItemId | null)[] = [];
  const collect = (root: Object3D, id: ItemId | null) =>
    root.traverse((o) => {
      if (!(o instanceof Mesh) || o instanceof InstancedMesh) return;
      if (!mergeable(o) || !still(o)) return;
      found.push({ mesh: o, matrix: o.matrixWorld.clone() });
      owners.push(id);
    });
  for (const [id, g] of groups) collect(g, id);
  collect(civic, null);
  const mergeSteps = mergeStaticSteps(found, classes.classify, areaOf, areaSize);
  let ms = mergeSteps.next();
  while (!ms.done) {
    yield;
    ms = mergeSteps.next();
  }
  for (const [key, m] of classMaterials) m.userData['key'] = key;
  const merged: SceneBuild['merged'] = ms.value.map((mesh) => {
    const g = mesh.geometry;
    const box = g.boundingBox ?? new Box3();
    const uv = g.getAttribute('uv');
    const col = g.getAttribute('color');
    return {
      material: String((mesh.material as Material).userData['key'] ?? ''),
      cast: mesh.castShadow,
      receive: mesh.receiveShadow,
      batch: mesh.userData['batch'] === undefined ? null : String(mesh.userData['batch']),
      pos: g.getAttribute('position').array as Float32Array,
      nor: g.getAttribute('normal').array as Float32Array,
      uv: uv ? (uv.array as Float32Array) : null,
      col: col ? (col.array as Uint16Array) : null,
      idx: g.index?.array as Uint16Array | Uint32Array,
      box: [box.min.x, box.min.y, box.min.z, box.max.x, box.max.y, box.max.z],
    };
  });
  // a merged mesh of a material outside the shared classes (none today) would have no key to rebuild it from
  if (merged.some((m) => !m.material))
    throw new Error('scene-build: merged material without a key');
  yield;

  /* ---------- what taps hit: the buildings' merged meshes as they were, the civic places' meshes ---------- */
  const pickOf = new Map<ItemId, Map<number, StaticPart[]>>();
  found.forEach((part, i) => {
    part.mesh.removeFromParent();
    const id = owners[i];
    if (!id) return;
    const side = (part.mesh.material as Material).side;
    let bySide = pickOf.get(id);
    if (!bySide) pickOf.set(id, (bySide = new Map()));
    const list = bySide.get(side);
    if (list) list.push(part);
    else bySide.set(side, [part]);
  });
  const ground = new Map<string, StaticPart[]>();
  const centre = new Vector3();
  for (const m of groundMeshes) {
    const geo = m.geometry;
    if (!geo.boundingSphere) geo.computeBoundingSphere();
    centre.copy(geo.boundingSphere?.center ?? centre.set(0, 0, 0)).applyMatrix4(m.matrixWorld);
    const side = (m.material as Material).side;
    const k = `${side}|${areaOf(centre.x, centre.z)}`;
    const list = ground.get(k);
    const part = { mesh: m, matrix: m.matrixWorld.clone() };
    if (list) list.push(part);
    else ground.set(k, [part]);
  }
  yield;

  /* ---------- the kept trees (civic + every building), described ---------- */
  const nodes: NodeDesc[] = [];
  const nodeOf = new Map<Object3D, number>();
  const geometries: GeometryDesc[] = [];
  const geometryOf = new Map<string, number>();
  const materialDescs: MaterialDesc[] = [];
  const materialOf = new Map<Material, number>();
  const describeMaterial = (m: Material): number => {
    const known = materialOf.get(m);
    if (known !== undefined) return known;
    let d: MaterialDesc;
    if (typeof m.userData['key'] === 'string') d = { key: m.userData['key'] };
    else if (typeof m.userData['atlas'] === 'number') d = { atlas: m.userData['atlas'] };
    else if (m instanceof MeshLambertMaterial || m instanceof MeshBasicMaterial) {
      const map = m.map ? m.map.name || null : null;
      if (m.map && !map) throw new Error('scene-build: a material shows an unknown texture');
      d = {
        type: m instanceof MeshLambertMaterial ? 'lambert' : 'basic',
        color: rgb(m.color),
        emissive: m instanceof MeshLambertMaterial ? rgb(m.emissive) : undefined,
        map,
        side: m.side,
        transparent: m.transparent,
        opacity: m.opacity,
        depthWrite: m.depthWrite,
        depthTest: m.depthTest,
        toneMapped: m.toneMapped,
        vertexColors: m.vertexColors,
        alphaTest: m.alphaTest,
        polygonOffset: [m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits],
      };
    } else throw new Error(`scene-build: unsupported material ${m.type}`);
    materialOf.set(m, materialDescs.length);
    materialDescs.push(d);
    return materialDescs.length - 1;
  };
  const describeGeometry = (mesh: Mesh): number => {
    const g = mesh.geometry;
    const known = geometryOf.get(g.uuid);
    if (known !== undefined) return known;
    const attributes: GeometryDesc['attributes'] = [];
    for (const [name, a] of Object.entries(g.attributes)) {
      if (!('array' in a) || !(a.array instanceof Float32Array || a.array instanceof Uint16Array))
        throw new Error(`scene-build: unsupported attribute ${name}`);
      attributes.push({
        name,
        array: a.array.slice(),
        itemSize: a.itemSize,
        normalized: a.normalized,
      });
    }
    const index = g.index ? (g.index.array as Uint16Array | Uint32Array).slice() : null;
    geometryOf.set(g.uuid, geometries.length);
    geometries.push({
      attributes,
      index,
      groups: g.groups.map((x) => ({ ...x, materialIndex: x.materialIndex ?? 0 })),
    });
    return geometries.length - 1;
  };
  const describe = (o: Object3D, parent: number) => {
    const isMesh = o instanceof Mesh;
    if (!isMesh && o.type !== 'Group' && o.type !== 'Object3D')
      throw new Error(`scene-build: unsupported object ${o.type}`);
    if (o instanceof InstancedMesh) throw new Error('scene-build: unsupported instanced mesh');
    const index = nodes.length;
    nodeOf.set(o, index);
    nodes.push({
      parent,
      mesh: isMesh
        ? {
            geometry: describeGeometry(o),
            material: Array.isArray(o.material)
              ? o.material.map(describeMaterial)
              : describeMaterial(o.material as Material),
          }
        : null,
      name: o.name,
      position: [o.position.x, o.position.y, o.position.z],
      rotation: [o.rotation.x, o.rotation.y, o.rotation.z, o.rotation.order],
      scale: [o.scale.x, o.scale.y, o.scale.z],
      matrix: o.matrixAutoUpdate ? null : [...o.matrix.elements],
      visible: o.visible,
      renderOrder: o.renderOrder,
      castShadow: o.castShadow,
      receiveShadow: o.receiveShadow,
      frustumCulled: o.frustumCulled,
      layers: o.layers.mask,
      userData: { ...o.userData },
    });
    for (const c of o.children) describe(c, index);
  };
  describe(civic, -1);
  const civicNode = 0;
  for (const g of groups.values()) describe(g, -1);
  yield;

  const hit = (list: StaticPart[], side: number): HitGeometry => {
    let verts = 0;
    let indices = 0;
    for (const { mesh } of list) {
      const n = mesh.geometry.getAttribute('position').count;
      verts += n;
      indices += mesh.geometry.index ? mesh.geometry.index.count : n;
    }
    const pos = new Float32Array(verts * 3);
    const idx = verts > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
    const box = new Box3();
    const v = new Vector3();
    let v0 = 0;
    let i0 = 0;
    for (const { mesh, matrix } of list) {
      const g = mesh.geometry;
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(matrix);
        pos[(v0 + i) * 3] = v.x;
        pos[(v0 + i) * 3 + 1] = v.y;
        pos[(v0 + i) * 3 + 2] = v.z;
        box.expandByPoint(v);
      }
      const index = g.index?.array;
      const ic = index ? index.length : p.count;
      // a mirrored part's triangles turned back, so a one-sided face is hit from the same side as before
      const flip = matrix.determinant() < 0;
      for (let k = 0; k < ic; k += 3) {
        const a = index ? (index[k] ?? 0) : k;
        const b = index ? (index[k + 1] ?? 0) : k + 1;
        const c = index ? (index[k + 2] ?? 0) : k + 2;
        idx[i0 + k] = v0 + a;
        idx[i0 + k + 1] = v0 + (flip ? c : b);
        idx[i0 + k + 2] = v0 + (flip ? b : c);
      }
      v0 += p.count;
      i0 += ic;
    }
    return { side, pos, idx, box: boxOf(box) ?? [0, 0, 0, 0, 0, 0] };
  };
  const partOf = (o: Object3D, box: Box3 | undefined): PartDesc => {
    const node = nodeOf.get(o);
    return {
      node: node ?? -1,
      matrix: node === undefined ? [...o.matrixWorld.elements] : null,
      box: box ? boxOf(box) : null,
    };
  };
  const items: SceneBuild['items'] = [];
  for (const [id, g] of groups) {
    const map = parts.get(id);
    items.push({
      id,
      node: nodeOf.get(g) ?? -1,
      top: tops.get(id) ?? 3,
      box: boxOf(itemBoxes.get(id) ?? new Box3()),
      features: features.get(id) ?? null,
      featureBoxes: featureBoxes.get(id) ?? null,
      parts: map
        ? Object.fromEntries(
            Object.entries(map).map(([k, o]) => [k, partOf(o, staticBoxes.get(o))]),
          )
        : null,
      pick: [...(pickOf.get(id) ?? new Map<number, StaticPart[]>())].map(([side, list]) =>
        hit(list, side),
      ),
    });
    yield;
  }
  const groundHits: HitGeometry[] = [];
  for (const [k, list] of ground) {
    groundHits.push(hit(list, Number(k.split('|')[0])));
    yield;
  }
  const anim = animated.map((a) => {
    const node = nodeOf.get(a.obj);
    if (node === undefined) throw new Error('scene-build: a moving part outside the kept trees');
    return { node, kind: a.kind, phase: a.phase };
  });
  yield;
  const walk = buildWalkGrid();
  releaseBatchPool();
  return {
    format: SCENE_BUILD_FORMAT,
    town: townBatches,
    roof: [roof.x, roof.y, roof.z],
    merged,
    materials: materialDescs,
    geometries,
    nodes,
    civic: civicNode,
    items,
    animated: anim,
    ground: groundHits,
    atlas: atlas.recording(),
    walk: { n: walk.n, ok: walk.ok.slice() },
  };
}

/** Runs the build through (the worker). */
export function buildStatic(
  job: TownJob,
  hooks: { atlas?: (rec: AtlasRecording) => void } = {},
): SceneBuild {
  const steps = buildStaticSteps(job, hooks);
  for (;;) {
    const st = steps.next();
    if (st.done) return st.value;
  }
}

/** A stable short hash of a job (the cache key). */
export function jobKey(job: TownJob): string {
  const s = JSON.stringify(job);
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 + c, 0x5bd1e995) >>> 0;
  }
  return `${h1.toString(36)}${h2.toString(36)}${s.length.toString(36)}`;
}
