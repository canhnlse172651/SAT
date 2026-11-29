import { describe, expect, it } from 'vitest';
import {
  HOTEL_MEETS,
  HOTEL_ROOM,
  HOTEL_STORY,
  METRE,
  STORY_DEFS,
  buildGrid,
  checkStory,
  convTopic,
  nearestRoomPoint,
  placeAt,
  roomPath,
  roomWalkable,
} from '../index.js';
import { HOTEL_STORY_SCRIPT, SCRIPTS, STORY_SCRIPTS } from './scripts.js';

const at = <T>(list: readonly T[], i: number): T => list[i] as T;

describe('022 V26-61 the hotel story (AC-11.11, AC-11.12, AC-27.1, NFR-4)', () => {
  it('[022:AC-27.1] Khách sạn is the first topic 2 – 8 switched to the 3D story', () => {
    expect(Object.keys(STORY_DEFS)).toEqual(['nha-hang', 'khach-san']);
    expect(STORY_SCRIPTS['khach-san']).toBe(HOTEL_STORY_SCRIPT);
  });

  it('[022:AC-11.11] 3 stages = situations 2.1, 2.2, 2.3 with their names, levels and every line word for word', () => {
    const topic = convTopic('khach-san');
    expect(HOTEL_STORY.stages.map((s) => s.situation)).toEqual([
      'khach-san-1',
      'khach-san-2',
      'khach-san-3',
    ]);
    HOTEL_STORY.stages.forEach((s, i) => {
      const sit = at(topic?.situations ?? [], i);
      expect([s.name, s.hanzi, s.pinyin, s.level]).toEqual([
        sit.name,
        sit.hanzi,
        sit.pinyin,
        sit.level,
      ]);
      const stage = at(HOTEL_STORY_SCRIPT.stages, i);
      const original = SCRIPTS[`khach-san-${i + 1}`];
      expect(stage.lines).toEqual(original?.lines);
      expect(stage.words).toEqual(original?.words);
      expect(stage.context.length).toBeGreaterThan(0);
    });
  });

  it('[022:AC-11.12] passes the machine checks: 2 interludes without lines, totals within limits', () => {
    expect(checkStory(HOTEL_STORY_SCRIPT, HOTEL_STORY)).toEqual([]);
    expect(HOTEL_STORY_SCRIPT.interludes.map((i) => i.after)).toEqual([1, 2]);
    for (const it of HOTEL_STORY_SCRIPT.interludes)
      expect(it.steps.filter((s) => 'line' in s)).toEqual([]);
  });
});

describe('022 V26-61 the hotel lobby (AC-14.3, AC-14.4, AC-15.2, AC-16.4)', () => {
  const grid = buildGrid(HOTEL_ROOM);

  it('[022:AC-16.4] every meet point is walkable and the farthest walk takes 2 – 5 s', () => {
    for (const m of Object.values(HOTEL_MEETS)) expect(roomWalkable(grid, m.x, m.z)).toBe(true);
    const walk = (a: { x: number; z: number }, b: { x: number; z: number }) =>
      roomPath(grid, nearestRoomPoint(grid, a), nearestRoomPoint(grid, b)).length /
      HOTEL_ROOM.speed;
    for (const [a, b] of [
      [HOTEL_MEETS.door, HOTEL_MEETS.desk],
      [HOTEL_MEETS.lift, HOTEL_MEETS.desk],
      [HOTEL_MEETS.desk, HOTEL_MEETS.lift],
    ] as const) {
      const s = walk(a, b);
      expect(s).toBeGreaterThanOrEqual(2);
      expect(s).toBeLessThanOrEqual(5);
    }
  });

  it('[022:AC-14.3] a new run: the HV with the suitcase at the door, the receptionist behind the desk', () => {
    const s = HOTEL_ROOM.start();
    expect(s.at.you).toMatchObject({ x: HOTEL_MEETS.door.x, z: HOTEL_MEETS.door.z });
    expect(s.props).toContain('suitcase');
    expect(s.at.reception?.z).toBeLessThan(-3.4);
    expect(s.at.guest1?.pose).toBe('sit');
    expect(Math.hypot((s.at.bellboy?.x ?? 0) + 2.8, (s.at.bellboy?.z ?? 0) - 3.75)).toBeLessThan(
      1.5 * METRE,
    );
  });

  it('[022:AC-14.4] after stage 1 the HV is at the lift without the suitcase; after stage 2 with it', () => {
    const s1 = placeAt(HOTEL_ROOM, HOTEL_STORY_SCRIPT, 1);
    expect(s1.at.you).toMatchObject({ x: HOTEL_MEETS.lift.x, z: HOTEL_MEETS.lift.z });
    expect(s1.props).not.toContain('suitcase');
    const s2 = placeAt(HOTEL_ROOM, HOTEL_STORY_SCRIPT, 2);
    expect(s2.at.you).toMatchObject({ x: HOTEL_MEETS.lift.x, z: HOTEL_MEETS.lift.z });
    expect(s2.props).toContain('suitcase');
    expect(HOTEL_ROOM.atAfter).toEqual(['door', 'lift', 'lift']);
  });
});
