import { describe, expect, it } from 'vitest';
import {
  CITY_ERROR_CODES,
  CITY_ITEM_IDS,
  CITY_MESSAGE_MAX,
  CITY_RULES,
  CITY_TEXT,
  ITEM_PLANS,
  METRE,
  NEAR_UNITS,
  PARK,
  SPAWN,
  WALK_SPEED,
  buildWalkGrid,
  cityBlockBodySchema,
  cityMoveBodySchema,
  cityStreamQuerySchema,
  cityTextSchema,
  clampVisible,
  findPath,
  isWalkable,
  nearestWalkable,
  positionAt,
  visibleLength,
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

  it('[019:AC-12.5] the walkable point nearest the pond is on the ring path, near the pond', () => {
    const p = nearestWalkable(grid, PARK.x, PARK.z);
    expect(isWalkable(grid, p.x, p.z)).toBe(true);
    expect(Math.hypot(p.x - PARK.x, p.z - PARK.z)).toBeLessThan(PARK.ring + 0.5);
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
