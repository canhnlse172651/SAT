import { describe, expect, it, vi } from 'vitest';
import {
  CITY_ERROR_CODES,
  CITY_ITEM_IDS,
  CIVIC_LAYOUTS,
  COMMUNITY_BLOCK,
  CITY_MESSAGE_MAX,
  CITY_RULES,
  CITY_TEXT,
  AIRSIDE,
  allFurniture,
  CORE,
  APRON,
  BARRIER,
  cityBlockers,
  CAR_PARK,
  CROSSING,
  OUT_ROAD_X,
  OUTSKIRTS,
  PLANE_LENGTH,
  PLANE_PARKS,
  PLATFORM,
  RUNWAY,
  STREET_HALF,
  TAXIWAY,
  TOWER,
  TRACKS,
  TRAIN,
  onOutRoad,
  onTemplePath,
  TEMPLE_PATH,
  WEST_BARRIER,
  WEST_OUTSKIRTS,
  EAST_BARRIER,
  EAST_OUTSKIRTS,
  EAST_WOODS,
  LANE_BRIDGE,
  MEADOW,
  MOUNTAIN_PEAKS,
  NORTH_BARRIER,
  NORTH_LANE,
  NORTH_OUTSKIRTS,
  RIVER,
  RIVER_BRIDGES,
  RIVER_VALLEY,
  RIVER_WATER,
  TEMPLE_DOOR,
  VILLAGE,
  VILLAGE_PAD,
  villagePad,
  frontOfBox,
  hutWithDeck,
  WEST_WOODS,
  inMountains,
  inFarmLake,
  FARM_LAKE,
  FARM_LAKE_DOCKS,
  farmLakeRadius,
  farmLakeShore,
  LAKE_SHORE,
  onNorthLane,
  riverClearance,
  riceFields,
  FARM_GATE,
  FARM_PATH,
  HOSPITAL_BLOCK,
  LUCKY_BLOCK,
  TOPIC_BLOCKS,
  TOPIC_BUILDING_IDS,
  type TopicBuildingId,
  FARM_BUNDS,
  FARM_PADDIES,
  BUS_STOPS,
  onFarmPath,
  CAROUSEL,
  CELL,
  DESTINATION_IDS,
  FOREST_DEPTH,
  FOUNTAIN_R,
  MAP,
  PARK_IN,
  TOWN,
  TOWN_BLOCKS,
  TOWN_DECOR,
  destinationPoint,
  GAZEBO,
  ITEM_PLANS,
  LOT,
  LOT_BLOCK,
  LOT_GATE,
  METRE,
  NEAR_UNITS,
  PARK_BLOCK,
  PARK_PATHS,
  PLAZA,
  POND,
  SPAWN,
  STREET_SEGMENTS,
  WALK_EDGE,
  WALK_SPEED,
  X_STREETS,
  Z_STREETS,
  BRIDGE_ANGLE,
  BRIDGE_DECK_HALF,
  BRIDGE_HALF_LENGTH,
  BRIDGE_MID,
  CHIBI_RADIUS,
  type Blocker,
  buildWalkGrid,
  cityBlockBodySchema,
  cityMoveBodySchema,
  cityStreamQuerySchema,
  cityTextSchema,
  clampVisible,
  findPath,
  isWalkable,
  nearestWalkable,
  onLotPaving,
  onStreet,
  positionAt,
  visibleLength,
  type CityItemId,
  type Rect,
} from './index.js';

/**
 * The first (cold) build of the process, as the web map and the API pay it (perf plan P1-4). Perf 2026-12-10: the town's
 * plans (decoration, obstacles) are built on first use now (`city-lazy.test.ts`), no longer while the module loads; they
 * are built first here so this measures the grid alone, as before.
 */
cityBlockers();
const coldStart = performance.now();
const grid = buildWalkGrid();
const coldMs = performance.now() - coldStart;

/** V26-76: the unit vector a building's front faces, and a point `ahead` of its door, `side` to its right. */
const facing = (p: { ry?: number }) => ({
  x: Math.round(Math.sin(p.ry ?? 0)),
  z: Math.round(Math.cos(p.ry ?? 0)),
});
const ahead = (p: { ry?: number; door: { x: number; z: number } }, dist: number, side = 0) => {
  const f = facing(p);
  return { x: p.door.x + f.x * dist - f.z * side, z: p.door.z + f.z * dist + f.x * side };
};

describe('020 / 019 city walk surface (shared by the API and the web)', () => {
  it('[019:AC-12.2] the plaza start and every door point of §7 are walkable', () => {
    expect(isWalkable(grid, SPAWN.x, SPAWN.z)).toBe(true);
    for (const id of CITY_ITEM_IDS) {
      const d = ITEM_PLANS[id].door;
      expect(isWalkable(grid, d.x, d.z), id).toBe(true);
    }
  });

  it('[019:AC-12.4] a path from the plaza reaches every door, stays on walkable cells and is near the shortest', () => {
    for (const id of CITY_ITEM_IDS) {
      const p = findPath(grid, SPAWN, ITEM_PLANS[id].door);
      expect(p.points.at(-1), id).toEqual(ITEM_PLANS[id].door);
      expect(p.length).toBeLessThanOrEqual(p.grid * 1.2 + 1e-6);
      for (let i = 1; i < p.points.length; i++) {
        const a = p.points[i - 1];
        const b = p.points[i];
        if (!a || !b) continue;
        for (let t = 0; t <= 1; t += 0.05)
          expect(isWalkable(grid, a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)).toBe(true);
      }
    }
  });

  it('[019:AC-12.5] the walkable point nearest the middle of the pond is on the bridge or the path by the pond', () => {
    const p = nearestWalkable(grid, POND.x + 0.6, POND.z + 0.6);
    expect(isWalkable(grid, p.x, p.z)).toBe(true);
    expect(Math.hypot(p.x - POND.x, p.z - POND.z)).toBeLessThan(POND.r + 0.5);
  });

  it('[019:AC-12.7] the plaza → farthest door walk of the 019 / 021 buildings takes 3 – 8 s', () => {
    const town = CITY_ITEM_IDS.filter(
      (id) =>
        !id.startsWith('conv') &&
        id !== 'airport' &&
        id !== 'station' &&
        id !== 'temple' &&
        id !== 'community' &&
        id !== 'farm',
    );
    const longest = Math.max(
      ...town.map((id) => findPath(grid, SPAWN, ITEM_PLANS[id].door).length),
    );
    expect(longest / WALK_SPEED).toBeGreaterThanOrEqual(3);
    expect(longest / WALK_SPEED).toBeLessThanOrEqual(8);
  });

  it('[022:AC-2.8] V26-69: every topic building of the town and the community house is at most 12 s from the plaza', () => {
    for (const id of [...CITY_ITEM_IDS.filter((i) => i.startsWith('conv')), 'community'] as const) {
      const s = findPath(grid, SPAWN, ITEM_PLANS[id].door).length / WALK_SPEED;
      expect(s, `${id} ${s.toFixed(2)} s`).toBeLessThanOrEqual(12);
    }
  });

  it('[020:AC-2.1] positionAt walks a path at the walking speed and stops at its end', () => {
    // two legs of one second each
    const v = WALK_SPEED;
    const path = [
      { x: 0, z: 0 },
      { x: v, z: 0 },
      { x: v, z: v },
    ];
    expect(positionAt(path, 0)).toEqual({ x: 0, z: 0, walking: true, heading: Math.PI / 2 });
    const half = positionAt(path, 1000);
    expect(half.x).toBeCloseTo(v);
    expect(half.z).toBeCloseTo(0);
    const later = positionAt(path, 1500);
    expect(later.z).toBeCloseTo(v / 2);
    expect(later.walking).toBe(true);
    expect(positionAt(path, 5000)).toMatchObject({ x: v, z: v, walking: false });
    expect(positionAt([{ x: 1, z: 2 }], 10)).toMatchObject({ x: 1, z: 2, walking: false });
  });

  it('[020:§7] a map metre is the chibi height; "near" is 3 metres', () => {
    expect(METRE).toBeCloseTo(2.3 * 0.72);
    expect(NEAR_UNITS).toBeCloseTo(3 * METRE);
  });
});

describe('020 messages (REQ-5)', () => {
  it('[020:AC-5.1] counts visible characters: a Hanzi, an accented letter or an emoji is one', () => {
    expect(visibleLength('你好')).toBe(2);
    expect(visibleLength('tiếng')).toBe(5);
    expect(visibleLength('tiếng')).toBe(5);
    expect(visibleLength('😀👍🏽')).toBe(2);
    expect(clampVisible('😀'.repeat(250), CITY_MESSAGE_MAX)).toBe('😀'.repeat(200));
  });

  it('[020:AC-5.1] counting builds the grapheme segmenter at most once, and not at all for blank or plain ASCII text', () => {
    // NFR-1 (2026-12-10 perf): a fresh Intl.Segmenter per call cost > 100 ms on a slow phone when the chat field mounted
    const spy = vi.spyOn(Intl, 'Segmenter');
    try {
      expect(visibleLength('')).toBe(0);
      expect(visibleLength('hello, 2 bạn')).toBe(12);
      expect(visibleLength('abc')).toBe(3);
      const before = spy.mock.calls.length;
      expect(visibleLength('tiếng')).toBe(5);
      expect(visibleLength('你好')).toBe(2);
      expect(spy.mock.calls.length - before).toBeLessThanOrEqual(1);
      expect(visibleLength('😀👍🏽')).toBe(2);
      expect(spy.mock.calls.length - before).toBeLessThanOrEqual(1);
    } finally {
      spy.mockRestore();
    }
  });

  it('[020:AC-5.1] plain ASCII text never asks for the segmenter', () => {
    const spy = vi.spyOn(Intl, 'Segmenter');
    try {
      visibleLength('');
      visibleLength('Xin chao 123');
      expect(spy).not.toHaveBeenCalled();
    } finally {
      spy.mockRestore();
    }
  });

  it('[020:AC-5.2] a message is 1 – 200 visible characters after trimming', () => {
    expect(cityTextSchema.safeParse('   ').success).toBe(false);
    expect(cityTextSchema.safeParse('a'.repeat(201)).success).toBe(false);
    expect(cityTextSchema.safeParse('学'.repeat(200)).success).toBe(true);
    expect(cityTextSchema.parse('  chào  bạn  ')).toBe('chào  bạn');
  });

  it('[020:NFR-5] requests are strict: a walk names only a target, ids are object ids or bots', () => {
    expect(cityMoveBodySchema.safeParse({ cid: 'c1', to: { x: 1, z: 2 } }).success).toBe(true);
    expect(cityMoveBodySchema.safeParse({ cid: 'c1', stop: true }).success).toBe(true);
    expect(cityMoveBodySchema.safeParse({ cid: 'c1', to: { x: 1, z: 2 }, path: [] }).success).toBe(
      false,
    );
    expect(cityMoveBodySchema.safeParse({ cid: 'c1', to: { x: 1e9, z: 0 } }).success).toBe(false);
    expect(cityBlockBodySchema.safeParse({ userId: 'nope' }).success).toBe(false);
    expect(cityStreamQuerySchema.parse({ tab: 't1' })).toMatchObject({ tab: 't1' });
    // V26-96: there is no 2D city any more — a "mode" is an unknown field
    expect(cityStreamQuerySchema.safeParse({ tab: 't1', mode: '2d' }).success).toBe(false);
    expect(cityStreamQuerySchema.safeParse({ tab: '' }).success).toBe(false);
  });
});

describe('020 wording (§7)', () => {
  it('[020:§7] the UI strings are verbatim', () => {
    expect(CITY_TEXT.online(3)).toBe('Đang online: 3');
    expect(CITY_TEXT.invited('Minh Anh')).toBe('Minh Anh muốn trò chuyện với bạn.');
    expect(CITY_TEXT.tooFast(2)).toBe('Bạn gửi tin nhắn quá nhanh. Vui lòng chờ 2 giây.');
    expect(CITY_TEXT.blockConfirm('Bảo Long')).toBe(
      'Chặn Bảo Long? Bạn sẽ không nhận lời mời trò chuyện và không thấy tin nhắn Kênh chung của người này nữa.',
    );
    expect(CITY_TEXT.lost).toBe('Mất kết nối. Đang kết nối lại…');
    expect(CITY_RULES).toHaveLength(5);
    expect(CITY_RULES[3]).toBe('Từ ngữ không phù hợp sẽ tự động được thay bằng ***.');
    expect(Object.values(CITY_ERROR_CODES).every((c) => c.startsWith('CITY_'))).toBe(true);
  });
});

describe('019 town plan (V26-47)', () => {
  const area = (r: Rect) => (r.x1 - r.x0) * (r.z1 - r.z0);
  const games = ['runner', 'quiz', 'soon1', 'soon2', 'soon3'] as const;
  const box = (id: CityItemId) => {
    const p = ITEM_PLANS[id];
    return { x0: p.x - p.w / 2, x1: p.x + p.w / 2, z0: p.z - p.d / 2, z1: p.z + p.d / 2 };
  };
  const overlaps = (a: Rect, b: Rect) => a.x0 < b.x1 && b.x0 < a.x1 && a.z0 < b.z1 && b.z0 < a.z1;
  const inside = (r: Rect, x: number, z: number) =>
    x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;

  it('[019:AC-4.1] the central park covers 2 × 2 blocks around the middle, larger than the lot and every other block', () => {
    expect(PARK_BLOCK).toEqual({ x0: -10, x1: 10, z0: -10, z1: 10 });
    expect(area(PARK_BLOCK)).toBeGreaterThan(area(LOT_BLOCK));
    for (let i = 0; i < X_STREETS.length - 1; i++)
      for (let j = 0; j < Z_STREETS.length - 1; j++) {
        const cell = {
          x0: X_STREETS[i] ?? 0,
          x1: X_STREETS[i + 1] ?? 0,
          z0: Z_STREETS[j] ?? 0,
          z1: Z_STREETS[j + 1] ?? 0,
        };
        expect(area(LOT_BLOCK)).toBeGreaterThan(area(cell));
      }
  });

  it('[019:§7] no street crosses the park or the Khu trò chơi lot', () => {
    for (const s of STREET_SEGMENTS)
      for (let t = s.from; t <= s.to; t += 0.5) {
        const [x, z] = s.axis === 'x' ? [s.at, t] : [t, s.at];
        for (const r of [PARK_BLOCK, LOT_BLOCK])
          expect(x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1, `${s.axis}=${s.at} at ${t}`).toBe(
            false,
          );
      }
  });

  it('[019:AC-4.2] the five games stand together in the lot, the shop outside it on the same street', () => {
    for (const id of games) {
      const b = box(id);
      expect(b.x0 >= LOT.x0 && b.x1 <= LOT.x1 && b.z0 >= LOT.z0 && b.z1 <= LOT.z1, id).toBe(true);
    }
    expect(overlaps(box('store'), LOT_BLOCK)).toBe(false);
    expect(ITEM_PLANS.store.z + ITEM_PLANS.store.d / 2).toBeCloseTo(LOT.z1);
    expect(LOT_GATE.z).toBeCloseTo(LOT.z1);
  });

  it('[021:AC-2.1] V26-74: the lucky number shop stands alone on a block of its own outside the lot, fronting a street', () => {
    // right after the 6 buildings of 019 (022's topic buildings follow it)
    expect(CITY_ITEM_IDS.indexOf('lucky')).toBe(6);
    const lucky = box('lucky');
    expect(overlaps(lucky, LOT_BLOCK)).toBe(false);
    expect(inside(LUCKY_BLOCK, ITEM_PLANS.lucky.x, ITEM_PLANS.lucky.z)).toBe(true);
    expect(
      TOWN_BLOCKS.find((b) => b.r.x0 === LUCKY_BLOCK.x0 && b.r.z0 === LUCKY_BLOCK.z0)?.kind,
    ).toBe('civic');
    // nothing else on its block: no other building of §7, no house
    for (const id of CITY_ITEM_IDS)
      if (id !== 'lucky') expect(overlaps(box(id), LUCKY_BLOCK), id).toBe(false);
    for (const h of TOWN_DECOR.houses)
      expect(inside(LUCKY_BLOCK, h.x, h.z), `house ${h.x},${h.z}`).toBe(false);
    // larger than the shop it was (2.5 × 3), its door on the sidewalk of the street it faces
    expect(ITEM_PLANS.lucky.w * ITEM_PLANS.lucky.d).toBeGreaterThanOrEqual(20);
    expect(onStreet(ITEM_PLANS.lucky.door.x, ITEM_PLANS.lucky.door.z)).toBe(true);
  });

  it('[022:AC-2.1] V26-69: the 7 topic buildings are spread over the town, one block each, round the park; topic 8 / 9 in the outskirts', () => {
    const conv = CITY_ITEM_IDS.filter((id) => id.startsWith('conv'));
    expect(conv).toEqual(['conv1', 'conv2', 'conv3', 'conv4', 'conv5', 'conv6', 'conv7']);
    // #8 – #17 of §7, then V26-69's community house (#18) last
    expect(CITY_ITEM_IDS.slice(-12)).toEqual([
      ...conv,
      'airport',
      'station',
      'temple',
      'community',
      'farm',
    ]);
    const blockOf = (id: CityItemId) =>
      TOWN_BLOCKS.find((b) => inside(b.r, ITEM_PLANS[id].x, ITEM_PLANS[id].z));
    const blocks = new Set(conv.map((id) => blockOf(id)));
    expect(blocks.size).toBe(7);
    for (const id of conv) {
      // V26-70 / V26-71: every topic building has its own 2 × 2 blocks
      expect(blockOf(id)?.kind, id).toBe('topic');
      expect(blockOf(id)?.r, id).toEqual(TOPIC_BLOCKS[id as TopicBuildingId]);
      expect(overlaps(box(id), PARK_BLOCK), id).toBe(false);
      expect(overlaps(box(id), LOT_BLOCK), id).toBe(false);
      expect(overlaps(box(id), COMMUNITY_BLOCK), id).toBe(false);
      const door = ITEM_PLANS[id].door;
      expect(inside(TOPIC_BLOCKS[id as TopicBuildingId], door.x, door.z), id).toBe(true);
    }
    // round the park: at least 6 of the 8 compass directions seen from the plaza
    const octants = new Set(
      conv.map(
        (id) => Math.round(Math.atan2(ITEM_PLANS[id].z, ITEM_PLANS[id].x) / (Math.PI / 4)) & 7,
      ),
    );
    expect(octants.size).toBeGreaterThanOrEqual(6);
    // no two topic buildings are neighbours: doors ≥ 8 map metres apart
    for (const a of conv)
      for (const b of conv)
        if (a < b) {
          const da = ITEM_PLANS[a].door;
          const db = ITEM_PLANS[b].door;
          expect(Math.hypot(da.x - db.x, da.z - db.z), `${a}/${b}`).toBeGreaterThanOrEqual(
            8 * METRE,
          );
        }
    // a stored 023 "Đi tới" Phố giao tiếp walks to Khách sạn
    expect(destinationPoint(grid, 'talk')).toEqual(ITEM_PLANS.conv2.door);
  });

  it('[019:§7] V26-69: the community house takes 2 × 2 blocks east of the park; no street crosses them, its forecourt is walkable', () => {
    expect(COMMUNITY_BLOCK.x0).toBe(PARK_BLOCK.x1);
    for (const seg of STREET_SEGMENTS) {
      const mid = (seg.from + seg.to) / 2;
      const [x, z] = seg.axis === 'x' ? [seg.at, mid] : [mid, seg.at];
      expect(
        x > COMMUNITY_BLOCK.x0 &&
          x < COMMUNITY_BLOCK.x1 &&
          z > COMMUNITY_BLOCK.z0 &&
          z < COMMUNITY_BLOCK.z1,
        `${seg.axis}=${seg.at}`,
      ).toBe(false);
    }
    const c = ITEM_PLANS.community;
    // with the topic landmarks (V26-70 / V26-71), the largest buildings of the town
    const big = ['community', ...TOPIC_BUILDING_IDS] as CityItemId[];
    for (const a of big)
      for (const id of CITY_ITEM_IDS)
        if (!big.includes(id) && inside(TOWN, ITEM_PLANS[id].x, ITEM_PLANS[id].z))
          expect(ITEM_PLANS[a].w * ITEM_PLANS[a].d, `${a}>${id}`).toBeGreaterThan(
            2 * ITEM_PLANS[id].w * ITEM_PLANS[id].d,
          );
    expect(isWalkable(grid, c.door.x, c.door.z)).toBe(true);
    expect(isWalkable(grid, c.x, c.z)).toBe(false);
    // the forecourt between the steps and street z = 10 is walkable on both sides of the fountain
    for (const side of [-2.2, 2.2]) {
      const q = ahead(c, 3, side);
      expect(isWalkable(grid, q.x, q.z), `${q.x},${q.z}`).toBe(true);
    }
  });

  it('[019:§7] V26-69: civic places replace whole blocks of houses and keep clear of every building of §7', () => {
    const kinds = new Set<string>(CIVIC_LAYOUTS.map((c) => c.kind));
    for (const k of [
      'community',
      'clock',
      'garden',
      'playground',
      'court',
      'busdepot',
      'parking',
      'library',
      'school',
      'fire',
      'police',
      'busstop',
      'hospital',
      'farm',
      'restaurant',
      'hotel',
      'market',
      'cafe',
      'transit',
      'bank',
    ])
      expect(kinds.has(k), k).toBe(true);
    const court: Record<string, CityItemId> = {
      restaurant: 'conv1',
      hotel: 'conv2',
      market: 'conv3',
      cafe: 'conv4',
      transit: 'conv5',
      hospital: 'conv6',
      bank: 'conv7',
      community: 'community',
      farm: 'farm',
      lucky: 'lucky',
    };
    for (const c of CIVIC_LAYOUTS) {
      // V26-70: the farm is the east outskirts
      const area = c.kind === 'farm' ? EAST_OUTSKIRTS : TOWN;
      expect(c.kind === 'farm' ? c.r : null).toEqual(c.kind === 'farm' ? EAST_OUTSKIRTS : null);
      if (c.kind !== 'farm')
        expect(inside(area, c.r.x0, c.r.z0) && inside(area, c.r.x1, c.r.z1), c.kind).toBe(true);
      // no house stands on a civic place
      for (const h of TOWN_DECOR.houses)
        expect(
          overlaps(
            { x0: h.x - h.w / 2, x1: h.x + h.w / 2, z0: h.z - h.d / 2, z1: h.z + h.d / 2 },
            c.r,
          ),
          c.kind,
        ).toBe(false);
      for (const id of CITY_ITEM_IDS)
        if (court[c.kind] !== id) expect(overlaps(box(id), c.r), `${c.kind}/${id}`).toBe(false);
      // every solid part is an obstacle
      for (const b of c.boxes)
        expect(isWalkable(grid, b.x, b.z), `${c.kind}:${b.part}`).toBe(false);
      for (const d of c.discs)
        expect(isWalkable(grid, d.x, d.z), `${c.kind}:${d.part}`).toBe(false);
    }
    // civic places never overlap each other
    for (const a of CIVIC_LAYOUTS)
      for (const b of CIVIC_LAYOUTS)
        if (a !== b) expect(overlaps(a.r, b.r), `${a.kind}/${b.kind}`).toBe(false);
    // the map still has plenty of houses
    expect(TOWN_DECOR.houses.length).toBeGreaterThanOrEqual(16);
    // V26-74: + the lucky number shop's block
    expect(TOWN_BLOCKS.filter((b) => b.kind === 'civic').length).toBe(12);
  });

  it('[019:AC-4.2] no two buildings overlap and every door point is on the lot paving or a sidewalk', () => {
    for (const a of CITY_ITEM_IDS)
      for (const b of CITY_ITEM_IDS)
        if (a < b) expect(overlaps(box(a), box(b)), `${a}/${b}`).toBe(false);
    for (const id of CITY_ITEM_IDS) {
      const d = ITEM_PLANS[id].door;
      // 022 V26-57: the outskirts doors stand on the forecourt road's sidewalk; V26-69: the community house's on its forecourt
      expect(
        onLotPaving(d.x, d.z) ||
          onStreet(d.x, d.z) ||
          onOutRoad(d.x, d.z) ||
          onTemplePath(d.x, d.z) ||
          (id === 'community' && inside(COMMUNITY_BLOCK, d.x, d.z)) ||
          // V26-70: the hospital's on its forecourt, the farm's on the yard in front of the barn
          (id.startsWith('conv') && inside(TOPIC_BLOCKS[id as TopicBuildingId], d.x, d.z)) ||
          (id === 'farm' && inside(EAST_OUTSKIRTS, d.x, d.z)),
        id,
      ).toBe(true);
    }
  });

  it('[019:AC-12.2] the start point is on the plaza in the middle of the park', () => {
    expect(Math.hypot(SPAWN.x - PLAZA.x, SPAWN.z - PLAZA.z)).toBeLessThan(PLAZA.r);
    expect(Math.hypot(SPAWN.x - PLAZA.x, SPAWN.z - PLAZA.z)).toBeGreaterThan(FOUNTAIN_R);
    expect([PLAZA.x, PLAZA.z]).toEqual([0, 0]);
  });

  it('[019:§7] park paths, the bridge, the lawn, the courtyard and the gate are walkable; pond, gazebo and carousel are not', () => {
    const bridge = {
      x: Math.cos(Math.PI / 4) * PARK_PATHS.ring,
      z: Math.sin(Math.PI / 4) * PARK_PATHS.ring,
    };
    for (const [x, z] of [
      [0, -6],
      [6, 0],
      [bridge.x, bridge.z],
      [5, -5],
      [-4.1, -4.1],
      [8, -14],
      [LOT_GATE.x, LOT.z1 - 0.1],
      [4, -16],
      [-3.2, 2.4],
    ] as const)
      expect(isWalkable(grid, x, z), `${x},${z}`).toBe(true);
    for (const [x, z] of [
      [POND.x + 0.8, POND.z + 0.8],
      [GAZEBO.x, GAZEBO.z],
      [CAROUSEL.x, CAROUSEL.z],
      [ITEM_PLANS.runner.x, ITEM_PLANS.runner.z],
      [LOT.x0 + 0.5, LOT.z1 - 0.5],
    ] as const)
      expect(isWalkable(grid, x, z), `${x},${z}`).toBe(false);
  });

  it('[019:§7] every walkable cell is reachable from the start (no isolated piece)', () => {
    const n = grid.n;
    const seen = new Uint8Array(n * n);
    const start =
      Math.floor((SPAWN.z + WALK_EDGE) / CELL) * n + Math.floor((SPAWN.x + WALK_EDGE) / CELL);
    const stack = [start];
    seen[start] = 1;
    while (stack.length) {
      const c = stack.pop() ?? 0;
      for (const d of [1, -1, n, -n]) {
        const m = c + d;
        if (m >= 0 && m < n * n && grid.ok[m] && !seen[m]) {
          seen[m] = 1;
          stack.push(m);
        }
      }
    }
    let lonely = 0;
    for (let c = 0; c < n * n; c++) if (grid.ok[c] && !seen[c]) lonely++;
    expect(lonely).toBe(0);
  });
});

describe('019 map up to the forest edge, walk anywhere on the ground (V26-48)', () => {
  const houses = TOWN_DECOR.houses;

  it('[019:AC-4.1] a meadow ≥ 6 m wide surrounds the town, a forest belt ≥ 4 m deep surrounds the map', () => {
    expect(TOWN.x0 - MAP.x0).toBeGreaterThanOrEqual(6 * METRE);
    expect(MAP.x1 - TOWN.x1).toBeGreaterThanOrEqual(6 * METRE);
    expect(TOWN.z0 - MAP.z0).toBeGreaterThanOrEqual(6 * METRE);
    expect(MAP.z1 - TOWN.z1).toBeGreaterThanOrEqual(6 * METRE);
    expect(FOREST_DEPTH).toBeGreaterThanOrEqual(4 * METRE);
    expect(WALK_EDGE).toBeGreaterThanOrEqual(Math.max(-MAP.x0, MAP.x1, -MAP.z0, MAP.z1));
  });

  it('[019:AC-4.1] at least 16 houses of at least 8 styles, neighbours in a row never alike, none on a §7 building', () => {
    expect(houses.length).toBeGreaterThanOrEqual(16);
    expect(new Set(houses.map((h) => h.style)).size).toBeGreaterThanOrEqual(8);
    for (let i = 1; i < houses.length; i++) {
      const a = houses[i - 1];
      const b = houses[i];
      if (
        a &&
        b &&
        a.front === b.front &&
        a.z === b.z &&
        Math.abs(b.x - b.w / 2 - (a.x + a.w / 2)) < 0.2
      )
        expect(a.style, `${a.x},${a.z}`).not.toBe(b.style);
    }
    for (const h of houses)
      for (const p of Object.values(ITEM_PLANS))
        expect(
          Math.abs(h.x - p.x) < (h.w + p.w) / 2 && Math.abs(h.z - p.z) < (h.d + p.d) / 2,
          `${h.x},${h.z}`,
        ).toBe(false);
  });

  it('[019:AC-12.4] the ground is walkable up to the forest edge: streets, park lawns, back yards, the meadow', () => {
    // the park lawn, the outer streets, the meadow near each side of the forest edge
    for (const [x, z] of [
      [-3.2, 2.4],
      [3.5, 2.0],
      [40, 0],
      [0, 41],
      [MAP.x0 + 0.6, 0],
      [MAP.x1 - 0.6, 5],
      [3, MAP.z0 + 0.6],
      // 024: the temple backs onto the south edge at x −10.4 … 2.2 — the meadow west of it
      [-16, MAP.z1 - 0.6],
    ] as const)
      expect(isWalkable(grid, x, z), `${x},${z}`).toBe(true);
    // most house blocks have a walkable back yard between their two rows
    const blocks = TOWN_BLOCKS.filter(
      (b) =>
        b.kind === 'houses' &&
        !TOWN_DECOR.gardens.some((g) => g.x0 === b.r.x0 + 1.9 && g.z0 === b.r.z0 + 1.9),
    );
    const withYard = blocks.filter((b) => {
      const z = (b.r.z0 + b.r.z1) / 2;
      for (let x = b.r.x0 + 2.2; x < b.r.x1 - 2.2; x += 0.2)
        if (isWalkable(grid, x, z)) return true;
      return false;
    });
    expect(withYard.length / blocks.length).toBeGreaterThanOrEqual(0.8);
  });

  it('[019:AC-12.4] buildings, the fountain, water, trees, beds, hedges, fences, furniture and the forest are not walkable', () => {
    const blocked: [number, number, string][] = [
      [PLAZA.x, PLAZA.z, 'fountain'],
      [POND.x + 0.8, POND.z + 0.8, 'pond'],
      [MAP.x0 - 1, 0, 'forest west'],
      [0, MAP.z1 + 1, 'forest south'],
      ...houses.map((h): [number, number, string] => [h.x, h.z, `house ${h.style}`]),
      ...TOWN_DECOR.trees.map((t): [number, number, string] => [t.x, t.z, `tree ${t.kind}`]),
      ...TOWN_DECOR.beds.map((b): [number, number, string] => [b.x, b.z, 'bed']),
      ...TOWN_DECOR.hedges.map((h): [number, number, string] => [h.x, h.z, 'hedge']),
      ...TOWN_DECOR.fences.map((f): [number, number, string] => [
        (f.ax + f.bx) / 2,
        (f.az + f.bz) / 2,
        'fence',
      ]),
      ...allFurniture().map((f): [number, number, string] => [f.x, f.z, f.kind]),
    ];
    for (const [x, z, what] of blocked)
      expect(isWalkable(grid, x, z), `${what} ${x},${z}`).toBe(false);
    expect(cityBlockers().length).toBeGreaterThan(houses.length + TOWN_DECOR.trees.length);
  });

  it('[019:AC-12.4] the park is entered through its entrances, the hedge between them is not walkable', () => {
    const e = PARK_IN - 0.25;
    for (const [x, z] of [
      [0, -e],
      [0, e],
      [-e, 0],
      [e, 0],
    ] as const)
      expect(isWalkable(grid, x, z), `entrance ${x},${z}`).toBe(true);
    for (const [x, z] of [
      [-4, -e],
      [4, e],
      [-e, 4],
      [e, 3],
    ] as const)
      expect(isWalkable(grid, x, z), `hedge ${x},${z}`).toBe(false);
  });

  it('[019:AC-12.5] the walkable point nearest a point in the forest is on the meadow at the forest edge', () => {
    const p = nearestWalkable(grid, MAP.x0 - 3, 4);
    expect(p.x).toBeGreaterThanOrEqual(MAP.x0);
    expect(p.x).toBeLessThan(MAP.x0 + 0.8);
    const q = nearestWalkable(grid, 2, MAP.z1 + 5);
    expect(q.z).toBeLessThanOrEqual(MAP.z1);
    expect(q.z).toBeGreaterThan(MAP.z1 - 0.8);
  });

  it('[019:AC-14.2] [021:AC-2.5] [022:AC-2.6] [022:AC-24.2] [024:AC-3.1] the "Chỉ đường" destinations are walkable points in order (V26-69: topic buildings + community house)', () => {
    expect(DESTINATION_IDS).toEqual([
      'gate',
      'store',
      'plaza',
      'bridge',
      'gazebo',
      'lucky',
      'talk',
      'airport',
      'station',
      'temple',
      'conv1',
      'conv2',
      'conv3',
      'conv4',
      'conv5',
      'conv6',
      'conv7',
      'community',
      'farm',
      'park',
    ]);
    // V26-90: "Công viên" (the group of the park's places) walks to the plaza
    expect(destinationPoint(grid, 'park')).toEqual({ x: SPAWN.x, z: SPAWN.z });
    // V26-69: a topic row / "Nhà sinh hoạt cộng đồng" walks to that building's door point
    for (const id of ['conv1', 'conv4', 'conv6', 'conv7', 'community', 'farm'] as const)
      expect(destinationPoint(grid, id)).toEqual(ITEM_PLANS[id].door);
    // 024 AC-3.2: row #10 walks to the door point of "Chùa"
    expect(destinationPoint(grid, 'temple')).toEqual(ITEM_PLANS.temple.door);
    // 022 REQ-24: rows #8 / #9 walk to the door points of "Sân bay" / "Ga tàu" (building destinations)
    expect(destinationPoint(grid, 'airport')).toEqual(ITEM_PLANS.airport.door);
    expect(destinationPoint(grid, 'station')).toEqual(ITEM_PLANS.station.door);
    for (const id of DESTINATION_IDS) {
      const p = destinationPoint(grid, id);
      expect(isWalkable(grid, p.x, p.z), id).toBe(true);
    }
    // the building destinations ("Cửa hàng", 021 "Số may mắn"): their door points
    expect(destinationPoint(grid, 'store')).toEqual(ITEM_PLANS.store.door);
    expect(destinationPoint(grid, 'lucky')).toEqual(ITEM_PLANS.lucky.door);
    expect(destinationPoint(grid, 'plaza')).toEqual({ x: SPAWN.x, z: SPAWN.z });
    const bridge = destinationPoint(grid, 'bridge');
    expect(Math.hypot(bridge.x - POND.x, bridge.z - POND.z)).toBeLessThan(POND.r);
    const gazebo = destinationPoint(grid, 'gazebo');
    expect(Math.hypot(gazebo.x - GAZEBO.x, gazebo.z - GAZEBO.z)).toBeLessThan(GAZEBO.r + 0.8);
    expect(destinationPoint(grid, 'gate')).toEqual({ x: LOT_GATE.x, z: LOT_GATE.z });
  });

  it('[019:NFR-2] the longest walk of the map — one corner of the meadow to the opposite one — is found fast', () => {
    const a = nearestWalkable(grid, MAP.x0 + 1, MAP.z0 + 1);
    const b = nearestWalkable(grid, MAP.x1 - 1, MAP.z1 - 1);
    findPath(grid, SPAWN, ITEM_PLANS.soon2.door); // warm the search buffers
    const t0 = performance.now();
    const p = findPath(grid, a, b);
    const ms = performance.now() - t0;
    expect(p.points.at(-1)).toEqual(b);
    expect(p.length).toBeLessThanOrEqual(p.grid * 1.2 + 1e-6);
    expect(ms).toBeLessThan(300);
    const across = findPath(
      grid,
      nearestWalkable(grid, MAP.x0 + 1, 0),
      nearestWalkable(grid, MAP.x1 - 1, 0),
    );
    expect(across.length).toBeLessThanOrEqual(across.grid * 1.2 + 1e-6);
  });
});

describe('022 outskirts: barrier forest, "Sân bay", "Ga tàu" (V26-57)', () => {
  const insideRect = (r: Rect, x: number, z: number) =>
    x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
  const centre = (r: Rect) => ({ x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2 });

  it('[022:AC-23.1] the outskirts lie south of the town beyond a barrier forest ≥ 4 m deep crossed by one road; the map grew around them', () => {
    // the old meadow (≥ 6 m) stays between the town and the barrier; the barrier spans the map's whole width
    expect(BARRIER.z0 - TOWN.z1).toBeGreaterThanOrEqual(6 * METRE);
    expect(BARRIER.z1 - BARRIER.z0).toBeGreaterThanOrEqual(4 * METRE);
    // 024 V26-67 (AC-2.7): west of the meadow the map now holds the west forest strip and the west outskirts
    expect(BARRIER.x0).toBeLessThanOrEqual(WEST_BARRIER.x1);
    // V26-70: east of the meadow, the east forest strip and the east outskirts
    expect(BARRIER.x1).toBeGreaterThanOrEqual(EAST_BARRIER.x0);
    expect(OUTSKIRTS.z0).toBeGreaterThanOrEqual(BARRIER.z1);
    expect(MAP.z1).toBeGreaterThanOrEqual(OUTSKIRTS.z1);
    expect(WALK_EDGE).toBeGreaterThanOrEqual(MAP.z1);
    // exactly one corridor through the barrier: the road at x = 0
    const mid = (BARRIER.z0 + BARRIER.z1) / 2;
    expect(isWalkable(grid, OUT_ROAD_X, mid)).toBe(true);
    expect(isWalkable(grid, OUT_ROAD_X + STREET_HALF - 0.4, mid)).toBe(true);
    for (const x of [-40, -20, -8, -3, 3, 8, 20, 40])
      expect(isWalkable(grid, x, mid), `barrier at x=${x}`).toBe(false);
    // the forest edge surrounds the extended map: beyond MAP nothing is walkable, inside it the grass is
    expect(isWalkable(grid, 0, MAP.z1 + 1)).toBe(false);
    expect(isWalkable(grid, OUTSKIRTS.x0 - 1, OUTSKIRTS.z0 + 5)).toBe(false);
    expect(isWalkable(grid, OUTSKIRTS.x0 + 0.8, OUTSKIRTS.z0 + 5)).toBe(true);
    expect(isWalkable(grid, OUTSKIRTS.x1 - 0.8, OUTSKIRTS.z0 + 5)).toBe(true);
    expect(isWalkable(grid, OUTSKIRTS.x1 + 1, OUTSKIRTS.z0 + 5)).toBe(false);
    // a tap in the barrier away from the road lands on walkable ground outside the barrier (AC-23.5)
    const p = nearestWalkable(grid, 10, mid);
    expect(insideRect(BARRIER, p.x, p.z) && Math.abs(p.x) > STREET_HALF).toBe(false);
  });

  it('[022:AC-23.3] the two doors stand on the forecourt road ≥ 12 m apart, fronts facing +z like every building', () => {
    const a = ITEM_PLANS.airport;
    const s = ITEM_PLANS.station;
    expect(Math.hypot(a.door.x - s.door.x, a.door.z - s.door.z)).toBeGreaterThanOrEqual(12 * METRE);
    for (const p of [a, s]) {
      expect(p.door.z).toBeGreaterThan(p.z + p.d / 2); // the door point is in front of the +z face
      expect(onOutRoad(p.door.x, p.door.z)).toBe(true);
      expect(insideRect(OUTSKIRTS, p.x, p.z)).toBe(true);
      expect(isWalkable(grid, p.door.x, p.door.z)).toBe(true);
    }
    // the station is west of the road and the tracks, the airport east with its airside
    expect(s.x).toBeLessThan(0);
    expect(a.x).toBeGreaterThan(0);
    expect(TRACKS.x1).toBeLessThan(s.x - s.w / 2);
    expect(AIRSIDE.x0).toBeGreaterThan(OUT_ROAD_X + STREET_HALF);
  });

  it('[022:AC-23.4] roads, grass, forecourts and the level crossing are walkable; runway, taxiway, apron, tracks, platform, plane, train, tower and fences are not', () => {
    for (const [x, z, what] of [
      [OUT_ROAD_X, TOWN.z1 + 4, 'road over the meadow'],
      [OUT_ROAD_X, BARRIER.z1 + 1, 'road out of the barrier'],
      [-15, 70, 'outskirts grass'],
      [ITEM_PLANS.airport.door.x, ITEM_PLANS.airport.door.z, 'terminal forecourt'],
      [ITEM_PLANS.station.door.x, ITEM_PLANS.station.door.z, 'station forecourt'],
      [centre(CROSSING).x, centre(CROSSING).z, 'level crossing'],
      [centre(CAR_PARK).x, centre(CAR_PARK).z, 'car park beyond the tracks'],
    ] as const)
      expect(isWalkable(grid, x, z), what).toBe(true);
    for (const [x, z, what] of [
      [centre(RUNWAY).x, centre(RUNWAY).z, 'runway'],
      [centre(TAXIWAY).x, centre(TAXIWAY).z, 'taxiway'],
      [centre(APRON).x, centre(APRON).z, 'apron'],
      ...PLANE_PARKS.map((p, i): [number, number, string] => [p.x, p.z, `plane ${i + 1}`]),
      [(TRACKS.x0 + TRACKS.x1) / 2, CROSSING.z1 + 3, 'tracks south of the crossing'],
      [(TRACKS.x0 + TRACKS.x1) / 2, CROSSING.z0 - 1.5, 'tracks north of the crossing'],
      [centre(PLATFORM).x, centre(PLATFORM).z, 'platform'],
      [TRAIN.x, TRAIN.z, 'train'],
      [TOWER.x, TOWER.z, 'tower'],
      [AIRSIDE.x0, (AIRSIDE.z0 + AIRSIDE.z1) / 2, 'fence west'],
      [(AIRSIDE.x0 + AIRSIDE.x1) / 2, AIRSIDE.z0, 'fence north'],
    ] as const)
      expect(isWalkable(grid, x, z), what).toBe(false);
    // the tracks are crossed only at the level crossing: the way from the station door to the car park
    const park = nearestWalkable(grid, centre(CAR_PARK).x, centre(CAR_PARK).z);
    const path = findPath(grid, ITEM_PLANS.station.door, park);
    expect(path.points.at(-1)?.x).toBeLessThan(TRACKS.x0);
    for (let i = 1; i < path.points.length; i++) {
      const a = path.points[i - 1];
      const b = path.points[i];
      if (!a || !b) continue;
      for (let t = 0; t <= 1; t += 0.02) {
        const x = a.x + (b.x - a.x) * t;
        const z = a.z + (b.z - a.z) * t;
        if (x >= TRACKS.x0 && x <= TRACKS.x1)
          expect(
            z >= CROSSING.z0 && z <= CROSSING.z1,
            `crossing the tracks at ${x.toFixed(1)},${z.toFixed(1)}`,
          ).toBe(true);
      }
    }
  });

  it('[022:AC-23.5] a tap on the runway or the tracks walks to the nearest walkable point, never onto them', () => {
    const r = nearestWalkable(grid, centre(RUNWAY).x, centre(RUNWAY).z);
    expect(isWalkable(grid, r.x, r.z)).toBe(true);
    expect(insideRect(RUNWAY, r.x, r.z)).toBe(false);
    const t = nearestWalkable(grid, (TRACKS.x0 + TRACKS.x1) / 2, CROSSING.z1 + 6);
    expect(isWalkable(grid, t.x, t.z)).toBe(true);
    expect(insideRect(TRACKS, t.x, t.z) && !insideRect(CROSSING, t.x, t.z)).toBe(false);
  });

  it('[019:AC-12.7] [022:AC-23.6] the outskirts walks keep ≥ 0.5 s of their 15 s for the tap and the start of the walk (019 TC-069)', () => {
    for (const id of ['airport', 'station'] as const) {
      const seconds = findPath(grid, SPAWN, ITEM_PLANS[id].door).length / WALK_SPEED;
      expect(seconds, `${id}: ${seconds.toFixed(2)} s`).toBeLessThanOrEqual(14.5);
      expect(seconds, `${id}: ${seconds.toFixed(2)} s`).toBeGreaterThanOrEqual(10.5);
    }
  });

  it('[022:AC-23.6] the plaza → "Sân bay" and → "Ga tàu" walks each take 10 – 15 s at the walking speed, ≤ 1.2 × the shortest', () => {
    for (const id of ['airport', 'station'] as const) {
      const p = findPath(grid, SPAWN, ITEM_PLANS[id].door);
      expect(p.points.at(-1)).toEqual(ITEM_PLANS[id].door);
      expect(p.length).toBeLessThanOrEqual(p.grid * 1.2 + 1e-6);
      const seconds = p.length / WALK_SPEED;
      expect(seconds, `${id}: ${seconds.toFixed(2)} s`).toBeGreaterThanOrEqual(10);
      expect(seconds, `${id}: ${seconds.toFixed(2)} s`).toBeLessThanOrEqual(15);
    }
  });

  it('[022:AC-23.2] [022:AC-23.3] [022:AC-23.8] runway ≥ 24 × 3 m, tracks ≥ 20 m into both forests, platform ≥ 10 m, three planes parked on the apron', () => {
    expect(RUNWAY.x1 - RUNWAY.x0).toBeGreaterThanOrEqual(24 * METRE);
    expect(RUNWAY.z1 - RUNWAY.z0).toBeGreaterThanOrEqual(3 * METRE);
    expect(TRACKS.z1 - TRACKS.z0).toBeGreaterThanOrEqual(20 * METRE);
    expect(TRACKS.z0).toBeLessThan(BARRIER.z1); // into the barrier forest
    expect(TRACKS.z1).toBeGreaterThan(MAP.z1); // into the outer forest belt
    // V26-107 (022 NFR-17): the map grew north, so the tracks run 6 units into the belt (a cutting keeps them in view)
    expect(TRACKS.z1).toBeGreaterThanOrEqual(MAP.z1 + 6);
    expect(PLATFORM.z1 - PLATFORM.z0).toBeGreaterThanOrEqual(10 * METRE);
    expect(PLANE_LENGTH).toBeGreaterThanOrEqual(6 * METRE);
    for (const r of [RUNWAY, TAXIWAY, APRON])
      expect(
        insideRect(AIRSIDE, r.x0, r.z0) && insideRect(AIRSIDE, r.x1, r.z1),
        'inside the fence',
      ).toBe(true);
    // three parked planes on the apron (never on the runway or walkable ground), a wingspan apart
    expect(PLANE_PARKS).toHaveLength(3);
    for (const p of PLANE_PARKS) {
      expect(insideRect(APRON, p.x, p.z), `plane at ${p.x},${p.z}`).toBe(true);
      expect(insideRect(RUNWAY, p.x, p.z)).toBe(false);
      expect(isWalkable(grid, p.x, p.z)).toBe(false);
    }
    for (let i = 1; i < PLANE_PARKS.length; i++)
      expect(
        Math.abs((PLANE_PARKS[i]?.x ?? 0) - (PLANE_PARKS[i - 1]?.x ?? 0)),
      ).toBeGreaterThanOrEqual(9);
  });
});

describe('024 the temple alone in the west outskirts (#17 "Chùa", V26-67)', () => {
  const t = ITEM_PLANS.temple;
  const inside = (r: Rect, x: number, z: number) =>
    x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
  const apart = (a: Rect, b: Rect) => a.x1 < b.x0 || a.x0 > b.x1 || a.z1 < b.z0 || a.z0 > b.z1;
  const rectOfPlan = (p: { x: number; z: number; w: number; d: number }): Rect => ({
    x0: p.x - p.w / 2,
    x1: p.x + p.w / 2,
    z0: p.z - p.d / 2,
    z1: p.z + p.d / 2,
  });

  it('[024:AC-2.1] the west outskirts lie west of the town beyond a forest strip, apart from the airport / station outskirts', () => {
    expect(WEST_BARRIER.x1).toBeLessThanOrEqual(TOWN.x0 - 6 * METRE);
    expect(WEST_BARRIER.x1 - WEST_BARRIER.x0).toBeGreaterThanOrEqual(4 * METRE);
    expect(WEST_OUTSKIRTS.x1).toBeLessThanOrEqual(WEST_BARRIER.x0);
    // the strip runs from the north strip (V26-107) to the map's south edge, so the outskirts never meet
    expect(WEST_BARRIER.z0).toBeLessThanOrEqual(NORTH_BARRIER.z1);
    expect(WEST_BARRIER.z1).toBeGreaterThanOrEqual(MAP.z1);
    expect(apart(WEST_OUTSKIRTS, OUTSKIRTS)).toBe(true);
    // the rest of the strip west of the forest (outside the zone) is forest too
    for (const z of [WEST_OUTSKIRTS.z0 - 3, WEST_OUTSKIRTS.z1 + 3, MAP.z1 - 2])
      expect(isWalkable(grid, (WEST_OUTSKIRTS.x0 + WEST_OUTSKIRTS.x1) / 2, z), `woods z=${z}`).toBe(
        false,
      );
  });

  it('[024:AC-2.1] one compound 22 – 26 m wide and 14 – 18 m deep, alone in the zone, door ≥ 30 m from "Sân bay" and "Ga tàu"', () => {
    const box = rectOfPlan(t);
    expect(inside(WEST_OUTSKIRTS, box.x0, box.z0) && inside(WEST_OUTSKIRTS, box.x1, box.z1)).toBe(
      true,
    );
    // the gate faces the road (east, +x): width along z, depth along x
    expect(t.d).toBeGreaterThanOrEqual(22 * METRE);
    expect(t.d).toBeLessThanOrEqual(26 * METRE);
    expect(t.w).toBeGreaterThanOrEqual(14 * METRE);
    expect(t.w).toBeLessThanOrEqual(18 * METRE);
    expect(t.door.x).toBeGreaterThan(box.x1);
    expect(t.door.z).toBeCloseTo(t.z, 5);
    for (const id of ['airport', 'station'] as const) {
      const d = ITEM_PLANS[id].door;
      expect(Math.hypot(t.door.x - d.x, t.door.z - d.z), id).toBeGreaterThanOrEqual(30 * METRE);
    }
    for (const id of CITY_ITEM_IDS) {
      if (id === 'temple') continue;
      const p = ITEM_PLANS[id];
      expect(inside(WEST_OUTSKIRTS, p.x, p.z), id).toBe(false);
    }
    expect(isWalkable(grid, t.door.x, t.door.z)).toBe(true);
    expect(isWalkable(grid, t.x, t.z)).toBe(false);
  });

  it('[024:AC-2.2] "Đường lên chùa" runs from the west end of street z = 0 through the forest strip to the door, the only way in', () => {
    const mid = (TEMPLE_PATH.z0 + TEMPLE_PATH.z1) / 2;
    expect(Z_STREETS).toContain(mid);
    expect(TEMPLE_PATH.x1).toBeGreaterThanOrEqual(TOWN.x0);
    expect(TEMPLE_PATH.x0).toBeLessThanOrEqual(t.door.x);
    expect(onTemplePath(t.door.x, t.door.z)).toBe(true);
    for (let x = TEMPLE_PATH.x0 + 0.3; x < TEMPLE_PATH.x1 - 0.3; x += 0.5)
      expect(isWalkable(grid, x, mid), `path at x=${x}`).toBe(true);
    // every walkable cell of the forest strip lies on the path
    for (let z = WEST_BARRIER.z0 + 0.2; z < WEST_BARRIER.z1; z += CELL)
      for (let x = WEST_BARRIER.x0 + 0.2; x < WEST_BARRIER.x1; x += CELL)
        if (isWalkable(grid, x, z)) expect(onTemplePath(x, z), `strip ${x},${z}`).toBe(true);
    const p = findPath(grid, SPAWN, t.door);
    expect(p.points.at(-1)).toEqual(t.door);
    expect(p.length).toBeLessThanOrEqual(p.grid * 1.2 + 1e-6);
    const seconds = p.length / WALK_SPEED;
    expect(seconds, `${seconds.toFixed(2)} s`).toBeGreaterThanOrEqual(10);
    expect(seconds, `${seconds.toFixed(2)} s`).toBeLessThanOrEqual(18);
  });

  it('[024:AC-2.7] the map holds the town and both outskirts; the walk grid covers it', () => {
    for (const r of [TOWN, OUTSKIRTS, WEST_OUTSKIRTS, WEST_BARRIER])
      expect(inside(MAP, r.x0, r.z0) && inside(MAP, r.x1, r.z1)).toBe(true);
    expect(WALK_EDGE).toBeGreaterThanOrEqual(Math.max(-MAP.x0, MAP.x1, -MAP.z0, MAP.z1));
    // the grass of the zone around the compound is walkable (behind it too)
    expect(isWalkable(grid, WEST_OUTSKIRTS.x0 + 1, t.z)).toBe(true);
  });
});

describe('020 stream / move coordinates cover the whole map (outskirts included)', () => {
  it('[020:AC-1.3] [020:AC-2.1] [024:AC-2.5] every door point is accepted as a start point and as a walk target', () => {
    for (const id of CITY_ITEM_IDS) {
      const d = ITEM_PLANS[id].door;
      expect(
        cityStreamQuerySchema.safeParse({ tab: 't', x: String(d.x), z: String(d.z) }).success,
        id,
      ).toBe(true);
      expect(cityMoveBodySchema.safeParse({ cid: 'c', to: { x: d.x, z: d.z } }).success, id).toBe(
        true,
      );
    }
    expect(cityStreamQuerySchema.safeParse({ tab: 't', z: String(WALK_EDGE + 5) }).success).toBe(
      false,
    );
  });
});

describe('V26-70: the hospital landmark and the dairy farm of the east outskirts', () => {
  const box = (p: { x: number; z: number; w: number; d: number }): Rect => ({
    x0: p.x - p.w / 2,
    x1: p.x + p.w / 2,
    z0: p.z - p.d / 2,
    z1: p.z + p.d / 2,
  });
  const within = (r: Rect, x: number, z: number) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1;

  it('[019:§7] the hospital takes 2 × 2 blocks west of the park; no street crosses them, its forecourt is walkable', () => {
    for (const seg of STREET_SEGMENTS) {
      const mid = (seg.from + seg.to) / 2;
      const [x, z] = seg.axis === 'x' ? [seg.at, mid] : [mid, seg.at];
      expect(within(HOSPITAL_BLOCK, x, z), `${seg.axis}=${seg.at}`).toBe(false);
    }
    expect(HOSPITAL_BLOCK.x1 - HOSPITAL_BLOCK.x0).toBe(20);
    expect(HOSPITAL_BLOCK.z1 - HOSPITAL_BLOCK.z0).toBe(20);
    expect(TOWN_BLOCKS.filter((b) => b.kind === 'topic').map((b) => b.r)).toContainEqual(
      HOSPITAL_BLOCK,
    );
    const h = ITEM_PLANS.conv6;
    const r = box(h);
    expect(within(HOSPITAL_BLOCK, r.x0, r.z0) && within(HOSPITAL_BLOCK, r.x1, r.z1)).toBe(true);
    expect(isWalkable(grid, h.door.x, h.door.z)).toBe(true);
    expect(isWalkable(grid, h.x, h.z)).toBe(false);
    // the forecourt is walkable either side of the garden, from the door down to street z = 20
    // V26-81: it faces south, towards the viewer; its forecourt runs from the door to street z = 20
    expect(facing(h)).toEqual({ x: 0, z: 1 });
    const p = findPath(grid, h.door, { x: h.door.x, z: HOSPITAL_BLOCK.z1 });
    expect(p.points.length).toBeGreaterThan(0);
    for (const side of [-3, 3]) {
      const q = ahead(h, 3, side);
      expect(isWalkable(grid, q.x, q.z), `${q.x},${q.z}`).toBe(true);
    }
    // no bus shelter is left inside its blocks
    for (const b of BUS_STOPS)
      expect(within(HOSPITAL_BLOCK, b.x, b.street - STREET_HALF - 0.4), `stop ${b.x}`).toBe(false);
  });

  it('[019:§7] the east outskirts lie beyond a forest strip east of the meadow; "Đường vào trang trại" is the only way in', () => {
    expect(EAST_BARRIER.x0).toBeGreaterThanOrEqual(TOWN.x1 + 6 * METRE);
    expect(EAST_BARRIER.x1 - EAST_BARRIER.x0).toBeGreaterThanOrEqual(4 * METRE);
    expect(EAST_OUTSKIRTS.x0).toBeGreaterThanOrEqual(EAST_BARRIER.x1);
    expect(MAP.x1).toBe(EAST_OUTSKIRTS.x1);
    // the walk grid did not grow: the map is as wide east as west
    expect(MAP.x1).toBeCloseTo(-MAP.x0, 5);
    expect(WALK_EDGE).toBeGreaterThanOrEqual(MAP.x1);
    // the strip runs from the north strip (V26-107) to the map's south edge
    expect(EAST_BARRIER.z0).toBeLessThanOrEqual(NORTH_BARRIER.z1);
    expect(EAST_BARRIER.z1).toBeGreaterThanOrEqual(MAP.z1);
    const mid = (EAST_BARRIER.x0 + EAST_BARRIER.x1) / 2;
    expect(isWalkable(grid, mid, 0)).toBe(true);
    for (const z of [-40, -20, -6, -2.4, 2.4, 6, 20, 40, 70])
      expect(isWalkable(grid, mid, z), `strip z=${z}`).toBe(false);
    // the woods south of the zone are forest (2026-12-10: beyond the lake's meadow); V26-107: north of it only a fringe
    // by the strip stays forest (the river valley with its village lies beyond it)
    for (const z of [LAKE_SHORE.z1 + 3, MAP.z1 - 2])
      expect(isWalkable(grid, (EAST_OUTSKIRTS.x0 + EAST_OUTSKIRTS.x1) / 2, z), `woods z=${z}`).toBe(
        false,
      );
    for (const z of [EAST_OUTSKIRTS.z0 - 3, NORTH_OUTSKIRTS.z1 + 1])
      expect(isWalkable(grid, EAST_BARRIER.x1 + 1, z), `fringe z=${z}`).toBe(false);
    // the lane continues street z = 0 from the town's east edge to the gate
    expect(Z_STREETS).toContain((FARM_PATH.z0 + FARM_PATH.z1) / 2);
    expect(FARM_PATH.x0).toBeLessThanOrEqual(TOWN.x1);
    expect(onFarmPath(FARM_GATE.x - 0.5, 0)).toBe(true);
    for (let x = FARM_PATH.x0 + 0.5; x < FARM_PATH.x1; x += 1)
      expect(isWalkable(grid, x, 0), `lane x=${x.toFixed(1)}`).toBe(true);
  });

  it('[019:§7] the dairy farm: barn, farmhouse and cabins, cow shed, hay, silos, tractors, rice paddies, a large windmill — all obstacles; the barn door ≤ 20 s from the plaza', () => {
    const farm = CIVIC_LAYOUTS.find((c) => c.kind === 'farm');
    expect(farm).toBeDefined();
    if (!farm) return;
    const parts = new Set([...farm.boxes.map((b) => b.part), ...farm.discs.map((d) => d.part)]);
    for (const p of [
      'farmhouse',
      'cabin',
      'shed',
      'haybarn',
      'silo',
      'bale',
      'tractor',
      'haul',
      'paddy',
      'mill',
    ])
      expect(parts.has(p), p).toBe(true);
    expect(farm.boxes.filter((b) => b.part === 'cabin').length).toBeGreaterThanOrEqual(3);
    expect(
      farm.boxes.filter((b) => b.part === 'tractor' || b.part === 'haul').length,
    ).toBeGreaterThanOrEqual(2);
    // owner 2026-12-01: rice paddies instead of the pasture, one large windmill, no other wind pump
    expect(farm.boxes.filter((b) => b.part === 'paddy').length).toBeGreaterThanOrEqual(8);
    expect(farm.discs.filter((d) => d.part === 'mill')).toHaveLength(1);
    expect(farm.discs.some((d) => d.part === 'cow' || d.part === 'windmill')).toBe(false);
    // everything stands inside the zone, nothing overlaps the barn or another part
    const b = ITEM_PLANS.farm;
    const solids: Rect[] = [
      box(b),
      ...farm.boxes.map((x) => box(x)),
      ...farm.discs.map((d) => box({ x: d.x, z: d.z, w: 2 * d.r, d: 2 * d.r })),
    ];
    for (const r of solids)
      expect(within(EAST_OUTSKIRTS, r.x0, r.z0) && within(EAST_OUTSKIRTS, r.x1, r.z1)).toBe(true);
    for (let i = 0; i < solids.length; i++)
      for (let j = i + 1; j < solids.length; j++) {
        const p = solids[i];
        const q = solids[j];
        if (p && q)
          expect(p.x0 < q.x1 && q.x0 < p.x1 && p.z0 < q.z1 && q.z0 < p.z1, `${i}/${j}`).toBe(false);
      }
    expect(isWalkable(grid, b.x, b.z)).toBe(false);
    expect(isWalkable(grid, b.door.x, b.door.z)).toBe(true);
    expect(destinationPoint(grid, 'farm')).toEqual(b.door);
    const s = findPath(grid, SPAWN, b.door).length / WALK_SPEED;
    expect(s).toBeLessThanOrEqual(20);
    // the paddies are water, the two wide bunds between them are walkable and reached from the barn
    for (const p of farm.boxes.filter((x) => x.part === 'paddy'))
      expect(isWalkable(grid, p.x, p.z), `paddy ${p.x},${p.z}`).toBe(false);
    for (const [x, z] of [
      [FARM_BUNDS.x, FARM_BUNDS.z],
      [FARM_BUNDS.x, 8],
      [FARM_BUNDS.x, 25],
      [EAST_OUTSKIRTS.x0 + 8, FARM_BUNDS.z],
      [EAST_OUTSKIRTS.x0 + 30, FARM_BUNDS.z],
    ] as const) {
      expect(isWalkable(grid, x, z), `bund ${x},${z}`).toBe(true);
      expect(findPath(grid, b.door, { x, z }).points.at(-1)).toEqual({ x, z });
    }
  });
});

describe('V26-107: the north outskirts — mountains, the river and the riverside village', () => {
  const inside = (r: Rect, x: number, z: number) =>
    x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
  const rectOf = (p: { x: number; z: number; w: number; d: number }): Rect => ({
    x0: p.x - p.w / 2,
    x1: p.x + p.w / 2,
    z0: p.z - p.d / 2,
    z1: p.z + p.d / 2,
  });
  type Turned = { x: number; z: number; w: number; d: number; ry: number };
  /** The corners of a box turned by `ry` about y (its front, local +z, faces (sin ry, cos ry)). */
  const cornersOf = (r: Turned) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([u = 0, v = 0]) => {
      const lx = (u * r.w) / 2;
      const lz = (v * r.d) / 2;
      return {
        x: r.x + lx * Math.cos(r.ry) + lz * Math.sin(r.ry),
        z: r.z - lx * Math.sin(r.ry) + lz * Math.cos(r.ry),
      };
    });
  /** How far (x, z) lies outside a turned box (0 inside). */
  const outsideTurned = (r: Turned, x: number, z: number) => {
    const dx = x - r.x;
    const dz = z - r.z;
    const lx = dx * Math.cos(r.ry) - dz * Math.sin(r.ry);
    const lz = dx * Math.sin(r.ry) + dz * Math.cos(r.ry);
    return Math.hypot(Math.max(Math.abs(lx) - r.w / 2, 0), Math.max(Math.abs(lz) - r.d / 2, 0));
  };
  /** Points every ≈ 0.2 along a turned box's edge. */
  const edgeOf = (r: Turned) => {
    const cs = cornersOf(r);
    const out: { x: number; z: number }[] = [];
    cs.forEach((a, i) => {
      const b = cs[(i + 1) % 4] ?? a;
      const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.2));
      for (let k = 0; k < n; k++)
        out.push({ x: a.x + ((b.x - a.x) * k) / n, z: a.z + ((b.z - a.z) * k) / n });
    });
    return out;
  };
  /** The gap between two turned boxes (0 when they touch or overlap). */
  const gapOf = (a: Turned, b: Turned) => {
    if (outsideTurned(a, b.x, b.z) === 0 || outsideTurned(b, a.x, a.z) === 0) return 0;
    return Math.min(
      ...edgeOf(a).map((p) => outsideTurned(b, p.x, p.z)),
      ...edgeOf(b).map((p) => outsideTurned(a, p.x, p.z)),
    );
  };
  /** A house's ground footprint: since V26-110 its raised stone pad (turned by its `ry`). */
  const footprint = (h: (typeof VILLAGE.houses)[number]): Turned => villagePad(h);
  /** The axis-aligned box round a turned box. */
  const boundsOf = (r: Turned): Rect => {
    const cs = cornersOf(r);
    return {
      x0: Math.min(...cs.map((p) => p.x)),
      x1: Math.max(...cs.map((p) => p.x)),
      z0: Math.min(...cs.map((p) => p.z)),
      z1: Math.max(...cs.map((p) => p.z)),
    };
  };
  /** The point 0.45 before the steps of a house's pad (its door side: front = local +z, turned by `ry`; V26-110). */
  const front = (h: (typeof VILLAGE.houses)[number]) => frontOfBox(villagePad(h), 0.45);
  /** How far (x, z) lies from the village's trails' edges (negative on one). */
  const trailGap = (x: number, z: number) => {
    let best = Infinity;
    for (const t of VILLAGE.trails)
      for (let i = 1; i < t.pts.length; i++) {
        const [ax = 0, az = 0] = t.pts[i - 1] ?? [];
        const [bx = 0, bz = 0] = t.pts[i] ?? [];
        const dx = bx - ax;
        const dz = bz - az;
        const l = dx * dx + dz * dz;
        const u = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l)) : 0;
        best = Math.min(best, Math.hypot(x - ax - dx * u, z - az - dz * u) - t.w / 2);
      }
    return best;
  };
  const inMap = RIVER.filter((p) => inside(MAP, p.x, p.z));
  // (its mouth in the farm's lake is the lake's water)
  const inPlain = inMap.filter((p) => !inMountains(p.x, p.z) && !inFarmLake(p.x, p.z));
  const decks = RIVER_BRIDGES.map((b): Rect => ({
    x0: b.x - b.half,
    x1: b.x + b.half,
    z0: b.z - b.len,
    z1: b.z + b.len,
  }));
  const onDeck = (x: number, z: number) => decks.some((d) => inside(d, x, z));
  /** The side of the river a point lies on: the sign of the flow × (point − nearest centre point). */
  const bank = (x: number, z: number) => {
    let best = Infinity;
    let side = 0;
    for (let i = 1; i < RIVER.length; i++) {
      const a = RIVER[i - 1];
      const b = RIVER[i];
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)));
      const px = a.x + dx * t;
      const pz = a.z + dz * t;
      const d = Math.hypot(x - px, z - pz);
      if (d < best) {
        best = d;
        side = Math.sign(dx * (z - pz) - dz * (x - px));
      }
    }
    return side;
  };
  /** The points of a walk, every 0.1 units. */
  const sampled = (p: { points: readonly { x: number; z: number }[] }) =>
    p.points.flatMap((q, i) => {
      const prev = p.points[i - 1];
      if (!prev) return [q];
      const n = Math.ceil(Math.hypot(q.x - prev.x, q.z - prev.z) / 0.1);
      return Array.from({ length: n }, (_, k) => ({
        x: prev.x + ((q.x - prev.x) * (k + 1)) / n,
        z: prev.z + ((q.z - prev.z) * (k + 1)) / n,
      }));
    });

  it("[019:AC-19.1] the north side is outskirts like the other three: a forest strip crossed only by the village lane, then open land the map's whole width", () => {
    // the strip: north of the meadow, ≥ 4 m deep, from the west strip to the east one
    expect(NORTH_BARRIER.z1).toBeCloseTo(TOWN.z0 - MEADOW, 6);
    expect(TOWN.z0 - NORTH_BARRIER.z1).toBeGreaterThanOrEqual(6 * METRE);
    expect(NORTH_BARRIER.z1 - NORTH_BARRIER.z0).toBeGreaterThanOrEqual(4 * METRE);
    expect(NORTH_BARRIER.x0).toBe(WEST_BARRIER.x0);
    expect(NORTH_BARRIER.x1).toBe(EAST_BARRIER.x1);
    expect(WEST_BARRIER.z0).toBe(NORTH_BARRIER.z1);
    expect(EAST_BARRIER.z0).toBe(NORTH_BARRIER.z1);
    // the land: the map's whole width, as deep as the south outskirts; the map grows north by the strip and the land only
    expect(NORTH_OUTSKIRTS).toEqual({
      x0: MAP.x0,
      x1: MAP.x1,
      z0: MAP.z0,
      z1: NORTH_BARRIER.z0,
    });
    expect(NORTH_OUTSKIRTS.z1 - NORTH_OUTSKIRTS.z0).toBeCloseTo(OUTSKIRTS.z1 - OUTSKIRTS.z0, 6);
    expect(MAP.x0).toBeCloseTo(-96.1, 6);
    expect(MAP.x1).toBeCloseTo(96.1, 6);
    expect(MAP.z0).toBeCloseTo(-90.6, 6);
    expect(MAP.z1).toBeCloseTo(88.6, 6);
    // the walk grid keeps its size
    expect(WALK_EDGE).toBeCloseTo(96.1, 6);
    // the lane continues the town's street x = 0 from the town's edge through the strip to its bridge
    const lane = (NORTH_LANE.x0 + NORTH_LANE.x1) / 2;
    expect(X_STREETS).toContain(lane);
    expect(
      STREET_SEGMENTS.some((s) => s.axis === 'x' && s.at === lane && s.from <= Z_STREETS[0]!),
    ).toBe(true);
    expect(NORTH_LANE.z1).toBeGreaterThanOrEqual(TOWN.z0);
    expect(NORTH_LANE.z0).toBeLessThan(NORTH_OUTSKIRTS.z1);
    for (let z = NORTH_LANE.z0 + 0.3; z < NORTH_LANE.z1 - 0.3; z += 0.5)
      expect(isWalkable(grid, lane, z), `lane z=${z.toFixed(1)}`).toBe(true);
    // every walkable cell of the strip lies on the lane
    for (let z = NORTH_BARRIER.z0 + 0.1; z < NORTH_BARRIER.z1; z += CELL)
      for (let x = NORTH_BARRIER.x0 + 0.1; x < NORTH_BARRIER.x1; x += CELL)
        if (isWalkable(grid, x, z)) expect(onNorthLane(x, z), `strip ${x},${z}`).toBe(true);
    // the open land is walkable and reached from the plaza (along the lane), west, middle and east
    for (const q of [
      { x: -58, z: -64 },
      { x: 20, z: -64 },
      { x: 60, z: -84 },
      { x: 92.4, z: -70 },
    ]) {
      expect(isWalkable(grid, q.x, q.z), `${q.x},${q.z}`).toBe(true);
      expect(findPath(grid, SPAWN, q).points.at(-1)).toEqual(q);
    }
  });

  it("[019:AC-19.1] the mountains stand at the north-west end of that land, on the temple's side: distinct peaks in near, middle and far ranks — never walkable", () => {
    // their foot holds the map's north-west corner and stays at that end, clear of the west outskirts and the strip
    expect(inMountains(MAP.x0 + 1, MAP.z0 + 1)).toBe(true);
    for (let x = -55; x <= MAP.x1; x += 5)
      expect(inMountains(x, MAP.z0 + 0.1), `x=${x}`).toBe(false);
    // (owner 2026-12-10: a third of the first range's area — it no longer reaches the north strip at the west edge)
    expect(inMountains(MAP.x0 + 0.1, MAP.z0 + 15)).toBe(true);
    for (let z = MAP.z0 + 20; z <= MAP.z1; z += 2)
      expect(inMountains(MAP.x0 + 0.1, z), `z=${z}`).toBe(false);
    for (let z = NORTH_BARRIER.z0; z <= NORTH_BARRIER.z1; z += 0.5)
      expect(inMountains(NORTH_BARRIER.x0, z)).toBe(false);
    // every point of the map on the mountains is not walkable; a tap there walks to the nearest point off them
    for (let x = MAP.x0 + 0.1; x < -55; x += 0.7)
      for (let z = MAP.z0 + 0.1; z < NORTH_OUTSKIRTS.z1; z += 0.7)
        if (inMountains(x, z)) expect(isWalkable(grid, x, z), `${x},${z}`).toBe(false);
    const q = nearestWalkable(grid, MAP.x0 + 1, MAP.z0 + 1);
    expect(inside(MAP, q.x, q.z) && !inMountains(q.x, q.z)).toBe(true);
    // a third of the area the first range covered in the map (its foot: the ellipse about (-110, -105), 50.5 × 46.2)
    const cover = (on: (x: number, z: number) => boolean) => {
      let a = 0;
      for (let x = MAP.x0 + 0.1; x < 0; x += 0.2)
        for (let z = MAP.z0 + 0.1; z < 0; z += 0.2) if (on(x, z)) a += 0.04;
      return a;
    };
    const first = cover((x, z) => ((x + 110) / 50.5) ** 2 + ((z + 105) / 46.2) ** 2 < 1);
    const ratio = cover(inMountains) / first;
    expect(ratio).toBeGreaterThan(0.3);
    expect(ratio).toBeLessThan(0.37);
    // the peaks: on the mountains or beyond the belt, all round the north-west corner (no ridge along the whole north)
    // more detailed: more summits than the first range's 15
    expect(MOUNTAIN_PEAKS.length).toBeGreaterThanOrEqual(24);
    for (const p of MOUNTAIN_PEAKS) {
      expect(
        inMountains(p.x, p.z) || p.x < MAP.x0 - FOREST_DEPTH || p.z < MAP.z0 - FOREST_DEPTH,
        `peak ${p.x},${p.z}`,
      ).toBe(true);
      expect(p.x, `peak ${p.x},${p.z}`).toBeLessThan(-50);
      expect(p.z, `peak ${p.x},${p.z}`).toBeLessThan(-50);
    }
    expect(MOUNTAIN_PEAKS.filter((p) => inside(MAP, p.x, p.z)).length).toBeGreaterThanOrEqual(2);
    // distinct heights in three ranks by distance from the map: near lower than middle, far the highest
    expect(new Set(MOUNTAIN_PEAKS.map((p) => p.h)).size).toBeGreaterThanOrEqual(10);
    const beyond = (p: (typeof MOUNTAIN_PEAKS)[number]) => Math.max(0, MAP.x0 - p.x, MAP.z0 - p.z);
    const rank = (d0: number, d1: number) =>
      MOUNTAIN_PEAKS.filter((p) => beyond(p) >= d0 && beyond(p) < d1).map((p) => p.h);
    const near = rank(0, FOREST_DEPTH + 1);
    const middle = rank(FOREST_DEPTH + 1, 20);
    const far = rank(20, Infinity);
    for (const r of [near, middle, far]) expect(r.length).toBeGreaterThanOrEqual(4);
    expect(Math.max(...near)).toBeLessThan(Math.min(...middle));
    expect(Math.max(...middle)).toBeLessThan(Math.min(...far));
  });

  it('[019:AC-19.2] one river rises in a lake in the mountains, winds east through the north land, turns south into the valley north of the farm, flows on past the farm and ends in the lake at the farm', () => {
    const first = RIVER[0];
    const last = RIVER.at(-1);
    // its source: in the mountains, at the map's north-west corner
    expect(first && inMountains(first.x, first.z)).toBe(true);
    expect(first && first.x < MAP.x0 + 15 && first.z < MAP.z0 + 15).toBe(true);
    // in the map: only on the mountains, in the north land and in the valley — never in the strip, the meadow or a zone
    expect(inPlain.length).toBeGreaterThanOrEqual(80);
    for (const p of inMap)
      expect(
        inMountains(p.x, p.z) ||
          inside(NORTH_OUTSKIRTS, p.x, p.z) ||
          inside(RIVER_VALLEY, p.x, p.z) ||
          inside(LAKE_SHORE, p.x, p.z),
        `${p.x.toFixed(1)},${p.z.toFixed(1)}`,
      ).toBe(true);
    // west to east through the north land, from the mountains' foot to beyond x = 75
    const north = inPlain.filter((p) => p.z < NORTH_OUTSKIRTS.z1);
    for (let i = 1; i < north.length; i++)
      expect(north[i]!.x, `${north[i]!.x},${north[i]!.z}`).toBeGreaterThan(north[i - 1]!.x);
    expect(Math.min(...north.map((p) => p.x))).toBeLessThan(-65);
    expect(Math.max(...north.map((p) => p.x))).toBeGreaterThan(75);
    // winding: it turns north and south again at least three times there
    const turns = north.filter((p, i) => {
      const a = north[i - 1];
      const b = north[i + 1];
      return a && b && (p.z - a.z) * (b.z - p.z) < 0;
    });
    expect(turns.length).toBeGreaterThanOrEqual(3);
    // then south through the valley north of the farm and on, east of the map's edge, all along the farm's side
    expect(inPlain.some((p) => inside(RIVER_VALLEY, p.x, p.z) && p.z > -45)).toBe(true);
    // (owner 2026-12-10) its mouth: the lake at the farm, south of the paddies
    expect(last && inFarmLake(last.x, last.z)).toBe(true);
    expect(RIVER.filter((p) => inFarmLake(p.x, p.z)).length).toBeGreaterThanOrEqual(3);
    const past = RIVER.filter((p) => p.x > MAP.x1 && p.x < MAP.x1 + FOREST_DEPTH);
    expect(Math.min(...past.map((p) => p.z))).toBeLessThanOrEqual(EAST_OUTSKIRTS.z0);
    expect(Math.max(...past.map((p) => p.z))).toBeGreaterThanOrEqual(EAST_OUTSKIRTS.z1);
    // a river, not a ditch: ≥ 2 m of water off the mountains
    for (const p of inPlain) expect(p.h * 2).toBeGreaterThanOrEqual(2 * METRE - 1e-9);
    // its water is not walkable, across its whole width, except on a bridge's deck
    for (const p of inPlain) {
      if (onDeck(p.x, p.z)) continue;
      expect(isWalkable(grid, p.x, p.z), `water ${p.x},${p.z}`).toBe(false);
      for (const [sx, sz] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const x = p.x + sx * (p.h - 0.15);
        const z = p.z + sz * (p.h - 0.15);
        if (!onDeck(x, z)) expect(isWalkable(grid, x, z), `bank side ${x},${z}`).toBe(false);
      }
      expect(riverClearance(p.x, p.z)).toBeLessThan(0);
    }
  });

  it('[019:AC-19.3] bridges carry the lane and the village paths over the river; every door is reached, no road is cut', () => {
    const h = Math.max(...inPlain.map((p) => p.h));
    expect(RIVER_BRIDGES.length).toBeGreaterThanOrEqual(4);
    expect(RIVER_BRIDGES).toContain(LANE_BRIDGE);
    expect(LANE_BRIDGE.x).toBe((NORTH_LANE.x0 + NORTH_LANE.x1) / 2);
    expect(NORTH_LANE.z0).toBeCloseTo(LANE_BRIDGE.z + LANE_BRIDGE.len, 6);
    for (const b of RIVER_BRIDGES) {
      // on the river where it runs east–west (the deck square across it), longer than the river is wide
      const c = RIVER.find((p) => Math.abs(p.x - b.x) < 1e-6 && Math.abs(p.z - b.z) < 1e-6);
      expect(c, `bridge ${b.x}`).toBeDefined();
      const i = RIVER.indexOf(c!);
      const a = RIVER[i - 1]!;
      const d = RIVER[i + 1]!;
      expect(Math.abs(d.z - a.z) / Math.abs(d.x - a.x), `bridge ${b.x}`).toBeLessThan(0.2);
      expect(b.len).toBeGreaterThan(h + 0.4);
      for (let z = b.z - b.len + 0.1; z <= b.z + b.len - 0.1; z += 0.2)
        expect(isWalkable(grid, b.x, z), `deck ${b.x},${z.toFixed(1)}`).toBe(true);
      // the banks it joins: the shortest walk from one to the other crosses its deck
      const s = { x: b.x, z: b.z + b.len + 1 };
      const n = { x: b.x, z: b.z - b.len - 1 };
      expect(bank(s.x, s.z)).not.toBe(bank(n.x, n.z));
      const p = findPath(grid, s, n);
      expect(p.points.at(-1)).toEqual(n);
      expect(
        sampled(p).some((q) => onDeck(q.x, q.z)),
        `bridge ${b.x}`,
      ).toBe(true);
      expect(findPath(grid, SPAWN, n).points.at(-1)).toEqual(n);
    }
    // the doors of #1 – #19 are reached as before; the temple and the farm as fast as before
    for (const id of CITY_ITEM_IDS) {
      const door = ITEM_PLANS[id].door;
      expect(findPath(grid, SPAWN, door).points.at(-1), id).toEqual(door);
    }
    const temple = findPath(grid, SPAWN, ITEM_PLANS.temple.door).length / WALK_SPEED;
    expect(temple).toBeGreaterThanOrEqual(10);
    expect(temple).toBeLessThanOrEqual(18);
    expect(findPath(grid, SPAWN, ITEM_PLANS.farm.door).length / WALK_SPEED).toBeLessThanOrEqual(20);
    // no road, lane or path of the map meets the water; the village's paths meet it only at a bridge's deck
    for (const q of RIVER)
      for (const [sx, sz] of [
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const x = q.x + sx * q.h;
        const z = q.z + sz * q.h;
        expect(
          onStreet(x, z) ||
            onOutRoad(x, z) ||
            onTemplePath(x, z) ||
            onFarmPath(x, z) ||
            onNorthLane(x, z),
          `${x},${z}`,
        ).toBe(false);
        if (!onDeck(x, z)) expect(trailGap(x, z), `trail / water ${x},${z}`).toBeGreaterThan(0);
      }
  });

  it('[019:AC-19.4] 12 – 20 small houses of ≥ 4 styles in unplanned hamlets on both banks — obstacles clear of the water, each door reached; scenery only', () => {
    const houses = VILLAGE.houses;
    expect(houses.length).toBeGreaterThanOrEqual(12);
    expect(houses.length).toBeLessThanOrEqual(20);
    const sides = houses.map((h) => bank(h.x, h.z));
    expect(sides.filter((s) => s > 0).length).toBeGreaterThanOrEqual(5);
    expect(sides.filter((s) => s < 0).length).toBeGreaterThanOrEqual(5);
    // in the north land (most of them) and the valley; in small hamlets (each house has a neighbour ≤ 15 units away; ≥ 3
    // groups apart)
    expect(houses.filter((h) => inside(NORTH_OUTSKIRTS, h.x, h.z)).length).toBeGreaterThanOrEqual(
      10,
    );
    for (const h of houses)
      expect(houses.some((o) => o !== h && Math.hypot(o.x - h.x, o.z - h.z) <= 15)).toBe(true);
    const groups: (typeof houses)[number][][] = [];
    for (const h of houses) {
      const near = groups.filter((g) => g.some((o) => Math.hypot(o.x - h.x, o.z - h.z) <= 15));
      const merged = [h, ...near.flat()];
      for (const g of near) groups.splice(groups.indexOf(g), 1);
      groups.push(merged);
    }
    expect(groups.length).toBeGreaterThanOrEqual(3);
    // (owner 2026-12-10, V26-109) not alike and not planned like the town: ≥ 4 house styles of different sizes, turned to
    // their own paths at odd angles; no two houses of a hamlet in line or turned alike
    const styles = new Set(houses.map((h) => h.style));
    expect(styles.size).toBeGreaterThanOrEqual(4);
    for (const st of styles)
      expect(houses.filter((h) => h.style === st).length).toBeGreaterThanOrEqual(2);
    expect(new Set(houses.map((h) => `${h.w}x${h.d}`)).size).toBeGreaterThanOrEqual(10);
    const quarter = (ry: number) => {
      const m = ((ry % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
      return Math.min(m, Math.PI / 2 - m);
    };
    expect(houses.filter((h) => quarter(h.ry) > 0.12).length).toBeGreaterThanOrEqual(
      houses.length * 0.8,
    );
    for (const h of houses)
      for (const o of houses)
        if (o !== h && Math.hypot(o.x - h.x, o.z - h.z) < 16) {
          expect(Math.abs(o.x - h.x), `x ${h.x},${h.z} / ${o.x},${o.z}`).toBeGreaterThan(0.4);
          expect(Math.abs(o.z - h.z), `z ${h.x},${h.z} / ${o.x},${o.z}`).toBeGreaterThan(0.4);
          expect(Math.abs(o.ry - h.ry), `ry ${h.x},${h.z} / ${o.x},${o.z}`).toBeGreaterThan(0.1);
        }
    // the solids keep apart: boxes by their edges, round things (stacks, bamboo, bushes, palms, the wheel) as circles
    const boxes: Turned[] = [
      ...houses.map(footprint),
      ...VILLAGE.huts.map(hutWithDeck),
      ...VILLAGE.plots,
      ...VILLAGE.ricePlots,
      { ...VILLAGE.jetty, ry: 0 },
    ];
    const rounds = [
      ...VILLAGE.stacks,
      ...VILLAGE.bamboo,
      ...VILLAGE.bushes,
      ...VILLAGE.palms,
      VILLAGE.wheel,
    ];
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++) {
        const p = boxes[i];
        const q = boxes[j];
        if (p && q && Math.hypot(p.x - q.x, p.z - q.z) < 8)
          expect(gapOf(p, q), `${i}/${j}`).toBeGreaterThan(0.1);
      }
    for (const d of rounds) {
      for (const p of boxes)
        if (Math.hypot(p.x - d.x, p.z - d.z) < 8)
          expect(outsideTurned(p, d.x, d.z) - d.r, `${d.x},${d.z} / ${p.x},${p.z}`).toBeGreaterThan(
            0.1,
          );
      for (const o of rounds)
        if (o !== d)
          expect(
            Math.hypot(o.x - d.x, o.z - d.z) - o.r - d.r,
            `${d.x},${d.z} / ${o.x},${o.z}`,
          ).toBeGreaterThan(0.05);
    }
    for (const h of houses) {
      const r = boundsOf(footprint(h));
      expect(
        [NORTH_OUTSKIRTS, RIVER_VALLEY].some((z) => inside(z, r.x0, r.z0) && inside(z, r.x1, r.z1)),
        `house ${h.x},${h.z}`,
      ).toBe(true);
      expect(inMountains(h.x, h.z)).toBe(false);
      expect(Math.max(h.w, h.d)).toBeLessThanOrEqual(4.4);
      expect(Math.min(h.w, h.d)).toBeGreaterThanOrEqual(1.5);
      for (const p of edgeOf(footprint(h)))
        expect(trailGap(p.x, p.z), `house ${h.x},${h.z} / trail`).toBeGreaterThan(0);
      // an obstacle, clear of the water, its door reached from the plaza
      expect(isWalkable(grid, h.x, h.z), `house ${h.x},${h.z}`).toBe(false);
      for (const p of edgeOf(footprint(h)))
        expect(riverClearance(p.x, p.z), `house ${h.x},${h.z} / water`).toBeGreaterThan(0.45);
      const f = front(h);
      const fq = { x: Math.round(f.x / 0.2) * 0.2, z: Math.round(f.z / 0.2) * 0.2 };
      expect(isWalkable(grid, fq.x, fq.z), `door of ${h.x},${h.z}`).toBe(true);
      expect(findPath(grid, SPAWN, fq).points.at(-1)).toEqual(fq);
    }
    // plots, stacks, bamboo, the wheel and the village's trees are obstacles too, off the trails
    for (const p of [...VILLAGE.plots, ...VILLAGE.stacks, ...VILLAGE.bamboo, VILLAGE.wheel])
      expect(isWalkable(grid, p.x, p.z), `${p.x},${p.z}`).toBe(false);
    for (const t of VILLAGE.trees) {
      expect(TOWN_DECOR.trees).toContainEqual(t);
      expect(isWalkable(grid, t.x, t.z)).toBe(false);
    }
    // the wheel stands at the water's edge, its wheel in the water; the jetty reaches into the water, the boat floats
    const w = VILLAGE.wheel;
    expect(riverClearance(w.x, w.z)).toBeGreaterThan(w.r - 0.01);
    expect(riverClearance(w.x, w.z)).toBeLessThan(1.2);
    expect(riverClearance(w.x, w.z + w.side * 1.3)).toBeLessThan(-0.6);
    const j = rectOf(VILLAGE.jetty);
    expect(trailGap(VILLAGE.jetty.x, VILLAGE.jetty.z)).toBeGreaterThan(0);
    expect(riverClearance((j.x0 + j.x1) / 2, j.z1)).toBeLessThan(0);
    expect(riverClearance((j.x0 + j.x1) / 2, j.z0)).toBeGreaterThan(0);
    const b = VILLAGE.boat;
    for (const s of [-1, 0, 1]) expect(riverClearance(b.x + (s * b.len) / 2, b.z)).toBeLessThan(0);
    // trees are scattered over the land too, clear of the water, the bridges and the lane
    const scattered = TOWN_DECOR.trees.filter(
      (t) => inside(NORTH_OUTSKIRTS, t.x, t.z) && !VILLAGE.trees.includes(t),
    );
    expect(scattered.length).toBeGreaterThanOrEqual(20);
    for (const t of scattered) {
      expect(riverClearance(t.x, t.z)).toBeGreaterThan(1);
      expect(inMountains(t.x, t.z)).toBe(false);
      expect(Math.abs(t.x - LANE_BRIDGE.x)).toBeGreaterThan(1.2 + 0.5);
    }
    // scenery only: no new building, no new "Chỉ đường" row
    expect(CITY_ITEM_IDS).toHaveLength(19);
    expect(DESTINATION_IDS.some((id) => (id as string).includes('village'))).toBe(false);
  });

  it('[019:AC-19.4] (owner 2026-12-10, V26-109, V26-112) wet rice paddies on both banks in neat plots of brown earth: small fields along the water, obstacles clear of it and of the trails', () => {
    const fields = VILLAGE.paddies;
    expect(fields.length).toBeGreaterThanOrEqual(24);
    const sides = fields.map((p) => bank(p.x, p.z));
    expect(sides.filter((v) => v > 0).length).toBeGreaterThanOrEqual(8);
    expect(sides.filter((v) => v < 0).length).toBeGreaterThanOrEqual(8);
    // along the river: most fields within 8 of its water, every hamlet with fields near it
    expect(fields.filter((p) => riverClearance(p.x, p.z) < 8).length).toBeGreaterThanOrEqual(
      fields.length / 2,
    );
    // (V26-113, owner 2026-12-10: «remove các ô ruộng này») no rice at the foot of the mountains (west of x = -60) nor in the
    // valley by the farm: fields near the north outskirts' bridges only
    for (const b of RIVER_BRIDGES.filter((v) => inside(NORTH_OUTSKIRTS, v.x, v.z)))
      expect(
        fields.some((p) => Math.hypot(p.x - b.x, p.z - b.z) < 20),
        `near ${b.x}`,
      ).toBe(true);
    for (const p of VILLAGE.ricePlots) {
      expect(p.x, `plot ${p.x},${p.z} by the mountains`).toBeGreaterThan(-60);
      expect(inside(RIVER_VALLEY, p.x, p.z), `plot ${p.x},${p.z} in the valley`).toBe(false);
    }
    // (V26-112, owner 2026-12-10: «quy hoạch lại cho đẹp hơn và nằm trong phần đất trồng màu nâu như ở cối xây gió») in neat
    // plots of brown earth like the farm's: each a grid of ≥ 2 × 2 fields of one size, turned with the plot, inside it; the
    // plots apart from each other, each an obstacle as a whole, clear of the water
    const plots = VILLAGE.ricePlots;
    expect(plots.length).toBeGreaterThanOrEqual(6);
    expect(fields).toEqual(plots.flatMap(riceFields));
    for (const p of plots) {
      expect(p.cols).toBeGreaterThanOrEqual(2);
      expect(p.rows).toBeGreaterThanOrEqual(2);
      const own = riceFields(p);
      expect(own).toHaveLength(p.cols * p.rows);
      for (const q of own) {
        expect(q.ry).toBe(p.ry);
        for (const c of cornersOf(q))
          expect(outsideTurned(p, c.x, c.z), `plot ${p.x},${p.z}`).toBeLessThan(1e-9);
      }
      // the whole plot is the obstacle: its middle, its fields and the bunds between them (the plot shrunk by 0.3)
      for (const c of [p, ...own, ...edgeOf({ ...p, w: p.w - 0.6, d: p.d - 0.6 })]) {
        const cq = { x: Math.round(c.x / 0.2) * 0.2, z: Math.round(c.z / 0.2) * 0.2 };
        expect(isWalkable(grid, cq.x, cq.z), `plot ${p.x},${p.z} at ${c.x},${c.z}`).toBe(false);
      }
      for (const c of edgeOf(p))
        expect(riverClearance(c.x, c.z), `plot ${p.x},${p.z} / water`).toBeGreaterThan(0.5);
      for (const o of plots) if (o !== p) expect(gapOf(o, p)).toBeGreaterThan(1);
    }
    // every field shares a bund with another (≤ 0.35 apart)
    for (const p of fields)
      expect(
        fields.some((o) => o !== p && gapOf(o, p) < 0.35),
        `field ${p.x},${p.z} alone`,
      ).toBe(true);
    for (const p of fields) {
      expect(Math.max(p.w, p.d)).toBeLessThanOrEqual(4);
      expect(
        cornersOf(p).every((c) => [NORTH_OUTSKIRTS, RIVER_VALLEY].some((z) => inside(z, c.x, c.z))),
        `field ${p.x},${p.z}`,
      ).toBe(true);
      expect(inMountains(p.x, p.z)).toBe(false);
      expect(isWalkable(grid, p.x, p.z), `field ${p.x},${p.z}`).toBe(false);
      for (const q of edgeOf(p)) {
        expect(riverClearance(q.x, q.z), `field ${p.x},${p.z} / water`).toBeGreaterThan(0.5);
        expect(trailGap(q.x, q.z), `field ${p.x},${p.z} / trail`).toBeGreaterThan(0.3);
      }
    }
    // the trails stay clear: every point is walkable (but where one meets a deck or the lane's path) and each trail's ends
    // and middle are reached from the plaza
    for (const t of VILLAGE.trails.filter((v) => v.w >= 1)) {
      const open = t.pts.filter(([x = 0, z = 0]) => isWalkable(grid, x, z));
      expect(open.length, `trail ${String(t.pts[0])}`).toBeGreaterThanOrEqual(t.pts.length - 2);
      for (const [x = 0, z = 0] of [open[0], open[open.length >> 1], open.at(-1)].filter(
        (p) => p !== undefined,
      )) {
        const q = { x: Math.round(x / 0.2) * 0.2, z: Math.round(z / 0.2) * 0.2 };
        if (!isWalkable(grid, q.x, q.z)) continue;
        expect(findPath(grid, SPAWN, q).points.at(-1), `trail ${x},${z}`).toEqual(q);
      }
    }
  });

  it('[019:AC-19.4] (owner 2026-12-10, V26-110, reference picture) houses on stone pads (no yards since V26-114), riverside huts on decks, lush bushes and areca palms', () => {
    const houses = VILLAGE.houses;
    // each house on its raised pad (wider than the house on every side, a forecourt before the door); the pad is the
    // obstacle, a sandy yard lies before its steps
    expect(VILLAGE_PAD.side).toBeGreaterThanOrEqual(0.4);
    expect(VILLAGE_PAD.front).toBeGreaterThanOrEqual(0.8);
    for (const h of houses) {
      const pad = villagePad(h);
      for (const c of cornersOf(h)) expect(outsideTurned(pad, c.x, c.z)).toBe(0);
      const step = frontOfBox(pad, -0.3);
      expect(isWalkable(grid, step.x, step.z), `pad of ${h.x},${h.z}`).toBe(false);
      // (V26-114, owner 2026-12-10: «remove các ô đất màu nâu trước nhà») no yard any more, but the grass before the steps
      // stays open: no tree, bush or palm within 1.2 of the door point
      const f = front(h);
      for (const t of [
        ...TOWN_DECOR.trees.map((v) => ({ ...v, r: 0.5 })),
        ...VILLAGE.bushes,
        ...VILLAGE.palms,
      ])
        expect(
          Math.hypot(t.x - f.x, t.z - f.z) - t.r,
          `door of ${h.x},${h.z} / ${t.x},${t.z}`,
        ).toBeGreaterThan(0.4);
    }
    expect('clearings' in VILLAGE).toBe(false);
    // (V26-112, owner 2026-12-10: «xóa luôn các con đường ven sông màu nâu») the bank trails, footpaths and bridge-head
    // yards are gone: the only trail is the lane's north path
    expect(VILLAGE.trails).toEqual([
      {
        w: 1.4,
        pts: [
          [0, -74.9],
          [0, -86],
        ],
      },
    ]);
    // riverside huts on both banks: on the land at the water's edge, the deck behind reaching out over the water (not
    // across it), the door facing the land and reached from the plaza
    const huts = VILLAGE.huts;
    expect(huts.length).toBeGreaterThanOrEqual(4);
    expect(huts.filter((h) => bank(h.x, h.z) > 0).length).toBeGreaterThanOrEqual(2);
    expect(huts.filter((h) => bank(h.x, h.z) < 0).length).toBeGreaterThanOrEqual(2);
    for (const h of huts) {
      for (const p of edgeOf(h))
        expect(riverClearance(p.x, p.z), `hut ${h.x},${h.z} / water`).toBeGreaterThan(0.1);
      expect(riverClearance(h.x, h.z)).toBeLessThan(2.5);
      const end = frontOfBox(h, -(h.d + h.deck - 0.1));
      expect(riverClearance(end.x, end.z), `deck of ${h.x},${h.z}`).toBeLessThan(-0.3);
      expect(bank(end.x, end.z), `deck of ${h.x},${h.z} across`).toBe(bank(h.x, h.z));
      expect(isWalkable(grid, h.x, h.z)).toBe(false);
      const f = frontOfBox(h, 0.5);
      const fq = { x: Math.round(f.x / 0.2) * 0.2, z: Math.round(f.z / 0.2) * 0.2 };
      expect(isWalkable(grid, fq.x, fq.z), `door of hut ${h.x},${h.z}`).toBe(true);
      expect(findPath(grid, SPAWN, fq).points.at(-1)).toEqual(fq);
    }
    // lush greenery: bushes (many hugging the banks) and areca palms, obstacles off the water and the trails
    const bushes = VILLAGE.bushes;
    expect(bushes.length).toBeGreaterThanOrEqual(60);
    expect(bushes.filter((b) => riverClearance(b.x, b.z) < 2.2).length).toBeGreaterThanOrEqual(30);
    expect(bushes.filter((b) => bank(b.x, b.z) > 0).length).toBeGreaterThanOrEqual(20);
    expect(bushes.filter((b) => bank(b.x, b.z) < 0).length).toBeGreaterThanOrEqual(20);
    expect(bushes.filter((b) => b.f > 0).length).toBeGreaterThanOrEqual(bushes.length / 3);
    expect(VILLAGE.palms.length).toBeGreaterThanOrEqual(12);
    for (const d of [...bushes, ...VILLAGE.palms]) {
      expect(isWalkable(grid, d.x, d.z), `${d.x},${d.z}`).toBe(false);
      expect(riverClearance(d.x, d.z), `${d.x},${d.z} / water`).toBeGreaterThan(d.r);
      expect(trailGap(d.x, d.z), `${d.x},${d.z} / trail`).toBeGreaterThan(d.r);
    }
  });

  it("[019:AC-19.5] the temple's and the farm's outskirts keep their layout: the woods round them, the valley joining the north land to the farm", () => {
    // the woods north and south of the temple's zone stay forest (the north one now meets the north land)
    expect(WEST_WOODS).toEqual([
      { x0: MAP.x0, x1: WEST_BARRIER.x0, z0: NORTH_OUTSKIRTS.z1, z1: WEST_OUTSKIRTS.z0 },
      { x0: MAP.x0, x1: WEST_BARRIER.x0, z0: WEST_OUTSKIRTS.z1, z1: MAP.z1 },
    ]);
    for (const z of [
      NORTH_OUTSKIRTS.z1 + 1,
      -45,
      WEST_OUTSKIRTS.z0 - 1,
      WEST_OUTSKIRTS.z1 + 3,
      MAP.z1 - 2,
    ])
      for (const x of [MAP.x0 + 1, -75, WEST_BARRIER.x0 - 1])
        expect(isWalkable(grid, x, z), `west woods ${x},${z}`).toBe(false);
    // the fringe by the east strip and the woods south of the farm stay forest; the valley is open
    expect(EAST_WOODS).toEqual([
      { x0: EAST_BARRIER.x1, x1: RIVER_VALLEY.x0, z0: NORTH_OUTSKIRTS.z1, z1: EAST_OUTSKIRTS.z0 },
      { x0: EAST_BARRIER.x1, x1: LAKE_SHORE.x0, z0: EAST_OUTSKIRTS.z1, z1: LAKE_SHORE.z1 },
      { x0: EAST_BARRIER.x1, x1: MAP.x1, z0: LAKE_SHORE.z1, z1: MAP.z1 },
    ]);
    expect(RIVER_VALLEY).toEqual({
      x0: EAST_BARRIER.x1 + 3.5,
      x1: MAP.x1,
      z0: NORTH_OUTSKIRTS.z1,
      z1: EAST_OUTSKIRTS.z0,
    });
    for (const z of [NORTH_OUTSKIRTS.z1 + 1, -45, EAST_OUTSKIRTS.z0 - 1])
      expect(isWalkable(grid, EAST_BARRIER.x1 + 1, z), `fringe z=${z}`).toBe(false);
    // the farm's hay field reaches the valley and the north land
    const hay = { x: (RIVER_VALLEY.x0 + RIVER_VALLEY.x1) / 2, z: RIVER_VALLEY.z1 - 0.8 };
    expect(findPath(grid, ITEM_PLANS.farm.door, hay).points.at(-1)).toEqual(hay);
    expect(findPath(grid, ITEM_PLANS.farm.door, { x: 70, z: -64 }).points.at(-1)).toEqual({
      x: 70,
      z: -64,
    });
    // the doors of the temple and the barn are where they were (V26-67, V26-70)
    expect(TEMPLE_DOOR).toEqual({ x: WEST_BARRIER.x0 - 5.1, z: 0 });
    expect(ITEM_PLANS.farm.door.x).toBeCloseTo(EAST_OUTSKIRTS.x0 + 19, 6);
    expect(ITEM_PLANS.farm.door.z).toBeCloseTo(-4.95, 6);
  });

  it('[019:AC-19.2] (owner 2026-12-10) the river ends in a large lake at the farm, south of its paddies, on a meadow reached from the farm', () => {
    // a lake, not a pond — (V26-109) a little larger than the first one (π × 12.4 × 10.2 m²) and not symmetric:
    // its shore far from the centre on one side, close on the other
    const N = 720;
    let area = 0;
    let asym = 0;
    const shore: { x: number; z: number }[] = [];
    for (let k = 0; k < N; k++) {
      const a = (k / N) * Math.PI * 2;
      const r = farmLakeRadius(a);
      area += (r * r * Math.PI) / N;
      const o = farmLakeRadius(a + Math.PI);
      asym = Math.max(asym, Math.abs(r - o) / ((r + o) / 2));
      shore.push(farmLakeShore(a, 0));
    }
    expect(area).toBeGreaterThanOrEqual(1.15 * Math.PI * 12.4 * 10.2);
    // V26-115 (owner: «to hơn nữa x2»): twice the V26-109 lake (≈ 481 m²)
    expect(area).toBeGreaterThanOrEqual(2 * 480);
    expect(asym).toBeGreaterThanOrEqual(0.25);
    const box = {
      x0: Math.min(...shore.map((p) => p.x)),
      x1: Math.max(...shore.map((p) => p.x)),
      z0: Math.min(...shore.map((p) => p.z)),
      z1: Math.max(...shore.map((p) => p.z)),
    };
    expect(box.x1 - box.x0).toBeGreaterThanOrEqual(28);
    expect(box.z1 - box.z0).toBeGreaterThanOrEqual(40);
    expect(LAKE_SHORE.z0).toBe(EAST_OUTSKIRTS.z1);
    expect(LAKE_SHORE.x1).toBe(MAP.x1);
    const paddiesEnd = Math.max(...FARM_PADDIES.map((p) => p.z + p.d / 2));
    for (let a = 0; a < Math.PI * 2; a += 0.05) {
      // the shore all round: just beyond it dry land, just inside it water (not walkable)
      const e = farmLakeShore(a, 0.3);
      expect(inFarmLake(e.x, e.z), `edge ${a.toFixed(2)}`).toBe(false);
      const w = farmLakeShore(a, -0.6);
      expect(inFarmLake(w.x, w.z), `water ${a.toFixed(2)}`).toBe(true);
      expect(isWalkable(grid, w.x, w.z), `water ${w.x},${w.z}`).toBe(false);
    }
    // inside its meadow with ≥ 3 m of grass on the west, south and north, inside the map on the east
    expect(box.z0).toBeGreaterThan(paddiesEnd + 3);
    expect(box.x0).toBeGreaterThan(LAKE_SHORE.x0 + 3);
    expect(box.z1).toBeLessThan(LAKE_SHORE.z1 - 3);
    expect(box.x1).toBeLessThan(MAP.x1 - 1.5);
    // its shore is walkable and reached from the barn's door, on the north, west and south sides
    const cx = (box.x0 + box.x1) / 2;
    for (const q of [
      { x: cx, z: Math.round((box.z0 - 1.2) / 0.2) * 0.2 },
      { x: Math.round((box.x0 - 1.2) / 0.2) * 0.2, z: FARM_LAKE.z },
      { x: cx, z: Math.round((box.z1 + 1.2) / 0.2) * 0.2 },
    ]) {
      expect(isWalkable(grid, q.x, q.z), `${q.x},${q.z}`).toBe(true);
      expect(findPath(grid, ITEM_PLANS.farm.door, q).points.at(-1)).toEqual(q);
    }
    // (V26-109) small boat landings round the lake: ≥ 3 jetties from the shore into the water, apart from each other and
    // from the river's mouth, their land ends reached from the barn's door
    expect(FARM_LAKE_DOCKS.length).toBeGreaterThanOrEqual(3);
    const mouth = RIVER.at(-1) ?? { x: 0, z: 0 };
    const roots = FARM_LAKE_DOCKS.map((d) => farmLakeShore(d.a, 0));
    FARM_LAKE_DOCKS.forEach((d, i) => {
      expect(d.len).toBeGreaterThanOrEqual(2);
      expect(d.len).toBeLessThanOrEqual(4);
      const tip = farmLakeShore(d.a, -d.len);
      expect(inFarmLake(tip.x, tip.z)).toBe(true);
      const root = roots[i] ?? tip;
      expect(Math.hypot(root.x - mouth.x, root.z - mouth.z)).toBeGreaterThan(6);
      for (const o of roots)
        if (o !== root) expect(Math.hypot(o.x - root.x, o.z - root.z)).toBeGreaterThan(6);
      const land = farmLakeShore(d.a, 1.2);
      const q = { x: Math.round(land.x / 0.2) * 0.2, z: Math.round(land.z / 0.2) * 0.2 };
      expect(isWalkable(grid, q.x, q.z), `dock ${i}`).toBe(true);
      expect(findPath(grid, ITEM_PLANS.farm.door, q).points.at(-1)).toEqual(q);
    });
    // (V26-112, owner 2026-12-10: «remove các tảng đá ở hồ») no rocks on the shore or in the water: the grass just off the
    // south-east shore (where the V26-111 rocks stood) is walkable all along
    for (let a = 0.15; a < 1.05; a += 0.05) {
      const p = farmLakeShore(a, 0.8);
      const q = { x: Math.round(p.x / 0.2) * 0.2, z: Math.round(p.z / 0.2) * 0.2 };
      expect(isWalkable(grid, q.x, q.z), `shore ${a.toFixed(2)}`).toBe(true);
    }
    // a tap on the water walks to the nearest point of the shore
    const t = nearestWalkable(grid, FARM_LAKE.x, FARM_LAKE.z);
    expect(inFarmLake(t.x, t.z)).toBe(false);
    expect(inside(LAKE_SHORE, t.x, t.z)).toBe(true);
    // the woods round the meadow stay forest
    expect(isWalkable(grid, EAST_BARRIER.x1 + 1, (LAKE_SHORE.z0 + LAKE_SHORE.z1) / 2)).toBe(false);
    expect(isWalkable(grid, FARM_LAKE.x, LAKE_SHORE.z1 + 2)).toBe(false);
  });
});

describe('V26-71: every topic building is a landmark on its own 2 × 2 blocks', () => {
  const r = (p: { x: number; z: number; w: number; d: number }): Rect => ({
    x0: p.x - p.w / 2,
    x1: p.x + p.w / 2,
    z0: p.z - p.d / 2,
    z1: p.z + p.d / 2,
  });
  const strictly = (a: Rect, x: number, z: number) => x > a.x0 && x < a.x1 && z > a.z0 && z < a.z1;
  const overlaps = (a: Rect, b: Rect) => a.x0 < b.x1 && b.x0 < a.x1 && a.z0 < b.z1 && b.z0 < a.z1;

  it('[022:§7] 7 landmarks of 2 × 2 blocks, apart, no street through them, the outskirts roads kept', () => {
    expect(TOPIC_BUILDING_IDS).toEqual([
      'conv1',
      'conv2',
      'conv3',
      'conv4',
      'conv5',
      'conv6',
      'conv7',
    ]);
    expect(TOWN_BLOCKS.filter((b) => b.kind === 'topic')).toHaveLength(7);
    for (const id of TOPIC_BUILDING_IDS) {
      const t = TOPIC_BLOCKS[id];
      expect(t.x1 - t.x0, id).toBe(20);
      expect(t.z1 - t.z0, id).toBeGreaterThanOrEqual(20);
      for (const seg of STREET_SEGMENTS) {
        const mid = (seg.from + seg.to) / 2;
        const [x, z] = seg.axis === 'x' ? [seg.at, mid] : [mid, seg.at];
        expect(strictly(t, x, z), `${id} ${seg.axis}=${seg.at}`).toBe(false);
      }
      for (const other of [PARK_BLOCK, LOT_BLOCK, COMMUNITY_BLOCK])
        expect(overlaps(t, other), id).toBe(false);
      for (const o of TOPIC_BUILDING_IDS)
        if (o < id) expect(overlaps(t, TOPIC_BLOCKS[o]), `${id}/${o}`).toBe(false);
      // the building at the back, the forecourt between its door and the street to the south
      const p = ITEM_PLANS[id];
      const box = r(p);
      expect(strictly(t, box.x0, box.z0) && strictly(t, box.x1, box.z1), id).toBe(true);
      // V26-76: the forecourt lies in front of the building, whichever way it faces
      const f = facing(p);
      const depth =
        f.z === 1
          ? t.z1 - box.z1
          : f.z === -1
            ? box.z0 - t.z0
            : f.x === 1
              ? t.x1 - box.x1
              : box.x0 - t.x0;
      expect(depth, id).toBeGreaterThanOrEqual(8);
      expect(isWalkable(grid, p.door.x, p.door.z), id).toBe(true);
      expect(isWalkable(grid, p.x, p.z), id).toBe(false);
      const edge = ahead(p, depth - 1.0);
      expect(findPath(grid, p.door, edge).points.length, id).toBeGreaterThan(0);
    }
    // the roads to the outskirts still start from the town's streets
    expect(onStreet(0, 38)).toBe(true);
    expect(onStreet(-38, 0)).toBe(true);
    expect(onStreet(38, 0)).toBe(true);
  });
});

describe('V26-81: the landmarks face the viewer (V26-76 withdrawn); V26-87: Nhà hàng faces the centre', () => {
  it('[019:§7] every landmark of the town faces south, towards the viewer, except Nhà hàng facing east to the park; each door in front of it', () => {
    const ids = [
      'conv1',
      'conv2',
      'conv3',
      'conv4',
      'conv5',
      'conv6',
      'conv7',
      'community',
      'lucky',
    ] as const;
    const ways = new Set<string>();
    for (const id of ids) {
      const p = ITEM_PLANS[id];
      const f = facing(p);
      ways.add(`${f.x},${f.z}`);
      expect(f, id).toEqual(id === 'conv1' ? { x: 1, z: 0 } : { x: 0, z: 1 });
      // the door is in front of the building's footprint
      const q = ahead(p, 0.0);
      expect(
        Math.abs(q.x - p.x) * Math.abs(f.x) + Math.abs(q.z - p.z) * Math.abs(f.z),
        id,
      ).toBeGreaterThan((Math.abs(f.x) * p.w + Math.abs(f.z) * p.d) / 2);
    }
    expect(ways.size).toBe(2);
  });

  it('[022:§7] V26-87: the restaurant opens east, towards the park; its door reaches the street east of its block', () => {
    const p = ITEM_PLANS.conv1;
    expect(isWalkable(grid, p.door.x, p.door.z)).toBe(true);
    expect(p.door.x).toBeGreaterThan(p.x + p.w / 2);
    expect(findPath(grid, p.door, SPAWN).points.length).toBeGreaterThan(0);
  });
});

describe('V26-76: streets of the centre — road signs, the covered walk round the park (V26-77: no street trees)', () => {
  it('[019:§7] signs and traffic lights stand at the centre crossings, a pergola runs round the park; all are obstacles and every door is still reached', () => {
    const signs = allFurniture().filter((f) => f.kind === 'sign');
    const lights = allFurniture().filter((f) => f.kind === 'signal');
    expect(signs.length).toBeGreaterThanOrEqual(6);
    // V26-79: one traffic light per crossroads of the centre (four arms), never on the park
    expect(lights.length).toBeGreaterThanOrEqual(4);
    expect(lights.length).toBeLessThanOrEqual(8);
    for (const f of lights) {
      expect(Math.abs(f.x) < PARK_BLOCK.x1 && Math.abs(f.z) < PARK_BLOCK.z1, `${f.x},${f.z}`).toBe(
        false,
      );
      const jx = Math.round(f.x / 10) * 10;
      const near = (v: number, list: readonly number[]) => list.some((c) => Math.abs(c - v) < 1.6);
      expect(near(f.x, X_STREETS) && near(f.z, Z_STREETS), `${f.x},${f.z} ${jx}`).toBe(true);
    }
    expect(new Set(signs.map((f) => f.sign)).size).toBeGreaterThanOrEqual(4);
    for (const f of [...signs, ...lights]) {
      expect(
        f.x >= CORE.x0 && f.x <= CORE.x1 && f.z >= CORE.z0 && f.z <= CORE.z1,
        `${f.x},${f.z}`,
      ).toBe(true);
      expect(isWalkable(grid, f.x, f.z), `${f.x},${f.z}`).toBe(false);
    }
    // V26-82: the covered walk round the park is withdrawn; the park's entrances stay open
    for (const [x, z] of [
      [0, -8.6],
      [0, 8.6],
      [-8.6, 0],
      [8.6, 0],
    ] as const)
      expect(isWalkable(grid, x, z), `${x},${z}`).toBe(true);
    for (const id of CITY_ITEM_IDS) {
      const d = ITEM_PLANS[id].door;
      expect(findPath(grid, SPAWN, d).points.at(-1), id).toEqual(d);
    }
  });
});

describe('019 walking always ends (QA run 2026-12-03-1107: TC-073, TC-066 "S26 treo")', () => {
  /** A walk along the path: ends at its last point, never stuck half-way. */
  const walkEnds = (points: { x: number; z: number }[], length: number) => {
    const end = positionAt(points, ((length + 1) / WALK_SPEED) * 1000);
    expect(end.walking).toBe(false);
    return end;
  };
  const timed = <T>(f: () => T): [T, number] => {
    const t0 = performance.now();
    const out = f();
    return [out, performance.now() - t0];
  };

  it('[019:AC-12.4] TC-073: the plaza → (−20; 30,55) — the door of Siêu thị & chợ — is found and walked to the end', () => {
    const to = nearestWalkable(grid, -20, 30.55);
    const p = findPath(grid, SPAWN, to);
    expect(p.points.at(-1)).toEqual(to);
    const end = walkEnds(p.points, p.length);
    expect(Math.hypot(end.x + 20, end.z - 30.55)).toBeLessThan(0.01);
    // from where the QA run saw the page stop (−18,3; 30,5) the rest of the walk ends too
    const rest = findPath(grid, nearestWalkable(grid, -18.3, 30.5), to);
    expect(walkEnds(rest.points, rest.length).x).toBeCloseTo(-20, 5);
  });

  it('[019:AC-12.4] TC-066 step 5: from the back yard to the meadow point by the west forest edge and to the temple door', () => {
    const from = nearestWalkable(grid, -17.62, -16.02);
    for (const goal of [
      { x: MAP.x0 + 1.5, z: 4 },
      { x: ITEM_PLANS.temple.door.x, z: ITEM_PLANS.temple.door.z },
    ]) {
      const to = nearestWalkable(grid, goal.x, goal.z);
      const p = findPath(grid, from, to);
      expect(p.points.at(-1), JSON.stringify(goal)).toEqual(to);
      walkEnds(p.points, p.length);
    }
  });

  /** The quickest of 3 runs (ms): a garbage-collection pause on a busy machine is not the function's own time. */
  const quickest = (f: () => unknown) => Math.min(...[0, 1, 2].map(() => timed(f)[1]));

  it('[019:AC-12.5] the nearest walkable point of a point far from the walkable ground answers at once', () => {
    // grid corners and the forest beyond the map edge: up to ~40 m from the walkable ground (the square-by-square ring
    // scan took ~0,3 s here and up to 1,3 s elsewhere; a point that is not a number scanned the whole grid for 6 s)
    const e = WALK_EDGE + 4;
    for (const [x, z] of [
      [-e, -e],
      [e, -e],
      [-e, e],
      [e, e],
      [0, -e],
      [-94.6, -89.1],
      [-102.1, 71.6],
      [72.4, -50.6],
      [Number.NaN, 4],
      [4, Number.NaN],
      [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY],
    ] as const) {
      const p = nearestWalkable(grid, x, z);
      expect(isWalkable(grid, p.x, p.z), `nearestWalkable(${x}, ${z})`).toBe(true);
      const ms = quickest(() => nearestWalkable(grid, x, z));
      expect(ms, `nearestWalkable(${x}, ${z}) took ${ms.toFixed(1)} ms`).toBeLessThan(40);
    }
  });

  it('[019:AC-12.5] every point on and 8 m around the map (every 1 m) has a walkable nearest point, found within a bound', () => {
    for (let x = MAP.x0 - 8; x <= MAP.x1 + 8; x += 1)
      for (let z = MAP.z0 - 8; z <= MAP.z1 + 8; z += 1) {
        const [p, ms] = timed(() => nearestWalkable(grid, x, z));
        expect(isWalkable(grid, p.x, p.z), `nearestWalkable(${x}, ${z})`).toBe(true);
        expect(ms, `nearestWalkable(${x}, ${z}) took ${ms.toFixed(0)} ms`).toBeLessThan(1000);
      }
  }, 120_000);

  it('[019:AC-12.4] from the plaza a path to a goal every 8 m all over the map is found within a bound and walked to its end', () => {
    for (let x = MAP.x0 + 0.7; x <= MAP.x1; x += 8)
      for (let z = MAP.z0 + 0.7; z <= MAP.z1; z += 8) {
        const to = nearestWalkable(grid, x, z);
        const [p, ms] = timed(() => findPath(grid, SPAWN, to));
        expect(ms, `findPath → (${x}, ${z}) took ${ms.toFixed(0)} ms`).toBeLessThan(1500);
        expect(p.points.at(-1), `findPath → (${x}, ${z})`).toEqual(to);
        expect(p.points.every((q) => Number.isFinite(q.x) && Number.isFinite(q.z))).toBe(true);
        walkEnds(p.points, p.length);
      }
  }, 300_000);
});

describe('020 server walk search stays cheap with many walkers (perf plan P3-6, R15)', () => {
  /** Short walks that need the grid search (not a straight line): what bots and HVs mostly ask for. */
  const shortDetours = (() => {
    const out: { a: { x: number; z: number }; b: { x: number; z: number } }[] = [];
    for (let x = MAP.x0 + 3; x <= MAP.x1 - 8 && out.length < 120; x += 7.3)
      for (let z = MAP.z0 + 3; z <= MAP.z1 - 8 && out.length < 120; z += 6.1) {
        if (!isWalkable(grid, x, z)) continue;
        const a = nearestWalkable(grid, x, z);
        const b = nearestWalkable(grid, x + 5, z + 4);
        if (findPath(grid, a, b).points.length > 2) out.push({ a, b });
      }
    return out;
  })();

  it('[020:NFR-2] a short detour does not pay for clearing the whole grid (≈ 6 MB) on every search', () => {
    expect(shortDetours.length).toBeGreaterThan(40);
    const cells = grid.n * grid.n;
    const gScore = new Float32Array(cells);
    const came = new Int32Array(cells);
    const closed = new Uint8Array(cells);
    // what one search used to pay before its first step, measured on this machine at this moment
    const clearing = () => {
      const t0 = performance.now();
      for (let k = 0; k < 20; k++) {
        gScore.fill(Infinity);
        came.fill(-1);
        closed.fill(0);
      }
      return (performance.now() - t0) / 20;
    };
    const search = () => {
      const t0 = performance.now();
      for (const { a, b } of shortDetours) findPath(grid, a, b);
      return (performance.now() - t0) / shortDetours.length;
    };
    // interleaved, the quickest of 5 each: a busy machine slows both alike
    const clear: number[] = [];
    const find: number[] = [];
    for (let k = 0; k < 5; k++) {
      clear.push(clearing());
      find.push(search());
    }
    const ms = Math.min(...find);
    const fill = Math.min(...clear);
    expect(
      ms,
      `mean ${ms.toFixed(3)} ms per short search, clearing ${fill.toFixed(3)} ms`,
    ).toBeLessThan(fill);
  });

  it('[020:NFR-5] a search never depends on the searches before it — the same route as on a fresh grid', () => {
    // long searches first leave every buffer of the shared grid dirty
    findPath(
      grid,
      nearestWalkable(grid, MAP.x0 + 1, MAP.z0 + 1),
      nearestWalkable(grid, MAP.x1 - 1, MAP.z1 - 1),
    );
    for (const { a, b } of shortDetours.slice(0, 25)) {
      const fresh = findPath({ n: grid.n, ok: grid.ok }, a, b);
      expect(findPath(grid, a, b)).toEqual(fresh);
      expect(findPath(grid, b, a)).toEqual(findPath({ n: grid.n, ok: grid.ok }, b, a));
    }
    // unreachable goal (an obstacle cell) still answers "stay"
    const blocked = { x: ITEM_PLANS.store.door.x, z: ITEM_PLANS.store.door.z };
    expect(findPath(grid, SPAWN, blocked).points.at(-1)).toEqual(
      findPath({ n: grid.n, ok: grid.ok }, SPAWN, blocked).points.at(-1),
    );
  });
});

/**
 * Perf plan P1-4 (V26-99): the walk grid as it was built before the fast raster — kept verbatim as the reference the
 * fast build must match cell for cell.
 */
function referenceWalkGrid(): { n: number; ok: Uint8Array } {
  const toCell = (v: number): number => Math.floor((v + WALK_EDGE) / CELL);
  const cellCentre = (i: number): number => -WALK_EDGE + (i + 0.5) * CELL;
  type Seg = { ax: number; az: number; bx: number; bz: number };
  const segDistance = (x: number, z: number, s: Seg): number => {
    const dx = s.bx - s.ax;
    const dz = s.bz - s.az;
    const len2 = dx * dx + dz * dz;
    const t = len2 ? Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / len2)) : 0;
    return Math.hypot(x - (s.ax + dx * t), z - (s.az + dz * t));
  };
  const covers = (b: Blocker, x: number, z: number, grow = 0): boolean => {
    if (b.kind === 'disc') return Math.hypot(x - b.x, z - b.z) <= b.r + grow;
    if (b.kind === 'rect')
      return x >= b.x0 - grow && x <= b.x1 + grow && z >= b.z0 - grow && z <= b.z1 + grow;
    return segDistance(x, z, b) <= b.half + grow;
  };
  const POND_BLOCK = POND.r + 0.12;
  const BRIDGE_DECK: Seg = (() => {
    const ux = -Math.sin(BRIDGE_ANGLE);
    const uz = Math.cos(BRIDGE_ANGLE);
    const half = BRIDGE_HALF_LENGTH + 0.6;
    return {
      ax: BRIDGE_MID.x - ux * half,
      az: BRIDGE_MID.z - uz * half,
      bx: BRIDGE_MID.x + ux * half,
      bz: BRIDGE_MID.z + uz * half,
    };
  })();
  const n = Math.ceil((2 * WALK_EDGE) / CELL);
  const raw = new Uint8Array(n * n);
  const R = CHIBI_RADIUS;
  const span = (lo: number, hi: number): [number, number] => [
    Math.max(0, toCell(lo)),
    Math.min(n - 1, toCell(hi)),
  ];
  const paint = (
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    inside: (x: number, z: number) => boolean,
    value: 0 | 1,
  ) => {
    const [i0, i1] = span(x0, x1);
    const [j0, j1] = span(z0, z1);
    for (let j = j0; j <= j1; j++) {
      const z = cellCentre(j);
      for (let i = i0; i <= i1; i++) if (inside(cellCentre(i), z)) raw[j * n + i] = value;
    }
  };
  paint(MAP.x0 + R, MAP.x1 - R, MAP.z0 + R, MAP.z1 - R, () => true, 1);
  const pr = POND_BLOCK + R;
  paint(
    POND.x - pr,
    POND.x + pr,
    POND.z - pr,
    POND.z + pr,
    (x, z) => Math.hypot(x - POND.x, z - POND.z) <= pr,
    0,
  );
  const deck = BRIDGE_DECK_HALF - R;
  paint(
    Math.min(BRIDGE_DECK.ax, BRIDGE_DECK.bx) - deck,
    Math.max(BRIDGE_DECK.ax, BRIDGE_DECK.bx) + deck,
    Math.min(BRIDGE_DECK.az, BRIDGE_DECK.bz) - deck,
    Math.max(BRIDGE_DECK.az, BRIDGE_DECK.bz) + deck,
    (x, z) => segDistance(x, z, BRIDGE_DECK) <= deck,
    1,
  );
  for (const s of RIVER_WATER) {
    const r = s.half + R;
    paint(
      Math.min(s.ax, s.bx) - r,
      Math.max(s.ax, s.bx) + r,
      Math.min(s.az, s.bz) - r,
      Math.max(s.az, s.bz) + r,
      (x, z) => segDistance(x, z, s) <= r,
      0,
    );
  }
  for (const b of RIVER_BRIDGES) {
    const hw = b.half - R;
    paint(
      b.x - hw,
      b.x + hw,
      b.z - b.len,
      b.z + b.len,
      (x, z) => Math.abs(x - b.x) <= hw && Math.abs(z - b.z) <= b.len,
      1,
    );
  }
  for (const b of cityBlockers()) {
    const [x0, x1, z0, z1] =
      b.kind === 'disc'
        ? [b.x - b.r, b.x + b.r, b.z - b.r, b.z + b.r]
        : b.kind === 'rect'
          ? [b.x0, b.x1, b.z0, b.z1]
          : [
              Math.min(b.ax, b.bx) - b.half,
              Math.max(b.ax, b.bx) + b.half,
              Math.min(b.az, b.bz) - b.half,
              Math.max(b.az, b.bz) + b.half,
            ];
    paint(x0 - R, x1 + R, z0 - R, z1 + R, (x, z) => covers(b, x, z, R), 0);
  }
  const ok = new Uint8Array(n * n);
  const start = toCell(SPAWN.z) * n + toCell(SPAWN.x);
  if (!raw[start]) return { n, ok };
  const queue = new Int32Array(n * n);
  let head = 0;
  let tail = 0;
  queue[tail++] = start;
  ok[start] = 1;
  while (head < tail) {
    const c = queue[head++] ?? 0;
    const i = c % n;
    if (i > 0 && raw[c - 1] && !ok[c - 1]) {
      ok[c - 1] = 1;
      queue[tail++] = c - 1;
    }
    if (i < n - 1 && raw[c + 1] && !ok[c + 1]) {
      ok[c + 1] = 1;
      queue[tail++] = c + 1;
    }
    if (c >= n && raw[c - n] && !ok[c - n]) {
      ok[c - n] = 1;
      queue[tail++] = c - n;
    }
    if (c < n * n - n && raw[c + n] && !ok[c + n]) {
      ok[c + n] = 1;
      queue[tail++] = c + n;
    }
  }
  return { n, ok };
}

/** FNV-1a over the grid size and every cell. */
const gridHash = (g: { n: number; ok: Uint8Array }): string => {
  let h = 0x811c9dc5 ^ g.n;
  for (let c = 0; c < g.ok.length; c++) h = Math.imul(h ^ (g.ok[c] ?? 0), 0x01000193);
  return `${g.n}:${g.ok.length}:${(h >>> 0).toString(16)}`;
};

/** Best of `runs` timings of `fn` in ms (the best run is the least disturbed by the machine's load). */
const bestMs = (fn: () => unknown, runs: number): number => {
  let best = Infinity;
  for (let r = 0; r < runs; r++) {
    const t0 = performance.now();
    fn();
    best = Math.min(best, performance.now() - t0);
  }
  return best;
};

describe('perf plan P1-4: the walk grid off the critical path (V26-99)', () => {
  const referenceStart = performance.now();
  const reference = referenceWalkGrid();
  const referenceColdMs = performance.now() - referenceStart;

  it('[020:NFR-5] the fast raster gives the very same grid as the reference build, cell for cell', () => {
    const fresh = buildWalkGrid({ fresh: true });
    expect(fresh.n).toBe(reference.n);
    expect(gridHash(fresh)).toBe(gridHash(reference));
    let diff = 0;
    for (let c = 0; c < reference.ok.length; c++) if (fresh.ok[c] !== reference.ok[c]) diff++;
    expect(diff).toBe(0);
    expect(gridHash(grid)).toBe(gridHash(reference));
  });

  it('[020:NFR-5] the grid is built once per process: later calls return the same grid', () => {
    expect(buildWalkGrid()).toBe(grid);
    expect(buildWalkGrid()).toBe(buildWalkGrid());
    // (compared by identity only: `not.toBe` deep-compares the ~900 000 cells for its hint)
    expect(buildWalkGrid({ fresh: true }) === grid).toBe(false);
  });

  it('[019:NFR-2] a full build of the walk grid takes ≤ 40 ms (mid phones ≈ 4× → under the 200 ms long-task budget)', () => {
    // (the reference ran cold once above, in `describe`)
    const before = bestMs(referenceWalkGrid, 3);
    const after = bestMs(() => buildWalkGrid({ fresh: true }), 7);
    console.info(
      `walk grid ${reference.n}² — cold: reference ${referenceColdMs.toFixed(1)} ms, fast ${coldMs.toFixed(1)} ms; ` +
        `warm best: reference ${before.toFixed(1)} ms, fast ${after.toFixed(1)} ms`,
    );
    // the build a process really pays is the first, cold one; the warm one shows the machine is not overloaded
    expect(after).toBeLessThanOrEqual(40);
    expect(coldMs).toBeLessThanOrEqual(40);
  });
});
