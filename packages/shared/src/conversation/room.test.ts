import { describe, expect, it } from 'vitest';
import { METRE } from '../city.js';
import {
  CASHIER_COUNTER,
  KITCHEN_COUNTER,
  MEETS,
  ROOM_TABLES,
  ROOM_WALK_SPEED,
  SEATS,
  STORY_MOVES,
  applyMove,
  buildRoomGrid,
  moveWalks,
  nearestRoomPoint,
  roomPath,
  roomStart,
  roomWalkable,
  sceneAt,
  type RestaurantState,
} from './index.js';
import { RESTAURANT_STORY_SCRIPT } from './story-restaurant.js';

const grid = buildRoomGrid();
const dist = (a: { x: number; z: number }, b: { x: number; z: number }) =>
  Math.hypot(a.x - b.x, a.z - b.z);

describe('022 V26-55 dining room plan (AC-15.2, §7 "Phòng ăn", "Điểm gặp")', () => {
  it('[022:AC-15.2] has at least 6 tables, your table among them with two empty facing chairs', () => {
    expect(ROOM_TABLES.length).toBeGreaterThanOrEqual(6);
    const yours = ROOM_TABLES.filter((t) => t.yours);
    expect(yours).toHaveLength(1);
    expect(ROOM_TABLES.filter((t) => t.guests > 0).length).toBeGreaterThanOrEqual(2);
    expect(SEATS.you.heading).toBeCloseTo(-SEATS.friend.heading);
  });

  it('[022:AC-16.2] every meet point stands on the walkable floor; tables, counters and seats do not', () => {
    for (const m of Object.values(MEETS)) expect(roomWalkable(grid, m.x, m.z)).toBe(true);
    for (const t of ROOM_TABLES) expect(roomWalkable(grid, t.x, t.z)).toBe(false);
    expect(roomWalkable(grid, SEATS.you.x, SEATS.you.z)).toBe(false);
    const k = KITCHEN_COUNTER;
    expect(roomWalkable(grid, (k.x0 + k.x1) / 2, (k.z0 + k.z1) / 2)).toBe(false);
    const c = CASHIER_COUNTER;
    expect(roomWalkable(grid, (c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2)).toBe(false);
  });

  it('[022:AC-16.4] the kitchen counter is the meet point farthest from the door', () => {
    const fromDoor = (id: keyof typeof MEETS) => dist(MEETS.door, MEETS[id]);
    expect(fromDoor('kitchen')).toBeGreaterThan(fromDoor('table'));
    expect(fromDoor('kitchen')).toBeGreaterThan(fromDoor('cashier'));
  });
});

describe('022 V26-55 walking in the room (AC-16.3, AC-16.4)', () => {
  const clear = (points: { x: number; z: number }[]) => {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      if (!a || !b) continue;
      const steps = Math.ceil(dist(a, b) / 0.04);
      for (let k = 0; k <= steps; k++) {
        const x = a.x + ((b.x - a.x) * k) / steps;
        const z = a.z + ((b.z - a.z) * k) / steps;
        if (!roomWalkable(grid, x, z)) return false;
      }
    }
    return true;
  };

  it('[022:AC-16.4] door → kitchen counter goes around tables, not through them, in 2 – 5 s', () => {
    const p = roomPath(grid, MEETS.door, MEETS.kitchen);
    expect(p.points[0]).toEqual({ x: MEETS.door.x, z: MEETS.door.z });
    expect(p.points[p.points.length - 1]).toEqual({ x: MEETS.kitchen.x, z: MEETS.kitchen.z });
    expect(clear(p.points)).toBe(true);
    const seconds = p.length / ROOM_WALK_SPEED;
    expect(seconds).toBeGreaterThanOrEqual(2);
    expect(seconds).toBeLessThanOrEqual(5);
  });

  it('[022:AC-16.4] the smoothed route is never longer than the grid route and straight when the way is clear', () => {
    for (const [a, b] of [
      [MEETS.door, MEETS.kitchen],
      [MEETS.table, MEETS.cashier],
      [MEETS.kitchen, MEETS.door],
    ] as const) {
      const p = roomPath(grid, a, b);
      expect(p.length).toBeLessThanOrEqual(p.grid + 1e-6);
      expect(clear(p.points)).toBe(true);
    }
    const near = { x: MEETS.door.x - 0.6, z: MEETS.door.z };
    expect(roomPath(grid, MEETS.door, near).points).toHaveLength(2);
  });

  it('[022:AC-16.3] a point that cannot be walked on snaps to the nearest walkable one', () => {
    const t = ROOM_TABLES[0];
    if (!t) throw new Error('no table');
    const p = nearestRoomPoint(grid, { x: t.x, z: t.z });
    expect(roomWalkable(grid, p.x, p.z)).toBe(true);
    expect(dist(p, t)).toBeLessThan(1.6);
    expect(nearestRoomPoint(grid, MEETS.door)).toEqual({ x: MEETS.door.x, z: MEETS.door.z });
  });

  it('[022:AC-16.4] other characters are obstacles too', () => {
    const blocked = buildRoomGrid([{ x: MEETS.cashier.x, z: MEETS.cashier.z, r: 0.25 }]);
    expect(roomWalkable(blocked, MEETS.cashier.x, MEETS.cashier.z)).toBe(false);
    expect(roomWalkable(grid, MEETS.cashier.x, MEETS.cashier.z)).toBe(true);
  });
});

describe('022 V26-55 scene state per checkpoint (AC-14.3, AC-14.4, AC-15.4, AC-16.6)', () => {
  const script = RESTAURANT_STORY_SCRIPT;
  const near = (s: RestaurantState) => dist(s.at.you, s.at.friend) <= 1.5 * METRE;

  it('[022:AC-14.3] a new run: you and your friend just inside the door, waiter at the door, chef and cashier behind their counters', () => {
    const s = roomStart();
    expect(dist(s.at.you, MEETS.door)).toBeLessThan(0.01);
    expect(near(s)).toBe(true);
    expect(dist(s.at.waiter, MEETS.door)).toBeLessThan(1.6);
    expect(s.at.chef.z).toBeLessThan(KITCHEN_COUNTER.z0);
    expect(s.at.cashier.x).toBeGreaterThan(CASHIER_COUNTER.x1);
    expect(s.props).toEqual([]);
    expect(s.props).not.toContain('box');
    expect(sceneAt(script, 0)).toEqual(s);
  });

  it('[022:AC-14.4] after stage 1: both seated at your table, the first dishes served, the waiter waiting near the kitchen', () => {
    const s = sceneAt(script, 1);
    expect(s.at.you).toMatchObject({ x: SEATS.you.x, z: SEATS.you.z, pose: 'sit' });
    expect(s.at.friend).toMatchObject({ x: SEATS.friend.x, z: SEATS.friend.z, pose: 'sit' });
    expect(s.props).toEqual(['beefNoodles', 'dumplings', 'juice']);
    expect(dist(s.at.waiter, MEETS.kitchen)).toBeLessThan(4);
  });

  it('[022:AC-14.4] after stage 2: the swapped dishes, eaten, dumplings left', () => {
    expect(sceneAt(script, 2).props).toEqual(['emptyBowls', 'dumplings']);
  });

  it('[022:AC-14.4] after stage 3: at the kitchen counter facing the chef; after stage 4: at the cashier, the waiter holds the box at the door', () => {
    const s3 = sceneAt(script, 3);
    expect(dist(s3.at.you, MEETS.kitchen)).toBeLessThan(0.01);
    expect(s3.at.you.pose).toBe('stand');
    expect(near(s3)).toBe(true);
    const s4 = sceneAt(script, 4);
    expect(dist(s4.at.you, MEETS.cashier)).toBeLessThan(0.01);
    expect(near(s4)).toBe(true);
    expect(s4.props).toContain('box');
    expect(s4.props.filter((p) => p !== 'box')).toEqual(['emptyBowls']);
    expect(dist(s4.at.waiter, MEETS.door)).toBeLessThan(1.6);
  });

  it('[022:AC-16.6] every scripted walk takes at most 8 s', () => {
    let s = roomStart();
    for (const move of STORY_MOVES) {
      for (const w of moveWalks(move)) {
        const p = roomPath(
          buildRoomGrid(),
          nearestRoomPoint(grid, s.at[w.who]),
          nearestRoomPoint(grid, w.to),
        );
        expect(p.length / ROOM_WALK_SPEED, `${move} ${w.who}`).toBeLessThanOrEqual(8);
      }
      s = applyMove(s, move);
    }
  });
});
