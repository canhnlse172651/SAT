import { describe, expect, it } from 'vitest';
import {
  HOTEL_MEETS,
  HOTEL_ROOM,
  HOTEL_STORY,
  STORY_DEFS,
  SUITE_BOX,
  areaOf,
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

describe('022 V26-61 / V26-62 the hotel story (AC-11.11, AC-11.12, AC-27.1, NFR-4)', () => {
  it('[022:AC-27.1] Khách sạn is the first topic 2 – 8 switched to the 3D story', () => {
    expect(Object.keys(STORY_DEFS).slice(0, 2)).toEqual(['nha-hang', 'khach-san']);
    expect(STORY_SCRIPTS['khach-san']).toBe(HOTEL_STORY_SCRIPT);
  });

  it('[022:AC-11.11] 5 stages (owner V26-62): situations 2.1, 2.2, 2.3 word for word as stages 1, 3, 5; two new stages', () => {
    const topic = convTopic('khach-san');
    expect(HOTEL_STORY.stages.map((s) => [s.n, s.situation ?? null, s.meet, s.speaker])).toEqual([
      [1, 'khach-san-1', 'desk', 'reception'],
      [2, null, 'roomDoor', 'housekeeper'],
      [3, 'khach-san-2', 'phone', 'receptionPhone'],
      [4, null, 'phone', 'roomService'],
      [5, 'khach-san-3', 'desk', 'reception'],
    ]);
    for (const [stage, k] of [
      [0, 1],
      [2, 2],
      [4, 3],
    ] as const) {
      const sit = at(topic?.situations ?? [], k - 1);
      const meta = at(HOTEL_STORY.stages, stage);
      expect([meta.name, meta.hanzi, meta.pinyin, meta.level]).toEqual([
        sit.name,
        sit.hanzi,
        sit.pinyin,
        sit.level,
      ]);
      const original = SCRIPTS[`khach-san-${k}`];
      expect(at(HOTEL_STORY_SCRIPT.stages, stage).lines).toEqual(original?.lines);
      expect(at(HOTEL_STORY_SCRIPT.stages, stage).words).toEqual(original?.words);
    }
    expect(HOTEL_STORY.stages.map((s) => s.name)).toEqual([
      'Nhận phòng',
      'Gặp nhân viên buồng phòng',
      'Báo phòng có vấn đề',
      'Gọi đồ ăn lên phòng',
      'Trả phòng',
    ]);
  });

  it('[022:AC-11.12] passes the machine checks: 4 interludes without lines, totals within limits', () => {
    expect(checkStory(HOTEL_STORY_SCRIPT, HOTEL_STORY)).toEqual([]);
    expect(HOTEL_STORY_SCRIPT.interludes.map((i) => i.after)).toEqual([1, 2, 3, 4]);
    for (const it of HOTEL_STORY_SCRIPT.interludes)
      expect(it.steps.filter((s) => 'line' in s)).toEqual([]);
  });
});

describe('022 V26-62 the hotel: lobby and room 816 (AC-14.3, AC-14.4, AC-15.2, AC-16.4)', () => {
  const grid = buildGrid(HOTEL_ROOM);
  const walk = (a: { x: number; z: number }, b: { x: number; z: number }) =>
    roomPath(grid, nearestRoomPoint(grid, a), nearestRoomPoint(grid, b)).length / HOTEL_ROOM.speed;

  it('[022:AC-16.4] every meet point is walkable and the walks inside an area take 2 – 5 s', () => {
    for (const m of Object.values(HOTEL_MEETS)) expect(roomWalkable(grid, m.x, m.z)).toBe(true);
    for (const [a, b] of [
      [HOTEL_MEETS.door, HOTEL_MEETS.desk],
      [HOTEL_MEETS.desk, HOTEL_MEETS.lift],
      [HOTEL_MEETS.roomDoor, HOTEL_MEETS.phone],
    ] as const) {
      const s = walk(a, b);
      expect(s).toBeGreaterThanOrEqual(2);
      expect(s).toBeLessThanOrEqual(5);
    }
    // the gap between the lobby and the room is not floor
    expect(roomWalkable(grid, 0, -20)).toBe(false);
  });

  it('[022:AC-14.3] a new run: the HV with the suitcase at the lobby door, the receptionist behind the desk', () => {
    const s = HOTEL_ROOM.start();
    expect(s.at.you).toMatchObject({ x: HOTEL_MEETS.door.x, z: HOTEL_MEETS.door.z });
    expect(s.props).toEqual(['suitcase']);
    expect(s.at.reception?.z).toBeLessThan(-3.4);
    expect(s.at.guest1?.pose).toBe('sit'); // the one guest waiting at the guests' table
    expect(areaOf(HOTEL_ROOM, s.at.housekeeper ?? { x: 0, z: 0 }).box).toBe(SUITE_BOX);
  });

  it('[022:AC-14.4] the HV after each stage: in room 816 (suitcase on the rack), at the door, by the phone, back at the lift with the suitcase', () => {
    const s1 = placeAt(HOTEL_ROOM, HOTEL_STORY_SCRIPT, 1);
    expect(areaOf(HOTEL_ROOM, s1.at.you ?? { x: 0, z: 0 }).box).toBe(SUITE_BOX);
    expect(s1.props).toEqual(['rackSuitcase']);
    const s2 = placeAt(HOTEL_ROOM, HOTEL_STORY_SCRIPT, 2);
    expect(s2.at.you).toMatchObject({ x: HOTEL_MEETS.roomDoor.x, z: HOTEL_MEETS.roomDoor.z });
    expect(Math.abs(s2.at.housekeeper?.x ?? 0)).toBeGreaterThan(20); // gone
    const s4 = placeAt(HOTEL_ROOM, HOTEL_STORY_SCRIPT, 4);
    expect(s4.at.you).toMatchObject({ x: HOTEL_MEETS.lift.x, z: HOTEL_MEETS.lift.z });
    expect(s4.props).toEqual(['suitcase']);
    expect(HOTEL_ROOM.atAfter).toEqual(['door', null, 'roomDoor', 'phone', 'lift']);
  });
});
