import { describe, expect, it } from 'vitest';
import {
  CITY_ERROR_CODES,
  CITY_ITEM_IDS,
  TALK_SIGN,
  CITY_MESSAGE_MAX,
  CITY_RULES,
  CITY_TEXT,
  AIRSIDE,
  ALL_FURNITURE,
  APRON,
  BARRIER,
  BLOCKERS,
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

const grid = buildWalkGrid();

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

  it('[019:AC-12.7] [022:AC-2.8] the plaza → farthest door walk in town (Phố giao tiếp included) takes 3 – 8 s', () => {
    const town = CITY_ITEM_IDS.filter(
      (id) => id !== 'airport' && id !== 'station' && id !== 'temple',
    );
    const longest = Math.max(
      ...town.map((id) => findPath(grid, SPAWN, ITEM_PLANS[id].door).length),
    );
    expect(longest / WALK_SPEED).toBeGreaterThanOrEqual(3);
    expect(longest / WALK_SPEED).toBeLessThanOrEqual(8);
  });

  it('[020:AC-2.1] positionAt walks a path at the walking speed and stops at its end', () => {
    const path = [
      { x: 0, z: 0 },
      { x: 4.6, z: 0 },
      { x: 4.6, z: 4.6 },
    ];
    expect(positionAt(path, 0)).toEqual({ x: 0, z: 0, walking: true, heading: Math.PI / 2 });
    const half = positionAt(path, 1000);
    expect(half.x).toBeCloseTo(4.6);
    expect(half.z).toBeCloseTo(0);
    const later = positionAt(path, 1500);
    expect(later.z).toBeCloseTo(2.3);
    expect(later.walking).toBe(true);
    expect(positionAt(path, 5000)).toMatchObject({ x: 4.6, z: 4.6, walking: false });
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
    expect(cityStreamQuerySchema.parse({ tab: 't1', mode: '2d' })).toMatchObject({
      tab: 't1',
      mode: '2d',
    });
    expect(cityStreamQuerySchema.safeParse({ tab: '', mode: '3d' }).success).toBe(false);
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

  it('[021:AC-2.1] the lucky number shop is one more shop outside the lot, right beside Cửa hàng on its street', () => {
    // right after the 6 buildings of 019 (022's topic buildings follow it)
    expect(CITY_ITEM_IDS.indexOf('lucky')).toBe(6);
    const lucky = box('lucky');
    const store = box('store');
    expect(overlaps(lucky, LOT_BLOCK)).toBe(false);
    // same street, same building line: both fronts face street z = −10
    expect(lucky.z1).toBeCloseTo(store.z1);
    expect(ITEM_PLANS.lucky.door.z).toBeCloseTo(ITEM_PLANS.store.door.z);
    // neighbours: nothing between them, at most half a metre apart
    const gap = Math.max(lucky.x0 - store.x1, store.x0 - lucky.x1);
    expect(gap).toBeGreaterThan(0);
    expect(gap).toBeLessThanOrEqual(0.5);
    expect(onStreet(ITEM_PLANS.lucky.door.x, ITEM_PLANS.lucky.door.z)).toBe(true);
  });

  it('[022:AC-2.1] Phố giao tiếp: 7 topic buildings along one street outside the park and the lot, the sign at its head; topic 8 = the two outskirts places (V26-57)', () => {
    const conv = CITY_ITEM_IDS.filter((id) => id.startsWith('conv'));
    expect(conv).toEqual(['conv1', 'conv2', 'conv3', 'conv4', 'conv5', 'conv6', 'conv7']);
    // #8 – #16 of §7: the street's seven, then "Sân bay" (#15) and "Ga tàu" (#16); 024 adds "Chùa" (#17) last
    expect(CITY_ITEM_IDS.slice(-10)).toEqual([...conv, 'airport', 'station', 'temple']);
    const fronts = new Set(conv.map((id) => box(id).z1.toFixed(2)));
    expect(fronts.size).toBe(1);
    for (const id of conv) {
      expect(overlaps(box(id), PARK_BLOCK), id).toBe(false);
      expect(overlaps(box(id), LOT_BLOCK), id).toBe(false);
      expect(onStreet(ITEM_PLANS[id].door.x, ITEM_PLANS[id].door.z), id).toBe(true);
    }
    // west to east in §7 order
    const xs = conv.map((id) => ITEM_PLANS[id].x);
    expect([...xs].sort((a, b) => a - b)).toEqual(xs);
    // the signboard stands where the street is nearest the park, its head point walkable in front of it
    const nearest = Math.min(...conv.map((id) => Math.abs(ITEM_PLANS[id].x)));
    expect(Math.abs(TALK_SIGN.x)).toBeLessThan(nearest);
    const head = destinationPoint(grid, 'talk');
    expect(isWalkable(grid, head.x, head.z)).toBe(true);
    expect(Math.hypot(head.x - TALK_SIGN.x, head.z - TALK_SIGN.z)).toBeLessThan(2);
  });

  it('[019:AC-4.2] no two buildings overlap and every door point is on the lot paving or a sidewalk', () => {
    for (const a of CITY_ITEM_IDS)
      for (const b of CITY_ITEM_IDS)
        if (a < b) expect(overlaps(box(a), box(b)), `${a}/${b}`).toBe(false);
    for (const id of CITY_ITEM_IDS) {
      const d = ITEM_PLANS[id].door;
      // 022 V26-57: the outskirts doors stand on the forecourt road's sidewalk
      expect(
        onLotPaving(d.x, d.z) || onStreet(d.x, d.z) || onOutRoad(d.x, d.z) || onTemplePath(d.x, d.z),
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
      ...ALL_FURNITURE.map((f): [number, number, string] => [f.x, f.z, f.kind]),
    ];
    for (const [x, z, what] of blocked)
      expect(isWalkable(grid, x, z), `${what} ${x},${z}`).toBe(false);
    expect(BLOCKERS.length).toBeGreaterThan(houses.length + TOWN_DECOR.trees.length);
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

  it('[019:AC-14.2] [021:AC-2.5] [022:AC-2.6] [022:AC-24.2] [024:AC-3.1] the ten "Chỉ đường" destinations are walkable points in order', () => {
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
    ]);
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
    expect(BARRIER.x1).toBeGreaterThanOrEqual(MAP.x1);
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
    expect(isWalkable(grid, MAP.x1 - 0.8, OUTSKIRTS.z0 + 5)).toBe(true);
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
  const inside = (r: Rect, x: number, z: number) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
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
    // the strip runs the whole height of the map, so the two outskirts never meet
    expect(WEST_BARRIER.z0).toBeLessThanOrEqual(MAP.z0);
    expect(WEST_BARRIER.z1).toBeGreaterThanOrEqual(MAP.z1);
    expect(apart(WEST_OUTSKIRTS, OUTSKIRTS)).toBe(true);
    // the rest of the strip west of the forest (outside the zone) is forest too
    for (const z of [WEST_OUTSKIRTS.z0 - 3, WEST_OUTSKIRTS.z1 + 3, MAP.z1 - 2])
      expect(isWalkable(grid, (WEST_OUTSKIRTS.x0 + WEST_OUTSKIRTS.x1) / 2, z), `woods z=${z}`).toBe(false);
  });

  it('[024:AC-2.1] one compound 22 – 26 m wide and 14 – 18 m deep, alone in the zone, door ≥ 30 m from "Sân bay" and "Ga tàu"', () => {
    const box = rectOfPlan(t);
    expect(inside(WEST_OUTSKIRTS, box.x0, box.z0) && inside(WEST_OUTSKIRTS, box.x1, box.z1)).toBe(true);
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
