import { describe, expect, it } from 'vitest';
import {
  CONV_TOPIC_IDS,
  STORY_DEFS,
  STORY_ROOMS,
  TOPIC_STORIES,
  buildGrid,
  checkStory,
  convTopic,
  nearestRoomPoint,
  placeAt,
  roomPath,
  roomWalkable,
} from '../index.js';
import { SCRIPTS, STORY_SCRIPTS } from './scripts.js';

const at = <T>(list: readonly T[], i: number): T => list[i] as T;

describe('022 V26-61 topics 3 – 8 as 3D stories (AC-11.11, AC-11.12, AC-27.1, NFR-4)', () => {
  it('[022:AC-27.1] every topic is switched to the 3D story (owner 2026-11-30)', () => {
    expect(Object.keys(STORY_DEFS)).toEqual([...CONV_TOPIC_IDS]);
    for (const id of CONV_TOPIC_IDS) {
      expect(STORY_ROOMS[id]).toBeDefined();
      expect(STORY_SCRIPTS[id]).toBeDefined();
    }
  });

  for (const { def, room } of TOPIC_STORIES) {
    describe(def.topic, () => {
      const script = STORY_SCRIPTS[def.topic];
      if (!script) throw new Error('no script');
      // the situation each stage comes from; null = a stage written for the story (V26-64)
      const order: readonly (number | null)[] =
        def.topic === 'ga-tau-san-bay'
          ? [1, 3, null]
          : def.topic === 'san-bay'
            ? [2, null, null, null]
            : [1, 2, 3];
      const source = def.topic === 'san-bay' ? 'ga-tau-san-bay' : def.topic;

      it('[022:AC-11.11] stages = its situations (Ga tàu 8.1, 8.3 + boarding; Sân bay 8.2 + 3 new), word for word but the listed edits', () => {
        const topic = convTopic(source);
        expect(def.stages.map((s) => s.situation)).toEqual(
          order.map((k) => (k === null ? undefined : `${source}-${k}`)),
        );
        expect(script.stages).toHaveLength(def.stages.length);
        def.stages.forEach((meta, i) => {
          const k = at(order, i);
          if (k === null) {
            expect(at(script.stages, i).lines.length).toBeGreaterThanOrEqual(7);
            return;
          }
          const sit = at(topic?.situations ?? [], k - 1);
          expect([meta.name, meta.hanzi, meta.level]).toEqual([sit.name, sit.hanzi, sit.level]);
          const original = SCRIPTS[`${source}-${k}`];
          const lines = at(script.stages, i).lines;
          expect(lines).toHaveLength(original?.lines.length ?? -1);
          const changed = lines.filter(
            (l, j) => JSON.stringify(l) !== JSON.stringify(original?.lines[j]),
          );
          const edited =
            def.topic === 'tra-sua-ca-phe' && i === 2
              ? 2
              : def.topic === 'benh-vien' && i === 2
                ? 3
                : 0;
          expect(changed).toHaveLength(edited);
          expect(at(script.stages, i).words).toEqual(original?.words);
        });
      });

      it('[022:AC-11.12] passes the machine checks: an interlude between stages, without lines', () => {
        expect(checkStory(script, def)).toEqual([]);
        expect(script.interludes.map((x) => x.after)).toEqual(
          def.stages.slice(1).map((_, i) => i + 1),
        );
        for (const x of script.interludes) expect(x.steps.filter((s) => 'line' in s)).toEqual([]);
      });

      it('[022:AC-16.4] [022:AC-14.4] every meet point is reachable; the HV stands in the place after each stage', () => {
        const grid = buildGrid(room);
        const start = room.start().at.you ?? { x: 0, z: 0 };
        for (const [id, m] of Object.entries(room.meets)) {
          expect(roomWalkable(grid, m.x, m.z), id).toBe(true);
          const s = roomPath(grid, nearestRoomPoint(grid, start), m).length / room.speed;
          expect(s, id).toBeLessThanOrEqual(6);
        }
        for (let k = 0; k < def.stages.length; k++) {
          const you = placeAt(room, script, k).at.you ?? { x: 99, z: 99 };
          expect(you.x).toBeGreaterThan(room.box.x0);
          expect(you.x).toBeLessThan(room.box.x1);
          const meet = room.atAfter[k];
          if (meet && meet !== 'door') expect(room.meets[meet]).toBeDefined();
        }
        for (const id of Object.keys(def.roles)) expect(room.characters).toContain(id);
      });
    });
  }
});
