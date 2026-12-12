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
  MISSION_TIER_LABEL,
  MISSION_TOPICS,
  NO_MISSION_HISTORY,
  type MissionDayState,
  type MissionEligibility,
  type MissionHistory,
} from './missions.js';
import { BRIDGE_MID, GAZEBO } from './city.js';
import { vnDayKey } from './game.js';

const ALL = { runner: true, quiz: true, balance: 500 };

/** mulberry32 — a seeded stand-in for the server's crypto `randomInt`. */
const seeded = (start: number) => {
  let seed = start;
  return (max: number) => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * max);
  };
};

/** `days` mission days in a row for one HV, each pick fed the history the server would read. */
const simulate = (
  days: number,
  e: MissionEligibility,
  randomInt: (max: number) => number,
): (readonly string[])[] => {
  const out: (readonly string[])[] = [];
  let history: MissionHistory = NO_MISSION_HISTORY;
  for (let i = 0; i < days; i++) {
    const { ids, topicBag } = pickMissions(e, randomInt, history);
    out.push(ids);
    history = { topicBag, recent: [ids, ...history.recent].slice(0, 2) };
  }
  return out;
};

describe('023 mission pool (§7, V26-89)', () => {
  it('[023:AC-2.1] V26-89: 3 slots — Chủ đề +50, Hoạt động +40, Trò chơi +30, + 50 for all 3', () => {
    const byTier = (t: string) => MISSIONS.filter((m) => m.tier === t).map((m) => m.id);
    expect(byTier('easy')).toEqual(['topic']);
    expect(byTier('medium')).toEqual(['temple', 'temple-pray', 'lucky']);
    expect(byTier('hard')).toEqual(['run-1', 'quiz-1']);
    expect(MISSION_TIER_LABEL).toEqual({ easy: 'Chủ đề', medium: 'Hoạt động', hard: 'Trò chơi' });
    expect(MISSIONS.map((m) => m.xu)).toEqual([50, 40, 40, 40, 30, 30]);
    expect(missionDef('temple')).toMatchObject({
      name: 'Cầu nguyện và cúng dường ở Chùa',
      target: 2,
      goTo: { kind: 'item', item: 'temple' },
    });
    expect(missionDef('lucky')).toMatchObject({
      name: 'Mua số may mắn',
      target: 1,
      goTo: { kind: 'item', item: 'lucky' },
    });
    expect(missionDef('quiz-1')).toMatchObject({ name: 'Chơi 1 lượt AI là triệu phú', xu: 30 });
    expect(MISSION_BONUS_XU).toBe(50);
    expect(MISSION_DAILY_MAX).toBe(170);
  });

  it('[023:AC-2.6] V26-89: "Hoàn thành chủ đề {X}" for any of the 9 topics — its stage count, +50 xu, its building', () => {
    expect(MISSION_TOPICS).toHaveLength(9);
    expect(missionDef('topic@khach-san')).toMatchObject({
      id: 'topic@khach-san',
      tier: 'easy',
      xu: 50,
      target: 5,
      storyTopic: 'khach-san',
      name: 'Hoàn thành chủ đề Khách sạn',
      goTo: { kind: 'item', item: 'conv2' },
    });
    expect(missionDef('topic@nha-hang')).toMatchObject({ target: 5, goTo: { item: 'conv1' } });
    expect(missionDef('topic@san-bay')).toMatchObject({ target: 4, goTo: { item: 'airport' } });
    expect(missionDef('topic@ga-tau-san-bay')).toMatchObject({
      name: 'Hoàn thành chủ đề Ga tàu',
      target: 3,
      goTo: { item: 'station' },
    });
    expect(missionDef('topic@nope')).toBeUndefined();
  });

  it('[023:AC-3.7] missions drawn before V26-89 keep their rules and rewards on their day', () => {
    expect(missionDef('restaurant')).toMatchObject({ name: 'Hoàn thành chủ đề Nhà hàng', xu: 50 });
    expect(missionDef('quiz-5')).toMatchObject({ xu: 50, target: 5, needs: 'quiz' });
    expect(missionDef('bridge')).toMatchObject({ xu: 30, tier: 'easy' });
    expect(missionDef('run-10')).toMatchObject({ xu: 40 });
    expect(missionDef('restaurant-1')?.name).toBe('Vào Nhà hàng và gọi món');
    expect(missionDef('restaurant-2')?.target).toBe(2);
  });

  it('eligibility: runner needs a level with 10 words, quiz 10 xu and a level with 20 words — 023:AC-2.3', () => {
    expect(eligibleFor({ balance: 100, counts: [12, 0] })).toEqual({
      runner: true,
      quiz: false,
      balance: 100,
    });
    expect(eligibleFor({ balance: 100, counts: [25] })).toMatchObject({ runner: true, quiz: true });
    expect(eligibleFor({ balance: 9, counts: [25] })).toMatchObject({ runner: true, quiz: false });
    expect(eligibleFor({ balance: 500, counts: [9, 9] })).toMatchObject({
      runner: false,
      quiz: false,
    });
  });

  it('[023:AC-2.2] V26-89: a topic, an activity, a game — the activity and the game as the xu and words allow', () => {
    const r = seeded(1);
    for (let i = 0; i < 500; i++) {
      const { ids } = pickMissions(ALL, r);
      expect(ids.map((id) => missionDef(id)?.tier)).toEqual(['easy', 'medium', 'hard']);
      expect(ids[0]).toMatch(/^topic@/);
    }
    const drawn = (e: MissionEligibility, slot: number) =>
      new Set(simulate(300, e, seeded(3)).map((ids) => ids[slot]));
    expect(drawn(ALL, 1)).toEqual(new Set(['temple', 'lucky']));
    expect(drawn(ALL, 2)).toEqual(new Set(['run-1', 'quiz-1']));
    // under 100 xu no lucky number; under 10 xu the temple asks for a prayer only
    expect(drawn({ ...ALL, balance: 99 }, 1)).toEqual(new Set(['temple']));
    expect(drawn({ ...ALL, balance: 9 }, 1)).toEqual(new Set(['temple-pray']));
    // the quiz only when it can be played; no game at all → the runner's mission
    expect(drawn({ runner: true, quiz: false, balance: 500 }, 2)).toEqual(new Set(['run-1']));
    expect(drawn({ runner: false, quiz: false, balance: 0 }, 2)).toEqual(new Set(['run-1']));
  });

  it('[023:NFR-5] V26-89: the topics are dealt like a deck — all 9 before any repeats, never the same two days running', () => {
    const days = simulate(9 * 200, ALL, seeded(2026));
    const topics = days.map((ids) => missionDef(ids[0]!)!.storyTopic!);
    for (let k = 0; k < 200; k++)
      expect(new Set(topics.slice(k * 9, k * 9 + 9)).size, `round ${k}`).toBe(9);
    for (let i = 1; i < topics.length; i++) expect(topics[i]).not.toBe(topics[i - 1]);
    // and the order differs from round to round
    const rounds = new Set(
      Array.from({ length: 200 }, (_, k) => topics.slice(k * 9, k * 9 + 9).join()),
    );
    expect(rounds.size).toBeGreaterThan(150);
  });

  it('[023:NFR-5] V26-89: the activity and the game never come 3 days in a row when the other may be drawn; both about as often', () => {
    const days = simulate(3000, ALL, seeded(77));
    for (const slot of [1, 2]) {
      const seq = days.map((ids) => missionDef(ids[slot]!)!.activity);
      for (let i = 2; i < seq.length; i++)
        expect(seq[i] === seq[i - 1] && seq[i] === seq[i - 2], `slot ${slot} day ${i}`).toBe(false);
      const first = seq.filter((a) => a === seq[0]).length;
      expect(first / seq.length).toBeGreaterThan(0.4);
      expect(first / seq.length).toBeLessThan(0.6);
    }
  });

  it('[023:AC-3.1] V26-89: a prayer and an offering count once each; a lucky purchase, a finished quiz round, the topic stages', () => {
    let day: MissionDayState = {
      picks: [
        { id: 'topic@nha-hang', progress: 0, completedAt: null },
        { id: 'temple', progress: 0, completedAt: null },
        { id: 'quiz-1', progress: 0, completedAt: null },
      ],
      tried: [],
    };
    const on = (e: Parameters<typeof applyMissionEvent>[1]) => {
      day = applyMissionEvent(day, e, 9).state;
    };
    on({ kind: 'prayer' });
    on({ kind: 'prayer' });
    expect(day.picks[1]?.progress).toBe(1);
    on({ kind: 'offering' });
    expect(day.picks[1]).toMatchObject({ progress: 2, completedAt: 9 });
    on({ kind: 'quizCorrect' });
    expect(day.picks[2]?.progress).toBe(0);
    on({ kind: 'quizRound' });
    expect(day.picks[2]?.progress).toBe(1);
    // the restaurant's stages (no topic on the event) count for "Hoàn thành chủ đề Nhà hàng", each once
    on({ kind: 'stage', n: 1 });
    on({ kind: 'stage', n: 1, topic: 'nha-hang' });
    on({ kind: 'stage', n: 2, topic: 'khach-san' });
    expect(day.picks[0]?.progress).toBe(1);
    let lucky: MissionDayState = {
      picks: [
        { id: 'temple-pray', progress: 0, completedAt: null },
        { id: 'lucky', progress: 0, completedAt: null },
      ],
      tried: [],
    };
    lucky = applyMissionEvent(lucky, { kind: 'lucky' }, 1).state;
    lucky = applyMissionEvent(lucky, { kind: 'prayer' }, 2).state;
    expect(lucky.picks.map((p) => p.progress)).toEqual([1, 1]);
  });

  it('[023:AC-2.6] (before V26-89) "Hoàn thành chủ đề Khách sạn": Vừa +40 xu, every stage of the story (5 since V26-62), its building', () => {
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

describe('023 AC-6.2 mission descriptions (V26-96)', () => {
  it('"Chơi 1 lượt Chạy cùng chibi" no longer mentions the removed "Chế độ đơn giản"', () => {
    const run = MISSIONS.find((m) => m.id === 'run-1');
    expect(run?.description).toBe('Chơi hết 1 lượt Chạy cùng chibi và trả lời ít nhất 1 câu hỏi.');
    for (const m of MISSIONS) expect(m.description).not.toContain('Chế độ đơn giản');
  });
});
