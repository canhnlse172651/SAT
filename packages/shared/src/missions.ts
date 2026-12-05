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

/**
 * V26-89 (owner 2026-12-02): the 3 slots of a day are no longer Dễ / Vừa / Khó but 1 "Chủ đề" (complete one conversation
 * topic, +50), 2 "Hoạt động" (the temple or the lucky numbers, +40), 3 "Trò chơi" (one game, +30). The slot keys stay
 * (stored days, claim ids, the API): easy = Chủ đề, medium = Hoạt động, hard = Trò chơi.
 */
export const MISSION_TIER_LABEL: Record<MissionTier, string> = {
  easy: 'Chủ đề',
  medium: 'Hoạt động',
  hard: 'Trò chơi',
};
export const MISSION_TIER_XU: Record<MissionTier, number> = { easy: 50, medium: 40, hard: 30 };
/** The rewards of the slots before V26-89 — the missions of that pool keep them on the day they were drawn. */
const OLD_TIER_XU: Record<MissionTier, number> = { easy: 30, medium: 40, hard: 50 };
/** "Hoàn thành cả 3 nhiệm vụ" (REQ-9). */
export const MISSION_BONUS_XU = 50;
/** 30 + 40 + 50 + 50 (AC-9.4). */
export const MISSION_DAILY_MAX = 170;

/** The 6 activities of §7 — the 3 missions of a day belong to 3 different ones (AC-2.1). */
export type MissionActivity =
  | 'walk'
  | 'store'
  | 'runner'
  | 'quiz'
  | 'restaurant'
  | 'street'
  | 'topic'
  | 'temple'
  | 'lucky';
export type MissionPlace = 'bridge' | 'gazebo';
/** Where "Đi tới" walks (§7): a place of 019 / 022, or a building's door (highlighted, never opened). */
export type MissionGoTo =
  | { kind: 'place'; place: MissionPlace | 'talk' }
  | {
      kind: 'item';
      item:
        | 'store'
        | 'runner'
        | 'quiz'
        | 'airport'
        | 'station'
        | 'temple'
        | 'lucky'
        | `conv${1 | 2 | 3 | 4 | 5 | 6 | 7}`;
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
  needs: 'runner' | 'quiz' | 'lucky' | null;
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
  xu = MISSION_TIER_XU[tier],
): MissionDef => ({
  id,
  tier,
  name,
  description,
  xu,
  target,
  activity,
  needs,
  goTo,
});

const RUNNER: MissionGoTo = { kind: 'item', item: 'runner' };
const RESTAURANT: MissionGoTo = { kind: 'item', item: 'conv1' };
const STREET: MissionGoTo = { kind: 'place', place: 'talk' };

const TEMPLE: MissionGoTo = { kind: 'item', item: 'temple' };

/**
 * V26-89: the pool drawn since 2026-12-02 — slot 1 one conversation topic (`topic@<topic>`, any of the 9, `missionDef`),
 * slot 2 the temple or the lucky numbers, slot 3 one game.
 */
export const MISSIONS: readonly MissionDef[] = [
  def(
    'topic',
    'easy',
    'Hoàn thành 1 chủ đề giao tiếp',
    'Học hết các chặng của câu chuyện một chủ đề giao tiếp trong hôm nay.',
    1,
    'topic',
    null,
    STREET,
  ),
  def(
    'temple',
    'medium',
    'Cầu nguyện và cúng dường ở Chùa',
    'Vào Chùa, ngồi lên một bồ đoàn, gửi 1 lời cầu nguyện và cúng dường (số xu tùy bạn, ít nhất 10 xu).',
    2,
    'temple',
    null,
    TEMPLE,
  ),
  def(
    'temple-pray',
    'medium',
    'Cầu nguyện ở Chùa',
    'Vào Chùa, ngồi lên một bồ đoàn và gửi 1 lời cầu nguyện.',
    1,
    'temple',
    null,
    TEMPLE,
  ),
  def(
    'lucky',
    'medium',
    'Mua số may mắn',
    'Vào Cửa hàng số may mắn và mua ít nhất 1 số cho lần quay tới.',
    1,
    'lucky',
    'lucky',
    { kind: 'item', item: 'lucky' },
  ),
  def(
    'run-1',
    'hard',
    'Chơi 1 lượt Chạy cùng chibi',
    'Chơi hết 1 lượt Chạy cùng chibi và trả lời ít nhất 1 câu hỏi.',
    1,
    'runner',
    'runner',
    RUNNER,
  ),
  def(
    'quiz-1',
    'hard',
    'Chơi 1 lượt AI là triệu phú',
    'Chơi hết 1 lượt AI là triệu phú (cược ít nhất 10 xu). Thắng hay thua đều được tính.',
    1,
    'quiz',
    'quiz',
    { kind: 'item', item: 'quiz' },
  ),
];
export const MISSION_IDS = MISSIONS.map((m) => m.id);

/** `def` of the pool before V26-89: its tier's old reward. */
const old = (
  id: string,
  tier: MissionTier,
  name: string,
  description: string,
  target: number,
  activity: MissionActivity,
  needs: MissionDef['needs'],
  goTo: MissionGoTo,
): MissionDef => def(id, tier, name, description, target, activity, needs, goTo, OLD_TIER_XU[tier]);

/** "Kho nhiệm vụ" of §7 before V26-89 (never drawn again; shown, counted and claimed on the day they were drawn). */
const OLD_POOL: readonly MissionDef[] = [
  old(
    'bridge',
    'easy',
    'Dạo qua cầu gỗ',
    'Đưa nhân vật của bạn tới cây cầu gỗ bắc qua hồ trong công viên.',
    1,
    'walk',
    null,
    { kind: 'place', place: 'bridge' },
  ),
  old(
    'gazebo',
    'easy',
    'Nghỉ chân ở chòi nghỉ mát',
    'Đưa nhân vật của bạn tới chòi nghỉ mát trong công viên.',
    1,
    'walk',
    null,
    { kind: 'place', place: 'gazebo' },
  ),
  old(
    'try-on',
    'easy',
    'Mặc thử 3 món ở Cửa hàng',
    'Vào Cửa hàng và chọn 3 món khác nhau để mặc thử. Không cần mua.',
    3,
    'store',
    null,
    { kind: 'item', item: 'store' },
  ),
  old(
    'run-10',
    'medium',
    'Trả lời đúng 10 câu trong Chạy cùng chibi',
    'Trả lời đúng tổng cộng 10 câu hỏi trong các lượt Chạy cùng chibi hôm nay.',
    10,
    'runner',
    'runner',
    RUNNER,
  ),
  old(
    'street-1',
    'medium',
    'Học 1 tình huống ở Phố giao tiếp',
    'Học xong 1 tình huống HSK 1 – 2 của một chủ đề ở Phố giao tiếp (trừ Nhà hàng). Học lại cũng được tính.',
    1,
    'street',
    null,
    STREET,
  ),
  old(
    'quiz-5',
    'hard',
    'Trả lời đúng 5 câu trong AI là triệu phú',
    'Trả lời đúng tổng cộng 5 câu trong các lượt AI là triệu phú hôm nay. Mỗi lượt cần cược ít nhất 10 xu.',
    5,
    'quiz',
    'quiz',
    { kind: 'item', item: 'quiz' },
  ),
  old(
    'run-20',
    'hard',
    'Trả lời đúng 20 câu trong Chạy cùng chibi',
    'Trả lời đúng tổng cộng 20 câu hỏi trong các lượt Chạy cùng chibi hôm nay.',
    20,
    'runner',
    'runner',
    RUNNER,
  ),
  old(
    'restaurant',
    'hard',
    'Hoàn thành chủ đề Nhà hàng',
    'Vào Nhà hàng ở Phố giao tiếp và học hết 5 chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần.',
    STORY_STAGE_COUNT,
    'restaurant',
    null,
    RESTAURANT,
  ),
  old(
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


/**
 * Restaurant missions of before 2026-11-27 ("Vào Nhà hàng và gọi món", "Hoàn thành 2 chặng ở Nhà hàng"): never drawn
 * again, still shown, counted and claimed on the day they were drawn.
 */
const LEGACY_MISSIONS: readonly MissionDef[] = [
  ...OLD_POOL,
  old(
    'restaurant-1',
    'medium',
    'Vào Nhà hàng và gọi món',
    'Vào Nhà hàng ở Phố giao tiếp và học xong 1 chặng của câu chuyện.',
    1,
    'restaurant',
    null,
    RESTAURANT,
  ),
  old(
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

/** A topic 2 – 8 already played as a 3D story (022 REQ-27). */
const switched = (topicId: string): boolean => topicId !== 'nha-hang' && !!storyDef(topicId);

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
  // V26-89: slot 1 — "Hoàn thành chủ đề {X}", any of the 9 topics (each a 3D story)
  if (base.id === 'topic') {
    const story = storyDef(situationId);
    const t = convTopic(situationId);
    if (!story || !t) return undefined;
    const n = story.stages.length;
    const where = t.n >= 8 ? `${t.name} ở ngoại ô` : t.name;
    return {
      ...base,
      id,
      storyTopic: t.id,
      target: n,
      name: `Hoàn thành chủ đề ${t.name}`,
      description: `Vào ${where} và học hết ${n} chặng của câu chuyện trong hôm nay. Mỗi chặng học xong hôm nay được tính một lần.`,
      goTo: topicGoTo(t.n),
    };
  }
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

/* ---------- the daily pick (REQ-2; V26-89) ---------- */

export interface MissionEligibility {
  runner: boolean;
  quiz: boolean;
  /** The HV's xu when the day's missions are drawn (V26-89: the temple's offering, the lucky numbers). */
  balance: number;
}

/**
 * Minimums: 10 published words for the runner (017 AC-2.2), 10 xu + 20 words for the quiz (018); V26-89: 100 xu for a
 * lucky number (021), 10 xu for an offering (024) — below it the temple mission asks for a prayer only.
 */
export const MISSION_NEEDS = {
  runnerWords: 10,
  quizWords: 20,
  quizBalance: 10,
  luckyBalance: 100,
  offeringBalance: 10,
} as const;

/** `counts` = published vocabulary entries per HSK level of the workspace. */
export function eligibleFor(input: {
  balance: number;
  counts: readonly number[];
}): MissionEligibility {
  const most = Math.max(0, ...input.counts);
  return {
    runner: most >= MISSION_NEEDS.runnerWords,
    quiz: input.balance >= MISSION_NEEDS.quizBalance && most >= MISSION_NEEDS.quizWords,
    balance: input.balance,
  };
}

export type MissionCombo = readonly [string, string, string];

/** V26-89: the 9 conversation topics, every one a 3D story (022). */
export const MISSION_TOPICS: readonly string[] = CONV_TOPICS.filter((t) => storyDef(t.id)).map(
  (t) => t.id,
);

/** What the HV was given before (V26-89, "không bị vào một chủ đề hoài"). */
export interface MissionHistory {
  /** Topics already drawn in the current round of the 9, oldest first (stored with the latest mission day). */
  topicBag: readonly string[];
  /** The picks of the HV's latest mission days, newest first (the last 2 are read). */
  recent: readonly (readonly string[])[];
}
export const NO_MISSION_HISTORY: MissionHistory = { topicBag: [], recent: [] };

const activityOf = (id: string | undefined): MissionActivity | undefined =>
  id === undefined ? undefined : missionDef(id)?.activity;

/** Never the same activity / game 3 days in a row when another one may be drawn. */
function varied(
  options: readonly MissionDef[],
  recent: MissionHistory['recent'],
  slot: number,
): readonly MissionDef[] {
  const [a, b] = recent.slice(0, 2).map((p) => activityOf(p[slot]));
  if (!a || a !== b) return options;
  const others = options.filter((o) => o.activity !== a);
  return others.length > 0 ? others : options;
}

/**
 * The day's 3 missions (V26-89): 1 "Hoàn thành chủ đề {X}" — the topics are dealt like a deck: each of the 9 once before
 * any comes back, and a new round never starts with yesterday's topic; 2 the temple (a prayer + an offering, or only a
 * prayer under 10 xu) or the lucky numbers (only from 100 xu); 3 one round of "Chạy cùng chibi" or "AI là triệu phú"
 * (as their needs allow). Slots 2 and 3 never give the same thing 3 days in a row when the other may be drawn.
 * `randomInt(max)` ∈ [0, max) (crypto on the server). Returns the ids and the topic round to store with the day.
 */
export function pickMissions(
  e: MissionEligibility,
  randomInt: (max: number) => number,
  history: MissionHistory = NO_MISSION_HISTORY,
): { ids: MissionCombo; topicBag: string[] } {
  const one = <T>(xs: readonly T[]): T => {
    const x = xs[randomInt(xs.length)];
    if (x === undefined) throw new Error('no mission to draw');
    return x;
  };
  let bag = history.topicBag.filter((t) => MISSION_TOPICS.includes(t));
  if (bag.length >= MISSION_TOPICS.length) bag = [];
  let free = MISSION_TOPICS.filter((t) => !bag.includes(t));
  if (bag.length === 0) {
    const yesterday = missionDef(history.recent[0]?.[0] ?? '')?.storyTopic;
    const rest = free.filter((t) => t !== yesterday);
    if (rest.length > 0) free = rest;
  }
  const topic = one(free);
  const byId = (id: string): MissionDef => {
    const d = MISSIONS.find((m) => m.id === id);
    if (!d) throw new Error(`mission ${id} missing`);
    return d;
  };
  const activities = [
    byId(e.balance >= MISSION_NEEDS.offeringBalance ? 'temple' : 'temple-pray'),
    ...(e.balance >= MISSION_NEEDS.luckyBalance ? [byId('lucky')] : []),
  ];
  const games = [...(e.runner ? [byId('run-1')] : []), ...(e.quiz ? [byId('quiz-1')] : [])];
  const activity = one(varied(activities, history.recent, 1));
  // no game can be played without vocabulary: the runner's mission still stands (it opens as soon as words exist)
  const game = one(varied(games.length > 0 ? games : [byId('run-1')], history.recent, 2));
  return { ids: [`topic@${topic}`, activity.id, game.id], topicBag: [...bag, topic] };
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
  | { kind: 'tryOn'; itemId: string }
  /** V26-89: 024 a prayer was saved / an offering debited; 021 lucky numbers bought; 018 a round ended. */
  | { kind: 'prayer' }
  | { kind: 'offering' }
  | { kind: 'lucky' }
  | { kind: 'quizRound' };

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

const TEMPLE_PRAYED = 'temple:prayer';
const TEMPLE_OFFERED = 'temple:offering';

function gain(pickId: string, e: MissionEvent, tried: readonly string[]): number {
  const def = missionDef(pickId);
  if (!def) return 0;
  if (e.kind === 'situation' && def.situation) return e.id === def.situation ? 1 : 0;
  if (def.storyTopic)
    return e.kind === 'stage' &&
      (e.topic ?? 'nha-hang') === def.storyTopic &&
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
    // V26-89: a prayer and an offering, each counted once a day
    case 'temple':
      if (e.kind === 'prayer') return tried.includes(TEMPLE_PRAYED) ? 0 : 1;
      return e.kind === 'offering' && !tried.includes(TEMPLE_OFFERED) ? 1 : 0;
    case 'temple-pray':
      return e.kind === 'prayer' ? 1 : 0;
    case 'lucky':
      return e.kind === 'lucky' ? 1 : 0;
    case 'quiz-1':
      return e.kind === 'quizRound' ? 1 : 0;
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
        : event.kind === 'prayer'
          ? TEMPLE_PRAYED
          : event.kind === 'offering'
            ? TEMPLE_OFFERED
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
  historyMission: (name: string) => `Nhiệm vụ hằng ngày: ${name}`,
  historyBonus: 'Thưởng hoàn thành 3 nhiệm vụ',
  rowName: (tier: MissionTier, name: string, a: number, b: number, xu: number, state: string) =>
    `${MISSION_TIER_LABEL[tier]}, ${name}, ${a} trên ${b}, cộng ${xu} xu, ${state}`,
} as const;
