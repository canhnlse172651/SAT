import { describe, expect, it } from 'vitest';
import type { WalletState } from './game.js';
import {
  MISSIONS,
  MISSION_BONUS_XU,
  MISSION_SITUATIONS,
  MISSION_DAILY_MAX,
  applyMissionClaim,
  applyMissionEvent,
  eligibleFor,
  missionBadge,
  missionClaimId,
  missionClaimRequestSchema,
  missionDef,
  missionEventRequestSchema,
  missionPlaceAt,
  missionsTodaySchema,
  nextVnMidnight,
  pickMissions,
  refreshText,
  validCombos,
  type MissionDayState,
} from './missions.js';
import { BRIDGE_MID, GAZEBO } from './city.js';
import { vnDayKey } from './game.js';

const ALL = { runner: true, quiz: true };

describe('023 mission pool (§7)', () => {
  it('has the 10 missions with their tiers, xu and targets; one restaurant mission (owner 2026-11-27) — 023:AC-2.1', () => {
    expect(MISSIONS).toHaveLength(10);
    const byTier = (t: string) => MISSIONS.filter((m) => m.tier === t).map((m) => m.id);
    expect(byTier('easy')).toEqual(['bridge', 'gazebo', 'try-on', 'run-1']);
    expect(byTier('medium')).toEqual(['run-10', 'street-1']);
    expect(byTier('hard')).toEqual(['quiz-5', 'run-20', 'restaurant', 'street-2']);
    expect(missionDef('restaurant')).toMatchObject({
      name: 'Hoàn thành chủ đề Nhà hàng',
      xu: 50,
      target: 5,
      activity: 'restaurant',
      goTo: { kind: 'item', item: 'conv1' },
    });
    // drawn before 2026-11-27: still shown and claimed that day, never drawn again
    expect(missionDef('restaurant-1')?.name).toBe('Vào Nhà hàng và gọi món');
    expect(missionDef('restaurant-2')?.target).toBe(2);
    expect(missionDef('quiz-5')).toMatchObject({
      name: 'Trả lời đúng 5 câu trong AI là triệu phú',
      xu: 50,
      target: 5,
      needs: 'quiz',
    });
    expect(missionDef('bridge')?.description).toBe(
      'Đưa nhân vật của bạn tới cây cầu gỗ bắc qua hồ trong công viên.',
    );
    expect(MISSION_BONUS_XU).toBe(50);
    expect(MISSION_DAILY_MAX).toBe(170);
  });

  it('eligibility: runner needs a level with 10 words, quiz 10 xu and a level with 20 words — 023:AC-2.3', () => {
    expect(eligibleFor({ balance: 100, counts: [12, 0] })).toEqual({ runner: true, quiz: false });
    expect(eligibleFor({ balance: 100, counts: [25] })).toEqual({ runner: true, quiz: true });
    expect(eligibleFor({ balance: 9, counts: [25] })).toEqual({ runner: true, quiz: false });
    expect(eligibleFor({ balance: 500, counts: [9, 9] })).toEqual({ runner: false, quiz: false });
  });

  // every topic is a 3D story since 2026-11-30: the Khó Phố giao tiếp mission (#11) has no situation left (§7)
  it('valid combinations: 17 / 10 / 3 and every one from 3 activities — 023:AC-2.1, NFR-5', () => {
    expect(validCombos(ALL)).toHaveLength(17);
    expect(validCombos({ runner: true, quiz: false })).toHaveLength(10);
    expect(validCombos({ runner: false, quiz: false })).toHaveLength(3);
    expect(validCombos(ALL).flat()).not.toContain('restaurant-1');
    for (const combo of validCombos(ALL)) {
      const defs = combo.map((id) => missionDef(id)!);
      expect(defs.map((d) => d.tier)).toEqual(['easy', 'medium', 'hard']);
      expect(new Set(defs.map((d) => d.activity)).size).toBe(3);
    }
    expect(validCombos({ runner: false, quiz: false }).flat()).not.toContain('run-1');
  });

  it('picks every valid combination about equally often — 023:AC-2.2, NFR-5', () => {
    // mulberry32: an LCG's low bits correlate across the extra situation draws
    let seed = 12345;
    const randomInt = (max: number) => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * max);
    };
    const counts = new Map<string, number>();
    for (let i = 0; i < 17_000; i++) {
      const key = pickMissions(ALL, randomInt)
        .map((id) => id.split('@')[0])
        .join();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    expect(counts.size).toBe(17);
    // NFR-5: 1 000 × C draws, every combination 850 – 1 150 times
    for (const n of counts.values()) {
      expect(n).toBeGreaterThanOrEqual(850);
      expect(n).toBeLessThanOrEqual(1150);
    }
    for (let i = 0; i < 1000; i++)
      expect(pickMissions({ runner: true, quiz: false }, randomInt)).not.toContain('quiz-5');
  });

  it('[023:AC-2.6] the Phố giao tiếp missions are fixed at the pick: a topic drawn uniformly, a switched topic asks for its story (V26-61)', () => {
    expect(Object.keys(MISSION_SITUATIONS)).toEqual(['street-1', 'street-2']);
    const all = [...MISSION_SITUATIONS['street-1']!, ...MISSION_SITUATIONS['street-2']!];
    expect(all).toHaveLength(21); // every stored situation id stays readable (AC-3.7)
    expect(all.some((id) => id.startsWith('nha-hang'))).toBe(false);
    let seed = 7;
    const randomInt = (max: number) => {
      seed = (seed * 1103515245 + 12345) % 2 ** 31;
      return Math.floor((seed / 2 ** 31) * max);
    };
    const perTopic = new Map<string, number>();
    for (let i = 0; i < 20_000; i++)
      for (const id of pickMissions(ALL, randomInt)) {
        const [base, rest] = id.split('@');
        if (base === 'restaurant') expect(rest).toBeUndefined();
        // every topic is switched: #7 always asks to complete a topic's story, #11 is never drawn
        if (base === 'street-1') {
          expect(MISSION_SITUATIONS['street-1']).not.toContain(rest);
          perTopic.set(rest!, (perTopic.get(rest!) ?? 0) + 1);
        }
        expect(base).not.toBe('street-2');
      }
    // 8 topics (V26-64: Sân bay on its own), each about equally often
    expect(perTopic.size).toBe(8);
    const n = [...perTopic.values()];
    expect(Math.min(...n)).toBeGreaterThan(0.6 * (n.reduce((a, b) => a + b, 0) / n.length));
  });

  it('[023:NFR-5] over 8 000 picks with #7 every one of the 8 topics is drawn 850 – 1 150 times', () => {
    let seed = 2026;
    const randomInt = (max: number) => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * max);
    };
    const perTopic = new Map<string, number>();
    let picks = 0;
    while (picks < 8000) {
      const street = pickMissions(ALL, randomInt).find((id) => id.startsWith('street-1@'));
      if (!street) continue;
      picks++;
      const topic = street.split('@')[1]!;
      perTopic.set(topic, (perTopic.get(topic) ?? 0) + 1);
    }
    expect(perTopic.size).toBe(8);
    for (const n of perTopic.values()) {
      expect(n).toBeGreaterThanOrEqual(850);
      expect(n).toBeLessThanOrEqual(1150);
    }
  });

  it('[023:AC-2.6] "Hoàn thành chủ đề Khách sạn": Vừa +40 xu, every stage of the story (5 since V26-62), its building', () => {
    expect(missionDef('street-1@khach-san')).toMatchObject({
      id: 'street-1@khach-san',
      tier: 'medium',
      xu: 40,
      target: 5,
      storyTopic: 'khach-san',
      name: 'Hoàn thành chủ đề Khách sạn',
      description:
        'Vào Khách sạn ở Phố giao tiếp và học hết 5 chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần.',
      goTo: { kind: 'item', item: 'conv2' },
    });
    // a topic not switched yet is never a topic mission; a stored situation id of a switched topic still resolves
    expect(missionDef('street-1@benh-vien')).toMatchObject({
      name: 'Hoàn thành chủ đề Bệnh viện & nhà thuốc',
      target: 3,
    });
    expect(missionDef('street-1@nha-hang')).toBeUndefined(); // the restaurant has its own mission (#10)
    expect(missionDef('street-1@khach-san-1')?.situation).toBe('khach-san-1');
    expect(missionDef('street-2@khach-san-2')?.situation).toBe('khach-san-2');
  });

  it('[023:AC-3.6] [023:AC-3.7] each hotel stage counts once a day; a situation mission of the switched topic counts the stage chaining it', () => {
    let day: MissionDayState = {
      picks: [
        { id: 'street-1@khach-san', progress: 0, completedAt: null },
        { id: 'street-2@khach-san-2', progress: 0, completedAt: null },
      ],
      tried: [],
    };
    const step = (n: number, topic?: string) => {
      day = applyMissionEvent(day, { kind: 'stage', n, topic }, 1).state;
    };
    step(1, 'khach-san');
    step(1, 'khach-san');
    step(1); // a restaurant stage counts for neither
    expect(day.picks.map((p) => p.progress)).toEqual([1, 0]);
    step(2, 'khach-san');
    expect(day.picks.map((p) => p.progress)).toEqual([2, 0]);
    // stage 3 chains situation 2.2 (Báo phòng có vấn đề)
    step(3, 'khach-san');
    expect(day.picks.map((p) => p.progress)).toEqual([3, 1]);
    step(4, 'khach-san');
    step(5, 'khach-san');
    expect(day.picks[0]?.progress).toBe(5);
    expect(day.picks[0]?.completedAt).toBe(1);
  });

  it('a drawn conversation mission names its situation and walks to its building', () => {
    expect(missionDef('street-1@khach-san-1')).toMatchObject({
      id: 'street-1@khach-san-1',
      tier: 'medium',
      xu: 40,
      target: 1,
      situation: 'khach-san-1',
      name: 'Học tình huống «Nhận phòng» ở Khách sạn',
      description:
        'Vào Khách sạn ở Phố giao tiếp, chọn tình huống «Nhận phòng» và học tới câu cuối. Học lại cũng được tính.',
      goTo: { kind: 'item', item: 'conv2' },
    });
    const s8 = MISSION_SITUATIONS['street-2']!.find((id) => id.startsWith('ga-tau'))!;
    expect(missionDef(`street-2@${s8}`)?.goTo).toEqual({ kind: 'item', item: 'station' });
    expect(missionDef(`street-2@${s8}`)?.description).toMatch(/^Vào Ga tàu ở ngoại ô/);
    expect(missionDef('street-1@san-bay')?.goTo).toEqual({ kind: 'item', item: 'airport' });
    // a situation outside the mission's pool, or unknown, is not a mission
    expect(missionDef('street-2@khach-san-1')).toBeUndefined();
    expect(missionDef('restaurant@nha-hang-c1')).toBeUndefined();
    expect(missionDef('street-1@nope')).toBeUndefined();
  });
});

const day = (ids: [string, string, string], progress = [0, 0, 0]): MissionDayState => ({
  picks: ids.map((id, i) => ({ id, progress: progress[i] ?? 0, completedAt: null })),
  tried: [],
});

describe('023 progress (REQ-3)', () => {
  it('counts runner results: run-1 needs an answered question, run-10 adds the correct ones — 023:AC-3.1', () => {
    let s = day(['run-1', 'run-10', 'quiz-5']);
    let out = applyMissionEvent(s, { kind: 'run', answered: 0, correct: 0 }, 1000);
    expect(out.changed).toBe(false);
    out = applyMissionEvent(s, { kind: 'run', answered: 4, correct: 3 }, 1000);
    s = out.state;
    expect(s.picks.map((p) => p.progress)).toEqual([1, 3, 0]);
    expect(out.completed).toEqual(['run-1']);
    expect(s.picks[0]?.completedAt).toBe(1000);
    out = applyMissionEvent(s, { kind: 'run', answered: 10, correct: 10 }, 2000);
    expect(out.state.picks.map((p) => p.progress)).toEqual([1, 10, 0]);
    expect(out.completed).toEqual(['run-10']);
    expect(out.state.picks[0]?.completedAt).toBe(1000);
  });

  it('counts quiz answers, stages, situations and places; never past the target — 023:AC-3.1, AC-3.4', () => {
    let s = day(['bridge', 'run-10', 'quiz-5']);
    for (let i = 0; i < 7; i++) s = applyMissionEvent(s, { kind: 'quizCorrect' }, i).state;
    expect(s.picks[2]?.progress).toBe(5);
    s = applyMissionEvent(s, { kind: 'place', place: 'bridge' }, 9).state;
    s = applyMissionEvent(s, { kind: 'place', place: 'bridge' }, 10).state;
    expect(s.picks.map((p) => p.progress)).toEqual([1, 0, 5]);
    const drawn = day(['gazebo', 'street-1@khach-san-1', 'run-20']);
    expect(applyMissionEvent(drawn, { kind: 'situation', id: 'khach-san-2' }, 1).changed).toBe(
      false,
    );
    const out = applyMissionEvent(drawn, { kind: 'situation', id: 'khach-san-1' }, 1);
    expect(out.completed).toEqual(['street-1@khach-san-1']);
    expect(out.state.picks.map((p) => p.progress)).toEqual([0, 1, 0]);
    // picks stored before situations were drawn: any situation of the pool
    const legacy = applyMissionEvent(
      day(['gazebo', 'street-1', 'restaurant-2']),
      { kind: 'situation', id: MISSION_SITUATIONS['street-1']![0]! },
      1,
    );
    expect(legacy.state.picks.map((p) => p.progress)).toEqual([0, 1, 0]);
  });

  it('"Hoàn thành chủ đề Nhà hàng": each of the 5 stages once a day, done only when all 5 are learnt (owner 2026-11-27)', () => {
    let s = day(['gazebo', 'street-1', 'restaurant']);
    for (const n of [1, 2, 2, 1, 3]) s = applyMissionEvent(s, { kind: 'stage', n }, n).state;
    expect(s.picks[2]?.progress).toBe(3); // a stage learnt again today does not count twice
    expect(s.tried).toEqual(['stage:1', 'stage:2', 'stage:3']);
    expect(
      applyMissionEvent(s, { kind: 'situation', id: 'khach-san-1' }, 4).state.picks[2]?.progress,
    ).toBe(3);
    s = applyMissionEvent(s, { kind: 'stage', n: 4 }, 8).state;
    const out = applyMissionEvent(s, { kind: 'stage', n: 5 }, 9);
    expect(out.completed).toEqual(['restaurant']);
    expect(out.state.picks[2]).toMatchObject({ progress: 5, completedAt: 9 });
    // restaurant missions drawn before the change count every stage, as they did
    const old = applyMissionEvent(
      day(['gazebo', 'restaurant-1', 'restaurant-2']),
      { kind: 'stage', n: 1 },
      1,
    );
    expect(old.state.picks.map((p) => p.progress)).toEqual([0, 1, 1]);
  });

  it('try-on counts each item once a day — 023:AC-3.1', () => {
    let s = day(['try-on', 'run-10', 'restaurant']);
    for (const itemId of ['hat', 'hat', 'scarf'])
      s = applyMissionEvent(s, { kind: 'tryOn', itemId }, 1).state;
    expect(s.picks[0]?.progress).toBe(2);
    const out = applyMissionEvent(s, { kind: 'tryOn', itemId: 'boots' }, 5);
    expect(out.completed).toEqual(['try-on']);
  });

  it('an activity of a mission not of the day changes nothing — 023:AC-3.3', () => {
    const s = day(['bridge', 'street-1', 'run-20']);
    expect(applyMissionEvent(s, { kind: 'quizCorrect' }, 1).changed).toBe(false);
    expect(applyMissionEvent(s, { kind: 'tryOn', itemId: 'hat' }, 1).changed).toBe(false);
    expect(applyMissionEvent(s, { kind: 'place', place: 'gazebo' }, 1).changed).toBe(false);
  });
});

describe('023 places on the map (§7 #1, #2)', () => {
  it('the bridge deck and ≤ 2 m of the gazebo edge count; the plaza does not — 023:AC-3.1', () => {
    expect(missionPlaceAt(BRIDGE_MID.x, BRIDGE_MID.z)).toBe('bridge');
    expect(missionPlaceAt(GAZEBO.x + GAZEBO.r + 1.9, GAZEBO.z)).toBe('gazebo');
    expect(missionPlaceAt(GAZEBO.x + GAZEBO.r + 2.3, GAZEBO.z)).toBeNull();
    expect(missionPlaceAt(0, 0)).toBeNull();
  });
});

describe('023 badge and countdown', () => {
  const view = (states: string[], bonus: string) => ({
    missions: states.map((state) => ({ state })),
    bonus: { state: bonus },
  });
  it('rewards waiting → their count, else a dot while open, else nothing — 023:AC-4.3', () => {
    expect(missionBadge(view(['doing', 'doing', 'doing'], 'locked'))).toEqual({
      kind: 'dot',
      open: 3,
    });
    expect(missionBadge(view(['done', 'doing', 'claimed'], 'locked'))).toEqual({
      kind: 'count',
      n: 1,
    });
    expect(missionBadge(view(['done', 'done', 'done'], 'done'))).toEqual({ kind: 'count', n: 4 });
    expect(missionBadge(view(['claimed', 'claimed', 'claimed'], 'claimed'))).toEqual({
      kind: 'none',
    });
  });
  it('"Làm mới sau …" in hours / minutes, under a minute — 023:AC-6.4', () => {
    expect(refreshText((16 * 60 + 29) * 60_000 + 30_000)).toBe('Làm mới sau 16 giờ 29 phút');
    expect(refreshText(30 * 60_000 + 5_000)).toBe('Làm mới sau 30 phút');
    expect(refreshText(59_000)).toBe('Làm mới sau chưa đầy 1 phút');
  });
  it('the next 00:00 VN — 023:AC-2.5', () => {
    const at = Date.parse('2026-11-18T00:30:00Z'); // 07:30 VN
    expect(new Date(nextVnMidnight(at)).toISOString()).toBe('2026-11-18T17:00:00.000Z');
    expect(vnDayKey(nextVnMidnight(at))).toBe('2026-11-19');
  });
});

const wallet = (balance: number): WalletState => ({
  balance,
  days: [],
  best: null,
  lastLevel: null,
  owned: [],
  startTimes: [],
  openRuns: [],
  recent: [],
  pending: [],
});

describe('023 claim on the wallet (REQ-8 – REQ-11)', () => {
  it('credits once with one ledger row and keeps the cap untouched — 023:AC-8.1, AC-10.1, AC-11.2', () => {
    const id = missionClaimId('u1', '2026-11-18', 'easy', 'bridge');
    expect(id).toBe('mission:u1:2026-11-18:easy:bridge');
    expect(missionClaimId('u1', '2026-11-18', 'bonus')).toBe('mission:u1:2026-11-18:bonus');
    const first = applyMissionClaim(wallet(100), {
      claimId: id,
      day: '2026-11-18',
      kind: 'mission',
      amount: 30,
      missionId: 'bridge',
      at: 5,
    });
    expect(first.replayed).toBe(false);
    expect(first.state.balance).toBe(130);
    expect(first.state.days).toEqual([]);
    expect(first.state.pending).toEqual([
      { id, at: 5, kind: 'mission', amount: 30, balanceAfter: 130, runId: null, itemId: 'bridge' },
    ]);
    const again = applyMissionClaim(first.state, {
      claimId: id,
      day: '2026-11-18',
      kind: 'mission',
      amount: 30,
      missionId: 'bridge',
      at: 6,
    });
    expect(again.replayed).toBe(true);
    expect(again.state).toBe(first.state);
  });

  it('keeps claim ids of the day and the day before only', () => {
    let s = wallet(0);
    for (const d of ['2026-11-16', '2026-11-17', '2026-11-18'])
      s = applyMissionClaim(s, {
        claimId: missionClaimId('u1', d, 'bonus'),
        day: d,
        kind: 'missionBonus',
        amount: 50,
        missionId: null,
        at: 1,
      }).state;
    expect((s.missionClaims ?? []).map((c) => c.day)).toEqual(['2026-11-17', '2026-11-18']);
    expect(s.balance).toBe(150);
  });
});

describe('023 API contracts', () => {
  it('device events carry no counts or xu — 023:NFR-6', () => {
    expect(missionEventRequestSchema.safeParse({ kind: 'place', place: 'bridge' }).success).toBe(
      true,
    );
    expect(missionEventRequestSchema.safeParse({ kind: 'tryOn', itemId: 'x' }).success).toBe(true);
    expect(missionEventRequestSchema.safeParse({ kind: 'place', place: 'plaza' }).success).toBe(
      false,
    );
    expect(
      missionEventRequestSchema.safeParse({ kind: 'place', place: 'bridge', progress: 1 }).success,
    ).toBe(false);
    expect(missionClaimRequestSchema.safeParse({ day: '2026-11-18', slot: 'bonus' }).success).toBe(
      true,
    );
    expect(
      missionClaimRequestSchema.safeParse({ day: '2026-11-18', slot: 'easy', xu: 30 }).success,
    ).toBe(false);
  });
  it('today view parses', () => {
    expect(
      missionsTodaySchema.safeParse({
        now: '2026-11-18T00:30:00.000Z',
        day: '2026-11-18',
        missions: [
          {
            slot: 'easy',
            id: 'bridge',
            progress: 0,
            target: 1,
            xu: 30,
            state: 'doing',
            completedAt: null,
          },
          {
            slot: 'medium',
            id: 'street-1',
            progress: 1,
            target: 1,
            xu: 40,
            state: 'done',
            completedAt: '2026-11-18T00:20:00.000Z',
          },
          {
            slot: 'hard',
            id: 'quiz-5',
            progress: 5,
            target: 5,
            xu: 50,
            state: 'claimed',
            completedAt: '2026-11-18T00:10:00.000Z',
          },
        ],
        bonus: { done: 2, state: 'locked' },
        boxSeen: false,
        panelSeen: false,
      }).success,
    ).toBe(true);
  });
});
