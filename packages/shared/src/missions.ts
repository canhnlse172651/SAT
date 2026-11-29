import { z } from 'zod';
import { BRIDGE_ANGLE, BRIDGE_DECK_HALF, BRIDGE_HALF_LENGTH, BRIDGE_MID, GAZEBO } from './city.js';
import {
  CONV_TOPICS,
  type ConvSituation,
  convSituation,
  convTopic,
  convTopicOf,
} from './conversation/catalogue.js';
import { storyDef } from './conversation/stories.js';
import { STORY_STAGE_COUNT } from './conversation/story.js';
import type { CoinTxRow, WalletState } from './game.js';
import { vnDayKey } from './game.js';

/*
 * Feature 023 — Nhiệm vụ hằng ngày: the fixed pool of §7, the daily pick, progress, the badge, the countdown and the claim
 * transition on the 017 wallet. Pure (no clock, no randomness of its own); every time is epoch milliseconds.
 * SERVER-ONLY: `applyMissionClaim` and `pickMissions` are money / fairness rules — the web bundle uses only the pool,
 * texts, badge, countdown, `missionPlaceAt` and the schemas.
 */

export const MISSION_TIERS = ['easy', 'medium', 'hard'] as const;
export type MissionTier = (typeof MISSION_TIERS)[number];
export const MISSION_SLOTS = [...MISSION_TIERS, 'bonus'] as const;
export type MissionSlot = (typeof MISSION_SLOTS)[number];

export const MISSION_TIER_LABEL: Record<MissionTier, string> = {
  easy: 'Dễ',
  medium: 'Vừa',
  hard: 'Khó',
};
export const MISSION_TIER_XU: Record<MissionTier, number> = { easy: 30, medium: 40, hard: 50 };
/** "Hoàn thành cả 3 nhiệm vụ" (REQ-9). */
export const MISSION_BONUS_XU = 50;
/** 30 + 40 + 50 + 50 (AC-9.4). */
export const MISSION_DAILY_MAX = 170;

/** The 6 activities of §7 — the 3 missions of a day belong to 3 different ones (AC-2.1). */
export type MissionActivity = 'walk' | 'store' | 'runner' | 'quiz' | 'restaurant' | 'street';
export type MissionPlace = 'bridge' | 'gazebo';
/** Where "Đi tới" walks (§7): a place of 019 / 022, or a building's door (highlighted, never opened). */
export type MissionGoTo =
  | { kind: 'place'; place: MissionPlace | 'talk' }
  | {
      kind: 'item';
      item:
        'store' | 'runner' | 'quiz' | 'airport' | 'station' | `conv${1 | 2 | 3 | 4 | 5 | 6 | 7}`;
    };

export interface MissionDef {
  id: string;
  tier: MissionTier;
  name: string;
  description: string;
  xu: number;
  target: number;
  activity: MissionActivity;
  /** "Được chọn khi" (AC-2.3): null = always. */
  needs: 'runner' | 'quiz' | null;
  goTo: MissionGoTo;
  /** A conversation mission = one situation (owner 2026-11-27): the one it asks for, once drawn (id `<base>@<situation>`). */
  situation?: string;
  /** "Hoàn thành chủ đề {X}" (V26-61): the story topic whose stages it counts, once drawn (id `street-1@<topic>`). */
  storyTopic?: string;
}

const def = (
  id: string,
  tier: MissionTier,
  name: string,
  description: string,
  target: number,
  activity: MissionActivity,
  needs: MissionDef['needs'],
  goTo: MissionGoTo,
): MissionDef => ({
  id,
  tier,
  name,
  description,
  xu: MISSION_TIER_XU[tier],
  target,
  activity,
  needs,
  goTo,
});

const RUNNER: MissionGoTo = { kind: 'item', item: 'runner' };
const RESTAURANT: MissionGoTo = { kind: 'item', item: 'conv1' };
const STREET: MissionGoTo = { kind: 'place', place: 'talk' };

/** "Kho nhiệm vụ" of §7, verbatim names and descriptions, in §7 order. */
export const MISSIONS: readonly MissionDef[] = [
  def(
    'bridge',
    'easy',
    'Dạo qua cầu gỗ',
    'Đưa nhân vật của bạn tới cây cầu gỗ bắc qua hồ trong công viên.',
    1,
    'walk',
    null,
    { kind: 'place', place: 'bridge' },
  ),
  def(
    'gazebo',
    'easy',
    'Nghỉ chân ở chòi nghỉ mát',
    'Đưa nhân vật của bạn tới chòi nghỉ mát trong công viên.',
    1,
    'walk',
    null,
    { kind: 'place', place: 'gazebo' },
  ),
  def(
    'try-on',
    'easy',
    'Mặc thử 3 món ở Cửa hàng',
    'Vào Cửa hàng và chọn 3 món khác nhau để mặc thử. Không cần mua.',
    3,
    'store',
    null,
    { kind: 'item', item: 'store' },
  ),
  def(
    'run-1',
    'easy',
    'Chơi 1 lượt Chạy cùng chibi',
    'Chơi hết 1 lượt Chạy cùng chibi (3D hoặc Chế độ đơn giản) và trả lời ít nhất 1 câu hỏi.',
    1,
    'runner',
    'runner',
    RUNNER,
  ),
  def(
    'run-10',
    'medium',
    'Trả lời đúng 10 câu trong Chạy cùng chibi',
    'Trả lời đúng tổng cộng 10 câu hỏi trong các lượt Chạy cùng chibi hôm nay.',
    10,
    'runner',
    'runner',
    RUNNER,
  ),
  def(
    'street-1',
    'medium',
    'Học 1 tình huống ở Phố giao tiếp',
    'Học xong 1 tình huống HSK 1 – 2 của một chủ đề ở Phố giao tiếp (trừ Nhà hàng). Học lại cũng được tính.',
    1,
    'street',
    null,
    STREET,
  ),
  def(
    'quiz-5',
    'hard',
    'Trả lời đúng 5 câu trong AI là triệu phú',
    'Trả lời đúng tổng cộng 5 câu trong các lượt AI là triệu phú hôm nay. Mỗi lượt cần cược ít nhất 10 xu.',
    5,
    'quiz',
    'quiz',
    { kind: 'item', item: 'quiz' },
  ),
  def(
    'run-20',
    'hard',
    'Trả lời đúng 20 câu trong Chạy cùng chibi',
    'Trả lời đúng tổng cộng 20 câu hỏi trong các lượt Chạy cùng chibi hôm nay.',
    20,
    'runner',
    'runner',
    RUNNER,
  ),
  def(
    'restaurant',
    'hard',
    'Hoàn thành chủ đề Nhà hàng',
    'Vào Nhà hàng ở Phố giao tiếp và học hết 5 chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần.',
    STORY_STAGE_COUNT,
    'restaurant',
    null,
    RESTAURANT,
  ),
  def(
    'street-2',
    'hard',
    'Học 1 tình huống HSK 3 ở Phố giao tiếp',
    'Học xong 1 tình huống HSK 3 của một chủ đề ở Phố giao tiếp (trừ Nhà hàng). Học lại cũng được tính.',
    1,
    'street',
    null,
    STREET,
  ),
];
export const MISSION_IDS = MISSIONS.map((m) => m.id);

/**
 * Restaurant missions of before 2026-11-27 ("Vào Nhà hàng và gọi món", "Hoàn thành 2 chặng ở Nhà hàng"): never drawn
 * again, still shown, counted and claimed on the day they were drawn.
 */
const LEGACY_MISSIONS: readonly MissionDef[] = [
  def(
    'restaurant-1',
    'medium',
    'Vào Nhà hàng và gọi món',
    'Vào Nhà hàng ở Phố giao tiếp và học xong 1 chặng của câu chuyện.',
    1,
    'restaurant',
    null,
    RESTAURANT,
  ),
  def(
    'restaurant-2',
    'hard',
    'Hoàn thành 2 chặng ở Nhà hàng',
    'Học xong 2 chặng của câu chuyện Nhà hàng ở Phố giao tiếp.',
    2,
    'restaurant',
    null,
    RESTAURANT,
  ),
];

/* ---------- Phố giao tiếp missions: one situation each (owner decision 2026-11-27) ---------- */

const street = (pick: (s: ConvSituation) => boolean): string[] =>
  CONV_TOPICS.filter((t) => !t.story).flatMap((t) => t.situations.filter(pick).map((s) => s.id));

/**
 * Every situation a conversation mission may name — stored ids stay readable forever (023 AC-3.7). Only those of topics
 * not yet switched to the 3D story are drawn (`drawPool`).
 */
export const MISSION_SITUATIONS: Readonly<Record<string, readonly string[]>> = {
  'street-1': street((s) => s.level <= 2),
  'street-2': street((s) => s.level === 3),
};

/** Topics 2 – 8 (the restaurant has its own mission, #10). */
const STREET_TOPICS = CONV_TOPICS.filter((t) => t.id !== 'nha-hang');
/** A topic 2 – 8 already played as a 3D story (022 REQ-27). */
const switched = (topicId: string): boolean => topicId !== 'nha-hang' && !!storyDef(topicId);
/** The situations of `base` that may be drawn today: those of topics not switched yet (V26-61). */
const drawPool = (base: string): readonly string[] =>
  (MISSION_SITUATIONS[base] ?? []).filter((id) => !switched(convTopicOf(id)?.id ?? ''));

/** The building "Đi tới" walks to for a topic (019 / 022 item ids; topic 8 = "Sân bay"). */
const topicGoTo = (n: number): MissionGoTo => ({
  kind: 'item',
  item:
    n === 9 ? 'airport' : n === 8 ? 'station' : (`conv${n}` as `conv${1 | 2 | 3 | 4 | 5 | 6 | 7}`),
});

/**
 * The mission of a stored id: a pool id (`street-1`), or a drawn conversation mission `<base>@<situation>` whose name,
 * description and "Đi tới" name that situation and its building. Unknown base or situation → undefined.
 */
export const missionDef = (id: string): MissionDef | undefined => {
  const [baseId, situationId] = id.split('@');
  const base =
    MISSIONS.find((m) => m.id === baseId) ?? LEGACY_MISSIONS.find((m) => m.id === baseId);
  if (!base) return undefined;
  if (situationId === undefined) return base;
  // "Hoàn thành chủ đề {X}" — every stage of a switched topic's story learnt today (V26-61, §7 #7)
  const story = base.id === 'street-1' && switched(situationId) ? storyDef(situationId) : undefined;
  const storyTopic = story ? convTopic(situationId) : undefined;
  if (story && storyTopic) {
    const n = story.stages.length;
    const where =
      storyTopic.n >= 8 ? `${storyTopic.name} ở ngoại ô` : `${storyTopic.name} ở Phố giao tiếp`;
    return {
      ...base,
      id,
      storyTopic: storyTopic.id,
      target: n,
      name: `Hoàn thành chủ đề ${storyTopic.name}`,
      description: `Vào ${where} và học hết ${n} chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần.`,
      goTo: topicGoTo(storyTopic.n),
    };
  }
  const situation = convSituation(situationId);
  const topic = convTopicOf(situationId);
  if (!situation || !topic || !MISSION_SITUATIONS[base.id]?.includes(situationId)) return undefined;
  const where = topic.n >= 8 ? `${topic.name} ở ngoại ô` : `${topic.name} ở Phố giao tiếp`;
  return {
    ...base,
    id,
    situation: situationId,
    name: `Học tình huống «${situation.name}» ở ${topic.name}`,
    description: `Vào ${where}, chọn tình huống «${situation.name}» và học tới câu cuối. Học lại cũng được tính.`,
    goTo: topicGoTo(topic.n),
  };
};

/* ---------- the daily pick (REQ-2) ---------- */

export interface MissionEligibility {
  runner: boolean;
  quiz: boolean;
}

/** Minimums of AC-2.3: 10 published words for the runner (017 AC-2.2), 10 xu + 20 words for the quiz (018). */
export const MISSION_NEEDS = { runnerWords: 10, quizWords: 20, quizBalance: 10 } as const;

/** `counts` = published vocabulary entries per HSK level of the workspace. */
export function eligibleFor(input: {
  balance: number;
  counts: readonly number[];
}): MissionEligibility {
  const most = Math.max(0, ...input.counts);
  return {
    runner: most >= MISSION_NEEDS.runnerWords,
    quiz: input.balance >= MISSION_NEEDS.quizBalance && most >= MISSION_NEEDS.quizWords,
  };
}

/** A mission may be drawn: its needs are met, and a Phố giao tiếp situation mission still has a situation to ask for. */
const allowed = (m: MissionDef, e: MissionEligibility) =>
  (m.needs === null || e[m.needs]) && (m.id !== 'street-2' || drawPool(m.id).length > 0);

export type MissionCombo = readonly [string, string, string];

/** Every (Dễ, Vừa, Khó) of 3 different activities whose missions are allowed — 20 / 13 / 3 (one restaurant mission since 2026-11-27). */
export function validCombos(e: MissionEligibility): MissionCombo[] {
  const of = (tier: MissionTier) => MISSIONS.filter((m) => m.tier === tier && allowed(m, e));
  const out: MissionCombo[] = [];
  for (const a of of('easy'))
    for (const b of of('medium'))
      for (const c of of('hard'))
        if (new Set([a.activity, b.activity, c.activity]).size === 3) out.push([a.id, b.id, c.id]);
  return out;
}

/** One valid combination, uniformly at random (AC-2.2, NFR-5); `randomInt(max)` ∈ [0, max). */
export function pickMissions(
  e: MissionEligibility,
  randomInt: (max: number) => number,
): MissionCombo {
  const combos = validCombos(e);
  const combo = combos[randomInt(combos.length)];
  if (!combo) throw new Error('no valid mission combination');
  // a conversation mission is fixed at the pick (023 AC-2.6): #7 draws one of the 7 topics uniformly — a switched topic
  // asks to complete its story, any other one of its HSK 1 – 2 situations (V26-61); #11 one HSK 3 situation of a topic
  // not switched yet (owner 2026-11-27)
  const withSituation = (id: string): string => {
    if (id === 'street-1') {
      const t = STREET_TOPICS[randomInt(STREET_TOPICS.length)];
      if (t && switched(t.id)) return `${id}@${t.id}`;
      const own = drawPool(id).filter((sid) => convTopicOf(sid)?.id === t?.id);
      const pool = own.length > 0 ? own : drawPool(id);
      return pool.length > 0 ? `${id}@${pool[randomInt(pool.length)]}` : id;
    }
    const pool = drawPool(id);
    if (pool.length === 0) return id;
    return `${id}@${pool[randomInt(pool.length)]}`;
  };
  return [withSituation(combo[0]), withSituation(combo[1]), withSituation(combo[2])];
}

/* ---------- progress (REQ-3) ---------- */

/** What the system records (017 runs, 018 answers, 022 completions) or the device reports (places, Store items). */
export type MissionEvent =
  | { kind: 'run'; answered: number; correct: number }
  | { kind: 'quizCorrect' }
  /** 022: a situation of topics 2 – 8 reached its last line (S30). */
  | { kind: 'situation'; id: string }
  /** 022: stage `n` of a topic story (S31) was newly recorded; no topic = the restaurant. */
  | { kind: 'stage'; n: number; topic?: string }
  | { kind: 'place'; place: MissionPlace }
  | { kind: 'tryOn'; itemId: string };

export interface MissionPick {
  id: string;
  progress: number;
  completedAt: number | null;
}
export interface MissionDayState {
  picks: MissionPick[];
  /** Store items already counted today (§7 #3), and `stage:<n>` for the restaurant stages counted today. */
  tried: string[];
}

/** The restaurant keeps its first key `stage:<n>`; other topics add theirs (V26-61). */
const stageKey = (n: number, topic?: string): string =>
  !topic || topic === 'nha-hang' ? `stage:${n}` : `stage:${topic}:${n}`;
const isRestaurant = (e: MissionEvent): boolean =>
  e.kind === 'stage' && (!e.topic || e.topic === 'nha-hang');

function gain(pickId: string, e: MissionEvent, tried: readonly string[]): number {
  const def = missionDef(pickId);
  if (!def) return 0;
  if (e.kind === 'situation' && def.situation) return e.id === def.situation ? 1 : 0;
  if (def.storyTopic)
    return e.kind === 'stage' &&
      e.topic === def.storyTopic &&
      !tried.includes(stageKey(e.n, e.topic))
      ? 1
      : 0;
  // a situation mission of a topic switched during its day: stage k counts as the situation it chains (023 AC-3.7)
  if (e.kind === 'stage' && def.situation && e.topic && e.topic !== 'nha-hang')
    return storyDef(e.topic)?.stages[e.n - 1]?.situation === def.situation ? 1 : 0;
  const id = def.id;
  switch (id) {
    case 'bridge':
    case 'gazebo':
      return e.kind === 'place' && e.place === id ? 1 : 0;
    case 'try-on':
      return e.kind === 'tryOn' && !tried.includes(e.itemId) ? 1 : 0;
    case 'run-1':
      return e.kind === 'run' && e.answered >= 1 ? 1 : 0;
    case 'run-10':
    case 'run-20':
      return e.kind === 'run' ? Math.max(0, e.correct) : 0;
    // every stage of the restaurant story once a day: "Hoàn thành chủ đề Nhà hàng" = all 5 learnt today
    case 'restaurant':
      return e.kind === 'stage' && isRestaurant(e) && !tried.includes(stageKey(e.n)) ? 1 : 0;
    case 'restaurant-1':
    case 'restaurant-2':
      return isRestaurant(e) ? 1 : 0;
    // a pick stored before situations were drawn: any situation of its pool
    case 'street-1':
    case 'street-2':
      return e.kind === 'situation' && (MISSION_SITUATIONS[id] ?? []).includes(e.id) ? 1 : 0;
    case 'quiz-5':
      return e.kind === 'quizCorrect' ? 1 : 0;
    default:
      return 0;
  }
}

/** Add an activity to the day's missions (AC-3.1, AC-3.4, AC-3.5): capped at the target, never decreasing. */
export function applyMissionEvent(
  state: MissionDayState,
  event: MissionEvent,
  at: number,
): { state: MissionDayState; changed: boolean; completed: string[] } {
  const completed: string[] = [];
  let changed = false;
  const picks = state.picks.map((p) => {
    const d = missionDef(p.id);
    if (!d || p.progress >= d.target) return p;
    const add = gain(p.id, event, state.tried);
    if (add <= 0) return p;
    changed = true;
    const progress = Math.min(d.target, p.progress + add);
    if (progress >= d.target) completed.push(p.id);
    return { ...p, progress, completedAt: progress >= d.target ? at : p.completedAt };
  });
  const key =
    event.kind === 'tryOn'
      ? event.itemId
      : event.kind === 'stage'
        ? stageKey(event.n, event.topic)
        : null;
  const tried =
    key !== null && changed && !state.tried.includes(key) ? [...state.tried, key] : state.tried;
  return changed ? { state: { picks, tried }, changed, completed } : { state, changed, completed };
}

/** The place of §7 #1 / #2 the chibi stands on: the bridge deck, or ≤ 2 map metres from the gazebo's edge. */
export function missionPlaceAt(x: number, z: number): MissionPlace | null {
  const dx = x - BRIDGE_MID.x;
  const dz = z - BRIDGE_MID.z;
  const along = dx * -Math.sin(BRIDGE_ANGLE) + dz * Math.cos(BRIDGE_ANGLE);
  const across = dx * Math.cos(BRIDGE_ANGLE) + dz * Math.sin(BRIDGE_ANGLE);
  if (Math.abs(along) <= BRIDGE_HALF_LENGTH && Math.abs(across) <= BRIDGE_DECK_HALF)
    return 'bridge';
  if (Math.hypot(x - GAZEBO.x, z - GAZEBO.z) <= GAZEBO.r + 2) return 'gazebo';
  return null;
}

/* ---------- badge and countdown (REQ-4, REQ-6) ---------- */

export type MissionBadge =
  { kind: 'count'; n: number } | { kind: 'dot'; open: number } | { kind: 'none' };

/** AC-4.3: rewards waiting (1 – 4), else a dot while missions are open, else nothing. */
export function missionBadge(view: {
  missions: readonly { state: string }[];
  bonus: { state: string };
}): MissionBadge {
  const waiting =
    view.missions.filter((m) => m.state === 'done').length + (view.bonus.state === 'done' ? 1 : 0);
  if (waiting > 0) return { kind: 'count', n: waiting };
  const open = view.missions.filter((m) => m.state === 'doing').length;
  return open > 0 ? { kind: 'dot', open } : { kind: 'none' };
}

const DAY_MS = 86_400_000;
const VN_OFFSET_MS = 7 * 3_600_000;

/** The instant of the next 00:00:00 Vietnam time after `at` (AC-2.5, AC-6.4). */
export function nextVnMidnight(at: number): number {
  return Math.floor((at + VN_OFFSET_MS) / DAY_MS) * DAY_MS + DAY_MS - VN_OFFSET_MS;
}

/** AC-6.4. */
export function refreshText(msLeft: number): string {
  const minutes = Math.floor(Math.max(0, msLeft) / 60_000);
  if (minutes >= 60) return `Làm mới sau ${Math.floor(minutes / 60)} giờ ${minutes % 60} phút`;
  if (minutes >= 1) return `Làm mới sau ${minutes} phút`;
  return 'Làm mới sau chưa đầy 1 phút';
}

/* ---------- claims on the 017 wallet (REQ-8 – REQ-11) ---------- */

/** Deterministic: the ledger row's `_id` and the wallet's claim marker (AC-10.1); a mission's id is part of it. */
export const missionClaimId = (
  userId: string,
  day: string,
  slot: MissionSlot,
  missionId?: string,
): string => `mission:${userId}:${day}:${slot}${missionId ? `:${missionId}` : ''}`;

/**
 * Credit a mission reward or the bonus once (AC-8.1, AC-9.3, AC-10.1): balance, one ledger row (`itemId` = the mission
 * id for "Nhiệm vụ hằng ngày: {tên}") and the claim id in the same state; a known claim id is a replay. Outside the
 * runner's daily cap (`days` untouched, AC-11.2). The caller checks the day and that the reward is earned.
 */
export function applyMissionClaim(
  state: WalletState,
  input: {
    claimId: string;
    day: string;
    kind: 'mission' | 'missionBonus';
    amount: number;
    missionId: string | null;
    at: number;
  },
): { state: WalletState; replayed: boolean } {
  const claims = state.missionClaims ?? [];
  if (claims.some((c) => c.id === input.claimId)) return { state, replayed: true };
  const balance = state.balance + input.amount;
  const tx: CoinTxRow = {
    id: input.claimId,
    at: input.at,
    kind: input.kind,
    amount: input.amount,
    balanceAfter: balance,
    runId: null,
    itemId: input.missionId,
  };
  const keepFrom = vnDayKey(Date.parse(`${input.day}T12:00:00+07:00`) - DAY_MS);
  return {
    replayed: false,
    state: {
      ...state,
      balance,
      pending: [...state.pending, tx],
      missionClaims: [
        ...claims.filter((c) => c.day >= keepFrom),
        { id: input.claimId, day: input.day },
      ],
    },
  };
}

/* ---------- API contracts ---------- */

const dayKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const missionSlotSchema = z.enum(MISSION_SLOTS);
export const missionStateSchema = z.enum(['doing', 'done', 'claimed']);

export const missionViewSchema = z.object({
  slot: z.enum(MISSION_TIERS),
  id: z.string(),
  progress: z.number().int().min(0),
  target: z.number().int().min(1),
  xu: z.number().int(),
  state: missionStateSchema,
  completedAt: z.iso.datetime({ offset: true }).nullable(),
});
export type MissionView = z.infer<typeof missionViewSchema>;

/** `GET /api/missions/today`. */
export const missionsTodaySchema = z.object({
  now: z.iso.datetime({ offset: true }),
  day: dayKey,
  missions: z.array(missionViewSchema).length(3),
  bonus: z.object({
    done: z.number().int().min(0).max(3),
    state: z.enum(['locked', 'done', 'claimed']),
  }),
  boxSeen: z.boolean(),
  panelSeen: z.boolean(),
});
export type MissionsToday = z.infer<typeof missionsTodaySchema>;

/** `POST /api/missions/events` — what only the device sees (§7 #1 – #3); never a count or xu (NFR-6). */
export const missionEventRequestSchema = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('place'), place: z.enum(['bridge', 'gazebo']) }),
  z.strictObject({ kind: z.literal('tryOn'), itemId: z.string().min(1).max(64) }),
]);
export type MissionEventRequest = z.infer<typeof missionEventRequestSchema>;

/** `POST /api/missions/claims`. */
export const missionClaimRequestSchema = z.strictObject({ day: dayKey, slot: missionSlotSchema });
export type MissionClaimRequest = z.infer<typeof missionClaimRequestSchema>;

export const missionClaimResponseSchema = z.object({
  result: z.enum(['claimed', 'already']),
  amount: z.number().int(),
  balance: z.number().int().min(0),
  today: missionsTodaySchema,
});
export type MissionClaimResponse = z.infer<typeof missionClaimResponseSchema>;

/** `POST /api/missions/seen` — the daily box closed / the panel opened (AC-5.1, AC-5.4). */
export const missionSeenRequestSchema = z.strictObject({
  what: z.enum(['box', 'panel']),
  day: dayKey,
});

/** Dev / test only: `POST /api/dev/missions`. */
export const missionDevPresetSchema = z.strictObject({
  ids: z.array(z.string()).length(3).optional(),
  progress: z.array(z.number().int().min(0)).length(3).optional(),
  boxSeen: z.boolean().optional(),
  panelSeen: z.boolean().optional(),
});

export const MISSION_ERROR_CODES = {
  dayOver: 'MISSION_DAY_OVER',
  notDone: 'MISSION_NOT_DONE',
} as const;

/** UI wording of §7 (verbatim). */
export const MISSION_TEXT = {
  button: 'Nhiệm vụ',
  buttonCount: (k: number) => `Nhiệm vụ, ${k} phần thưởng chờ nhận`,
  buttonOpen: (u: number) => `Nhiệm vụ, còn ${u} nhiệm vụ đang làm`,
  buttonNone: 'Nhiệm vụ, đã nhận hết phần thưởng hôm nay',
  boxTitle: 'Nhiệm vụ hôm nay',
  today: (date: string) => `Hôm nay · ${date}`,
  boxLine:
    'Hoàn thành nhiệm vụ để nhận xu. Nhớ nhận thưởng trước 00:00 — phần thưởng chưa nhận sẽ mất khi sang ngày mới.',
  boxBonus: `Hoàn thành cả 3 nhiệm vụ: +${MISSION_BONUS_XU} xu`,
  view: 'Xem nhiệm vụ',
  later: 'Để sau',
  panelTitle: 'Nhiệm vụ hằng ngày',
  close: 'Đóng',
  doing: 'Đang làm',
  goTo: 'Đi tới',
  done: 'Hoàn thành',
  claim: 'Nhận thưởng',
  claimed: 'Đã nhận',
  bonusName: 'Hoàn thành cả 3 nhiệm vụ',
  capNote: 'Xu từ nhiệm vụ không tính vào giới hạn 300 xu mỗi ngày của Chạy cùng chibi.',
  lossNote: 'Phần thưởng chưa nhận sẽ mất lúc 00:00.',
  credited: (x: number) => `+${x} xu đã được cộng vào ví.`,
  already: 'Phần thưởng này đã được nhận.',
  dayOver: (date: string) => `Đã sang ngày mới. Phần thưởng của ngày ${date} không còn nhận được.`,
  claimFailed: 'Chưa nhận được thưởng. Vui lòng thử lại.',
  newDay: 'Đã sang ngày mới. Đây là nhiệm vụ của hôm nay.',
  loadFailed: 'Không tải được nhiệm vụ. Vui lòng thử lại.',
  retry: 'Thử lại',
  notice: (name: string, xu: number) =>
    `Hoàn thành nhiệm vụ "${name}"! Mở Nhiệm vụ trên bản đồ để nhận +${xu} xu.`,
  noticeAll: (name: string) =>
    `Hoàn thành nhiệm vụ "${name}"! Bạn đã xong cả 3 nhiệm vụ hôm nay — mở Nhiệm vụ trên bản đồ để nhận thưởng.`,
  arrived: (place: MissionPlace) =>
    `Bạn đã tới ${place === 'bridge' ? 'Hồ và cầu gỗ' : 'Chòi nghỉ mát'}.`,
  historyMission: (name: string) => `Nhiệm vụ hằng ngày: ${name}`,
  historyBonus: 'Thưởng hoàn thành 3 nhiệm vụ',
  rowName: (tier: MissionTier, name: string, a: number, b: number, xu: number, state: string) =>
    `${MISSION_TIER_LABEL[tier]}, ${name}, ${a} trên ${b}, cộng ${xu} xu, ${state}`,
} as const;
