/**
 * Module 022 — topic stories on S31: a topic's stages, roles and meet points (`StoryDef`), the content model of a stage /
 * interlude, its automated check (AC-11.8, NFR-4) and the progress contracts (REQ-19). V26-55 built it for the
 * restaurant (5 stages, spec §7 "Câu chuyện Nhà hàng"); V26-61 makes it the shared engine of every topic. The lines are
 * in the topic files, exported only by `@sat/shared/conversation-scripts`.
 */
import { z } from 'zod';
import {
  CONV_TOPIC_IDS,
  convRole,
  type ConvRole,
  type ConvTopicId,
  convTopic,
} from './catalogue.js';
import { HOTEL_MOVE_IDS } from './room-hotel.js';
import { checkScript, zhProblems, type ConvScript, type Zh } from './rules.js';

export type StoryRoleId = 'waiter' | 'chef' | 'cashier';
export type MeetId = 'door' | 'table' | 'kitchen' | 'cashier';

/** The three characters who speak to the HV (§7 "Nhân vật trong nhà hàng"). */
export const STORY_ROLES: Readonly<Record<StoryRoleId, ConvRole>> = {
  waiter: convRole('Phục vụ', '服务员', 'fúwùyuán'),
  chef: convRole('Đầu bếp', '厨师', 'chúshī'),
  cashier: convRole('Thu ngân', '收银员', 'shōuyínyuán'),
};

/** Display names of the meet points (§7 "Điểm gặp"). */
export const MEET_NAMES: Readonly<Record<MeetId, string>> = {
  door: 'Cửa vào',
  table: 'Bàn của bạn',
  kitchen: 'Quầy bếp',
  cashier: 'Quầy thu ngân',
};

export interface StoryStageMeta {
  n: number;
  /** `<topic>-c<n>` — logged with events (NFR-10). */
  id: string;
  name: string;
  hanzi: string;
  pinyin: string;
  level: 1 | 2 | 3;
  /** Where the HV talks in this stage (restaurant: stage 1 starts at the door, then sits at the table — §7). */
  meet: string;
  speaker: string;
  /** Topics 2 – 8 (V26-61): the situation this stage chains, word for word (AC-11.11). */
  situation?: string;
}

const stage = (
  n: number,
  name: string,
  hanzi: string,
  pinyin: string,
  level: StoryStageMeta['level'],
  meet: MeetId,
  speaker: StoryRoleId,
): StoryStageMeta => ({ n, id: `nha-hang-c${n}`, name, hanzi, pinyin, level, meet, speaker });

/** §7 "Câu chuyện Nhà hàng", verbatim (AC-11.1, AC-11.8, AC-19.1). */
export const STORY_STAGES: readonly StoryStageMeta[] = [
  stage(1, 'Vào quán và gọi món', '进门点菜', 'jìn mén diǎn cài', 2, 'door', 'waiter'),
  stage(2, 'Gọi thêm và đổi món', '加菜和换菜', 'jiā cài hé huàn cài', 3, 'table', 'waiter'),
  stage(3, 'Trò chuyện với đầu bếp', '和厨师聊天', 'hé chúshī liáotiān', 2, 'kitchen', 'chef'),
  stage(4, 'Thanh toán', '买单', 'mǎidān', 2, 'cashier', 'cashier'),
  stage(5, 'Ra về', '离开餐厅', 'líkāi cāntīng', 2, 'door', 'waiter'),
];

export const STORY_STAGE_COUNT = 5;
/** The story's id in progress and events: the restaurant topic. */
export const STORY_ID = 'nha-hang';

export function storyStage(n: number): StoryStageMeta | undefined {
  return STORY_STAGES.find((s) => s.n === n);
}

/* ---------- content model ---------- */

/**
 * A scripted movement of the room (§7 "Đoạn nối", stage moves): who walks where and what changes on your table is
 * `applyMove` in `room.ts`.
 */
export const STORY_MOVES = [
  'leadToTable',
  'waiterToTable',
  'waiterToKitchen',
  'chefCooks',
  'serveFirst',
  'waiterWait',
  'takeBeefNoodles',
  'serveSwap',
  'finishMeal',
  'packBox',
  'waiterToDoor',
] as const;
export type StoryMove = (typeof STORY_MOVES)[number];

/** A line of an interlude, spoken by one of the roles (AC-17.5: shown and read like the other role's lines). */
export interface StoryLine extends Zh {
  role: string;
}

/** A stage: a script (same turn rules as a situation) plus the movements that run after a given line. */
export interface StoryStageScript extends ConvScript {
  /** `after` = index of the line after which the movement runs; the next line waits for it (AC-17.5). */
  moves: readonly { after: number; move: string }[];
}

export type InterludeStep = { move: string } | { line: StoryLine };

/** What runs by itself after the last line of stage `after` (AC-19.1). */
export interface StoryInterlude {
  after: number;
  steps: readonly InterludeStep[];
}

/** The lines of a topic story: one script per stage, one interlude between two stages. */
export interface StoryScript {
  stages: readonly StoryStageScript[];
  interludes: readonly StoryInterlude[];
}

/**
 * A topic story (V26-61): who speaks, where the HV talks, its stages in order, the scripted moves of its place and the
 * story-wide content limits. The place itself (`StoryRoom`) and the lines (`StoryScript`) belong to the same topic.
 */
export interface StoryDef {
  topic: ConvTopicId;
  /** {nơi chốn} · {khu vực} of §7 "Nơi chốn 3D của chủ đề" ("nhà hàng" · "phòng ăn"). */
  place: string;
  area: string;
  roles: Readonly<Record<string, ConvRole>>;
  /** Roles heard by phone (not drawn): their floating name shows only while they speak or are to be talked to. */
  remote?: readonly string[];
  meetNames: Readonly<Record<string, string>>;
  stages: readonly StoryStageMeta[];
  moves: readonly string[];
  /** Turns and new words over the whole story. */
  totals: { turns: readonly [number, number]; words: readonly [number, number] };
}

/** AC-11.8: a stage has 4 – 12 lines, 2 – 6 turns, 0 – 10 new words. */
export const STAGE_LIMITS = { lines: [4, 12], turns: [2, 6], words: [0, 10] } as const;

/** Every rule of AC-11.8 / NFR-4 a machine can check on a story; [] = it passes. */
export function checkStory(story: StoryScript, def: StoryDef = RESTAURANT_STORY): string[] {
  const out: string[] = [];
  const count = def.stages.length;
  if (story.stages.length !== count) out.push(`stages: ${story.stages.length} (${count})`);
  story.stages.forEach((s, i) => {
    const where = `stage ${i + 1}`;
    out.push(...checkScript(s, STAGE_LIMITS).map((p) => `${where}: ${p}`));
    for (const m of s.moves)
      if (m.after < 0 || m.after >= s.lines.length - 1 || !def.moves.includes(m.move))
        out.push(`${where}: move after line ${m.after + 1} (${m.move})`);
  });
  if (story.interludes.length !== count - 1)
    out.push(`interludes: ${story.interludes.length} (${count - 1})`);
  story.interludes.forEach((it, i) => {
    const where = `interlude ${i + 1}`;
    if (it.after !== i + 1) out.push(`${where}: after stage ${it.after}`);
    const lines = it.steps.flatMap((st) => ('line' in st ? [st.line] : []));
    if (lines.length > 2) out.push(`${where}: ${lines.length} lines (0 – 2)`);
    lines.forEach((l, j) => {
      out.push(...zhProblems(`${where} line ${j + 1}`, l));
      if (!def.roles[l.role]) out.push(`${where} line ${j + 1}: unknown role`);
    });
    for (const st of it.steps)
      if ('move' in st && !def.moves.includes(st.move)) out.push(`${where}: move ${st.move}`);
  });
  const turns = story.stages.reduce(
    (n, s) => n + s.lines.filter((l) => l.speaker === 'you').length,
    0,
  );
  const [t0, t1] = def.totals.turns;
  if (turns < t0 || turns > t1) out.push(`story: ${turns} turns (${t0} – ${t1})`);
  const words = story.stages.reduce((n, s) => n + s.words.length, 0);
  const [w0, w1] = def.totals.words;
  if (words < w0 || words > w1) out.push(`story: ${words} new words (${w0} – ${w1})`);
  return out;
}

/** The restaurant story (V26-55). */
export const RESTAURANT_STORY: StoryDef = {
  topic: 'nha-hang',
  place: 'nhà hàng',
  area: 'phòng ăn',
  roles: STORY_ROLES,
  meetNames: MEET_NAMES,
  stages: STORY_STAGES,
  moves: STORY_MOVES,
  totals: { turns: [15, 25], words: [20, 40] },
};

/**
 * The 3 stages of a topic 2 – 8 story (V26-61, AC-11.11): its situations in `order` (topic 8: 1, 3, 2), each with the
 * situation's name, Chinese name and level, talked through at `meets[k]` with `speakers[k]`.
 */
function situationStages(
  topic: ConvTopicId,
  order: readonly number[],
  meets: readonly string[],
  speakers: readonly string[],
): StoryStageMeta[] {
  const t = convTopic(topic);
  return order.map((k, i) => {
    const s = t?.situations[k - 1];
    if (!s) throw new Error(`${topic}: no situation ${k}`);
    return {
      n: i + 1,
      id: `${topic}-c${i + 1}`,
      name: s.name,
      hanzi: s.hanzi,
      pinyin: s.pinyin,
      level: s.level,
      meet: meets[i] ?? '',
      speaker: speakers[i] ?? '',
      situation: s.id,
    };
  });
}

/**
 * Topic 2 — Khách sạn: V26-61 (§7 "Câu chuyện của chủ đề 2 – 8") extended to 5 stages by the owner on 2026-11-29 (V26-62):
 * check in at the desk, the housekeeper at the room door, two phone calls from the bedside (the desk — situation 2.2 —,
 * room service), check out at the desk. The callers are characters standing on the phone ("… (qua điện thoại)").
 */
export const HOTEL_STORY: StoryDef = {
  topic: 'khach-san',
  place: 'khách sạn',
  area: 'khách sạn',
  roles: {
    reception: convRole('Lễ tân', '前台', 'qiántái'),
    housekeeper: convRole('Nhân viên buồng phòng', '客房服务员', 'kèfáng fúwùyuán'),
    receptionPhone: convRole('Lễ tân (qua điện thoại)', '前台', 'qiántái'),
    roomService: convRole('Phục vụ phòng (qua điện thoại)', '客房送餐', 'kèfáng sòngcān'),
  },
  remote: ['receptionPhone', 'roomService'],
  meetNames: {
    door: 'Cửa vào',
    desk: 'Quầy lễ tân',
    lift: 'Thang máy',
    roomDoor: 'Cửa phòng 816',
    phone: 'Điện thoại cạnh giường',
  },
  stages: [
    ...situationStages('khach-san', [1], ['desk'], ['reception']),
    {
      n: 2,
      id: 'khach-san-c2',
      name: 'Gặp nhân viên buồng phòng',
      hanzi: '客房服务',
      pinyin: 'kèfáng fúwù',
      level: 3,
      meet: 'roomDoor',
      speaker: 'housekeeper',
    },
    {
      ...situationStages('khach-san', [2], ['phone'], ['receptionPhone'])[0]!,
      n: 3,
      id: 'khach-san-c3',
    },
    {
      n: 4,
      id: 'khach-san-c4',
      name: 'Gọi đồ ăn lên phòng',
      hanzi: '叫送餐',
      pinyin: 'jiào sòngcān',
      level: 3,
      meet: 'phone',
      speaker: 'roomService',
    },
    { ...situationStages('khach-san', [3], ['desk'], ['reception'])[0]!, n: 5, id: 'khach-san-c5' },
  ],
  moves: HOTEL_MOVE_IDS,
  totals: { turns: [15, 28], words: [20, 45] },
};

/** The topics already played as a 3D story on S31 (V26-61 rolls them out one at a time — REQ-27). */
export const STORY_DEFS: Readonly<Partial<Record<ConvTopicId, StoryDef>>> = {
  'nha-hang': RESTAURANT_STORY,
  'khach-san': HOTEL_STORY,
};

export function storyDef(topic: string): StoryDef | undefined {
  return STORY_DEFS[topic as ConvTopicId];
}

/** The speaking role `id` of a story, with a neutral fallback (never shown for valid content). */
export function storyRole(def: StoryDef, id: string): ConvRole {
  return def.roles[id] ?? convRole(id, '', '');
}

/* ---------- progress (REQ-19) ---------- */

/** At most 2 mistakes per turn, at most 6 turns in a stage (AC-6.4, AC-11.8). */
export const STORY_MAX_STAGE_MISTAKES = 12;

const runId = z.uuid();

/**
 * `GET /api/conversation/story` — the caller's story progress (AC-19.4). Since 2026-11-27 (owner) a run lives one
 * Vietnam day: an open run of an earlier day is not resumed (the story starts again at stage 1), and `today` counts the
 * different stages learnt today — the building's "Hôm nay {k}/5" and the mission "Hoàn thành chủ đề Nhà hàng".
 */
export const convStoryProgressSchema = z.object({
  completed: z.boolean(),
  today: z.number().int().min(0).max(5),
  /** "Lần tốt nhất": fewest mistakes of all completed runs (AC-19.5). */
  best: z.number().int().min(0).nullable(),
  /** The open run and its finished stages, in order (AC-19.2). */
  run: z
    .object({
      id: runId,
      stages: z.array(
        z.object({ n: z.number().int().min(1).max(5), mistakes: z.number().int().min(0) }),
      ),
    })
    .nullable(),
});
export type ConvStoryProgress = z.infer<typeof convStoryProgressSchema>;

/** `GET /api/conversation/stories` — every story topic's progress, for the map labels (V26-61). */
export const convStoriesSchema = z.object({
  items: z.array(convStoryProgressSchema.extend({ topic: z.enum(CONV_TOPIC_IDS) })),
});

/** `POST /api/conversation/story/stages` — stage `stage` of run `runId` reached its last line (AC-19.2, AC-19.5). */
/** The story's topic in requests (V26-61); absent = the restaurant, as before. */
const storyTopic = z.enum(CONV_TOPIC_IDS).optional();

export const convStoryStageRequestSchema = z.strictObject({
  topic: storyTopic,
  runId,
  stage: z.number().int().min(1).max(5),
  mistakes: z.number().int().min(0).max(STORY_MAX_STAGE_MISTAKES),
});

/** `POST /api/conversation/story/restart` — drop run `runId` ("Bắt đầu lại", AC-18.5). */
export const convStoryRestartRequestSchema = z.strictObject({ topic: storyTopic, runId });

/** The label of a story topic's building on S26, its list item and 2D card: stages learnt today, 0 again at 00:00. */
export function storyLabel(p: ConvStoryProgress | null, def: StoryDef = RESTAURANT_STORY): string {
  return `Hôm nay ${p?.today ?? 0}/${def.stages.length}`;
}
