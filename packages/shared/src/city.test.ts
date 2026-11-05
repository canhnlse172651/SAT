import { describe, expect, it } from 'vitest';
import {
  CITY_ERROR_CODES,
  CITY_ITEM_IDS,
  CITY_MESSAGE_MAX,
  CITY_RULES,
  CITY_TEXT,
  CAROUSEL,
  CELL,
  FOUNTAIN_R,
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

  it('[019:AC-12.7] the plaza → farthest door walk takes 3 – 8 s at the walking speed', () => {
    const longest = Math.max(
      ...CITY_ITEM_IDS.map((id) => findPath(grid, SPAWN, ITEM_PLANS[id].door).length),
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

  it('[019:AC-4.2] no two buildings overlap and every door point is on the lot paving or a sidewalk', () => {
    for (const a of CITY_ITEM_IDS)
      for (const b of CITY_ITEM_IDS)
        if (a < b) expect(overlaps(box(a), box(b)), `${a}/${b}`).toBe(false);
    for (const id of CITY_ITEM_IDS) {
      const d = ITEM_PLANS[id].door;
      expect(onLotPaving(d.x, d.z) || onStreet(d.x, d.z), id).toBe(true);
    }
  });

  it('[019:AC-12.2] the start point is on the plaza in the middle of the park', () => {
    expect(Math.hypot(SPAWN.x - PLAZA.x, SPAWN.z - PLAZA.z)).toBeLessThan(PLAZA.r);
    expect(Math.hypot(SPAWN.x - PLAZA.x, SPAWN.z - PLAZA.z)).toBeGreaterThan(FOUNTAIN_R);
    expect([PLAZA.x, PLAZA.z]).toEqual([0, 0]);
  });

  it('[019:§7] park paths, the bridge, the courtyard and the gate are walkable; lawn, pond, gazebo and carousel are not', () => {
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
    ] as const)
      expect(isWalkable(grid, x, z), `${x},${z}`).toBe(true);
    for (const [x, z] of [
      [-3.2, 2.4],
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
