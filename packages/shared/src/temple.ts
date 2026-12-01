/**
 * Module 024 — Chùa (S32, T29): the plan of the temple's two areas ("Sân chùa", "Chánh điện") walkable through 022's room
 * grid, the prayer and offering rules, the offering transition on the 017 wallet, and the API / live contracts. Units are
 * the city's (`city.ts`): a standing chibi is `METRE` tall; x to the right, z towards the camera; heading 0 = facing +z.
 * The two areas are separate boxes of one plan — the camera shows the one the HV is in (like 022's hotel).
 */
import { z } from 'zod';
import { clampVisible, visibleLength } from './city.js';
import {
  type RoomBox,
  type RoomDisc,
  type RoomGrid,
  type RoomPoint,
  type RoomSpot,
  buildGrid,
} from './conversation/place.js';
import type { CoinTxRow, WalletState } from './game.js';
import { objectId } from './ids.js';

export const TEMPLE_RULES = {
  /** Visible characters of a prayer (AC-8.1). */
  prayerMax: 500,
  /** Prayers per HV per Vietnam day (AC-8.2). */
  prayersPerDay: 10,
  /** Xu per offering (AC-9.2). */
  offerMin: 10,
  offerMax: 100_000,
  quick: [10, 50, 100, 500],
  /** "Lời cầu nguyện của tôi" and T29 pages (AC-8.4, AC-12.2). */
  page: 20,
  /** Offering request ids kept in the wallet to recognise a resent confirmation (AC-10.2). */
  offeringsKept: 20,
  cushions: 24,
  rows: 4,
  cols: 6,
} as const;

export const TEMPLE_ERROR_CODES = {
  PRAYER_LIMIT: 'TEMPLE_PRAYER_LIMIT',
  SEAT_TAKEN: 'TEMPLE_SEAT_TAKEN',
  NOT_IN: 'TEMPLE_NOT_IN',
  REPLACED: 'TEMPLE_REPLACED',
} as const;

/** Messages of spec §7 the server sends with its refusals (the web shows the same words). */
export const TEMPLE_MESSAGES = {
  prayerLimit: 'Hôm nay bạn đã gửi đủ 10 lời cầu nguyện. Hãy quay lại vào ngày mai.',
  seatTaken: 'Bồ đoàn này đã có người ngồi. Hãy chọn bồ đoàn khác.',
  insufficient: (a: number): string =>
    `Bạn không đủ xu để cúng dường ${a.toLocaleString('vi-VN')} xu.`,
  replaced: 'Bạn đang ở chùa trên một thẻ hoặc thiết bị khác.',
  notIn: 'Bạn chưa ở trong chùa.',
} as const;

/* ---------- the plan (§7 "Sân chùa", "Chánh điện") ---------- */

export type TempleArea = 'court' | 'hall';

const inset = (b: RoomBox, m: number): RoomBox => ({
  x0: b.x0 + m,
  x1: b.x1 - m,
  z0: b.z0 + m,
  z1: b.z1 - m,
});
const around = (x: number, z: number, hx: number, hz = hx): RoomBox => ({
  x0: x - hx,
  x1: x + hx,
  z0: z - hz,
  z1: z + hz,
});

/** The courtyard: gate in the front wall (z = 7), the hall's facade along the back (z = −7). */
export const TEMPLE_COURT: RoomBox = { x0: -9, x1: 9, z0: -7, z1: 7 };
/** The main hall, drawn apart (x + 40): door in the front wall (z = 7), the Buddha at the back. */
export const HALL_X = 40;
export const TEMPLE_HALL: RoomBox = { x0: HALL_X - 9, x1: HALL_X + 9, z0: -7, z1: 7 };

const COURT_INNER = inset(TEMPLE_COURT, 0.2);
const HALL_INNER = inset(TEMPLE_HALL, 0.2);

/** Named places of both areas (the scene draws them where the plan says). */
export const TEMPLE_POINTS = {
  /** Just inside the gate, facing the hall (AC-4.1). */
  gate: { x: 0, z: 4.5, heading: Math.PI } as RoomSpot,
  /** In front of the hall's steps, in the court (AC-4.3, AC-4.4: facing the gate when coming out). */
  hallOut: { x: 0, z: -2.7, heading: Math.PI } as RoomSpot,
  /** Just inside the hall's door, facing the Buddha. */
  hallIn: { x: HALL_X, z: 6.0, heading: Math.PI } as RoomSpot,
  censer: { x: 0, z: 1.2 },
  buddha: { x: HALL_X, z: -5.6 },
  altar: { x: HALL_X, z: -4.0 },
  meritBox: { x: HALL_X, z: -3.05 },
} as const;

/** The hall's facade and steps seen from the court (blocker); the steps' front edge. */
export const COURT_HALL: RoomBox = { x0: -6.4, x1: 6.4, z0: -7, z1: -3.3 };
/**
 * V26-67 (§7 "Sân chùa" #4): bamboo groves on both sides of the court — two per side, each a clump of ≥ 8 culms within
 * radius `r` (the bell / drum towers and the pines are gone).
 */
export const COURT_BAMBOO: readonly (RoomPoint & { r: number })[] = [
  { x: -7.4, z: 4.0, r: 1.0 },
  { x: 7.4, z: 4.0, r: 1.0 },
  { x: -7.5, z: -1.2, r: 1.05 },
  { x: 7.5, z: -1.2, r: 1.05 },
];
export const COURT_LANTERNS: readonly RoomPoint[] = [
  { x: -2.7, z: 3.7 },
  { x: 2.7, z: 3.7 },
  { x: -2.7, z: -1.4 },
  { x: 2.7, z: -1.4 },
];
/** The altar platform with the Buddha on the lotus (back of the hall). */
export const HALL_ALTAR: RoomBox = { x0: HALL_X - 3.6, x1: HALL_X + 3.6, z0: -7, z1: -3.6 };
export const HALL_MERIT_BOX: RoomBox = around(
  TEMPLE_POINTS.meritBox.x,
  TEMPLE_POINTS.meritBox.z,
  0.6,
  0.3,
);
export const HALL_COLUMNS: readonly RoomPoint[] = [
  { x: HALL_X - 6.6, z: -3.2 },
  { x: HALL_X + 6.6, z: -3.2 },
  { x: HALL_X - 6.6, z: 3.6 },
  { x: HALL_X + 6.6, z: 3.6 },
];

export const TEMPLE_BLOCKERS: readonly RoomBox[] = [
  COURT_HALL,
  around(TEMPLE_POINTS.censer.x, TEMPLE_POINTS.censer.z, 0.75),
  ...COURT_BAMBOO.map((g) => around(g.x, g.z, g.r)),
  ...COURT_LANTERNS.map((l) => around(l.x, l.z, 0.24)),
  HALL_ALTAR,
  HALL_MERIT_BOX,
  ...HALL_COLUMNS.map((c) => around(c.x, c.z, 0.32)),
];

export const TEMPLE_PLAN = {
  box: { x0: TEMPLE_COURT.x0, x1: TEMPLE_HALL.x1, z0: -7, z1: 7 },
  inner: { x0: COURT_INNER.x0, x1: HALL_INNER.x1, z0: COURT_INNER.z0, z1: COURT_INNER.z1 },
  areas: [
    { box: TEMPLE_COURT, inner: COURT_INNER },
    { box: TEMPLE_HALL, inner: HALL_INNER },
  ],
  blockers: TEMPLE_BLOCKERS,
} as const;

export const CUSHION_R = 0.34;
/** 24 cushions, 4 rows × 6, facing the Buddha (AC-5.1); id = row × 6 + column, front row first. */
export const CUSHIONS: readonly (RoomSpot & { id: number })[] = Array.from(
  { length: TEMPLE_RULES.cushions },
  (_, id) => ({
    id,
    x: HALL_X + ((id % TEMPLE_RULES.cols) - (TEMPLE_RULES.cols - 1) / 2) * 1.5,
    z: -1.4 + Math.floor(id / TEMPLE_RULES.cols) * 1.6,
    heading: Math.PI,
  }),
);

/** The walkable point right behind a cushion, where the chibi steps onto it (AC-6.1). */
export function cushionApproach(id: number): RoomPoint {
  const c = CUSHIONS[id] ?? CUSHIONS[0];
  return { x: c?.x ?? HALL_X, z: (c?.z ?? 0) + 0.66 };
}

/** The walkable floor of both areas; cushions are obstacles (AC-5.2 table "Chánh điện" — except while sitting). */
export function templeGrid(extra: readonly RoomDisc[] = []): RoomGrid {
  return buildGrid(TEMPLE_PLAN, [
    ...CUSHIONS.map((c) => ({ x: c.x, z: c.z, r: CUSHION_R })),
    ...extra,
  ]);
}

export function templeAreaAt(p: RoomPoint): TempleArea {
  return p.x > (TEMPLE_COURT.x1 + TEMPLE_HALL.x0) / 2 ? 'hall' : 'court';
}

/** The cushion under a point, or null. */
export function cushionAt(p: RoomPoint, slack = 0.15): number | null {
  const c = CUSHIONS.find((k) => Math.hypot(k.x - p.x, k.z - p.z) <= CUSHION_R + slack);
  return c ? c.id : null;
}

/* ---------- prayers (REQ-7, REQ-8) ---------- */

/** Visible characters (a letter with its marks, a Hanzi, an emoji count 1 each) — the counter and the server agree. */
export const prayerLength = (text: string): number => visibleLength(text);
/** What the box keeps of a typed / pasted text (AC-8.1: never more than 500). */
export const clampPrayer = (text: string): string => clampVisible(text, TEMPLE_RULES.prayerMax);

export const templePrayerTextSchema = z
  .string()
  .max(8000)
  .transform((s) => s.trim())
  .refine((s) => s.length > 0, { message: 'Hãy viết lời cầu nguyện trước khi gửi.' })
  .refine((s) => prayerLength(s) <= TEMPLE_RULES.prayerMax, {
    message: `Tối đa ${TEMPLE_RULES.prayerMax} ký tự.`,
  });

export const templePrayerRequestSchema = z.object({
  requestId: z.uuid(),
  text: templePrayerTextSchema,
});
export type TemplePrayerRequest = z.infer<typeof templePrayerRequestSchema>;

const iso = z.iso.datetime({ offset: true });
const dayKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const templePrayerSchema = z.object({ id: z.string(), at: iso, text: z.string() });
export type TemplePrayer = z.infer<typeof templePrayerSchema>;

/** `POST /api/temple/prayers` → the prayer and the day's count after it. */
export const templePrayerResponseSchema = z.object({
  prayer: templePrayerSchema,
  today: z.number().int().min(0),
});

/** `GET /api/temple/prayers?before=` — "Lời cầu nguyện của tôi", 20 at a time, newest first. */
export const templeMyPrayersQuerySchema = z.object({ before: z.string().max(64).optional() });
export const templeMyPrayersSchema = z.object({
  items: z.array(templePrayerSchema),
  nextCursor: z.string().nullable(),
});
export type TempleMyPrayers = z.infer<typeof templeMyPrayersSchema>;

/** `GET /api/temple` — S32's data (AC-1.1, AC-7.1, AC-9.1). */
export const templeStateSchema = z.object({
  now: iso,
  day: dayKey,
  balance: z.number().int().min(0),
  offered: z.number().int().min(0),
  prayersToday: z.number().int().min(0),
});
export type TempleState = z.infer<typeof templeStateSchema>;

/* ---------- offerings (REQ-9, REQ-10) ---------- */

export const templeOfferingRequestSchema = z.object({
  requestId: z.uuid(),
  amount: z.number().int().min(TEMPLE_RULES.offerMin).max(TEMPLE_RULES.offerMax),
});
export type TempleOfferingRequest = z.infer<typeof templeOfferingRequestSchema>;

export const templeOfferingResponseSchema = z.object({
  amount: z.number().int(),
  balance: z.number().int().min(0),
  offered: z.number().int().min(0),
});
export type TempleOfferingResponse = z.infer<typeof templeOfferingResponseSchema>;

/** The whole-number amount of the "Số xu khác" field, or null when it is not one (AC-9.3). */
export function parseOfferAmount(raw: string): number | null {
  const s = raw.trim();
  if (!/^\d{1,9}$/.test(s)) return null;
  const n = Number(s);
  return n >= TEMPLE_RULES.offerMin && n <= TEMPLE_RULES.offerMax ? n : null;
}

export type OfferingResult =
  | { ok: true; replayed: boolean; state: WalletState }
  | { ok: false; reason: 'INSUFFICIENT_COINS'; balance: number };

/**
 * One offering (AC-9.5, AC-10.1, AC-10.2, AC-10.4, AC-10.6): debit, the private total and the request id in the same
 * state with one ledger row `offering` (`id` = the ledger `_id`); a known request id is a replay; never below 0; the
 * runner's daily xu (`days`) untouched.
 */
export function applyOffering(
  state: WalletState,
  input: { id: string; requestId: string; amount: number; at: number },
): OfferingResult {
  const seen = state.offerings ?? [];
  if (seen.includes(input.requestId)) return { ok: true, replayed: true, state };
  if (state.balance < input.amount)
    return { ok: false, reason: 'INSUFFICIENT_COINS', balance: state.balance };
  const balance = state.balance - input.amount;
  const tx: CoinTxRow = {
    id: input.id,
    at: input.at,
    kind: 'offering',
    amount: -input.amount,
    balanceAfter: balance,
    runId: null,
    itemId: null,
  };
  return {
    ok: true,
    replayed: false,
    state: {
      ...state,
      balance,
      offered: (state.offered ?? 0) + input.amount,
      offerings: [...seen, input.requestId].slice(-TEMPLE_RULES.offeringsKept),
      pending: [...state.pending, tx],
    },
  };
}

/* ---------- T29 (REQ-12, REQ-13) ---------- */

export const templeAdminQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  q: z
    .string()
    .max(200)
    .transform((s) => s.trim())
    .optional(),
  student: objectId.optional(),
  from: dayKey.optional(),
  to: dayKey.optional(),
});
export type TempleAdminQuery = z.infer<typeof templeAdminQuerySchema>;

export const templeAdminRowSchema = z.object({
  id: z.string(),
  at: iso,
  studentId: z.string(),
  studentName: z.string(),
  text: z.string(),
  read: z.boolean(),
});
export type TempleAdminRow = z.infer<typeof templeAdminRowSchema>;

export const templeAdminListSchema = z.object({
  items: z.array(templeAdminRowSchema),
  page: z.number().int(),
  limit: z.number().int(),
  /** Rows matching the search / filters. */
  total: z.number().int(),
  /** Every prayer of the workspace ("Tổng: {n} lời cầu nguyện"). */
  workspaceTotal: z.number().int(),
  unread: z.number().int(),
  /** HVs with at least one prayer, by name (the "Học viên" filter). */
  students: z.array(z.object({ id: z.string(), name: z.string() })),
});
export type TempleAdminList = z.infer<typeof templeAdminListSchema>;

export const templeReadBodySchema = z.object({ read: z.boolean() });
export const templeReadResponseSchema = z.object({
  id: z.string(),
  read: z.boolean(),
  unread: z.number().int(),
});
export type TempleReadResponse = z.infer<typeof templeReadResponseSchema>;

/* ---------- the live hall (REQ-11) ---------- */

export const templeStreamQuerySchema = z.object({ tab: z.string().min(1).max(64) });
export const templeCidBodySchema = z.object({ cid: z.string().min(1).max(64) });
const point = z.object({ x: z.number().finite(), z: z.number().finite() });
export const templeMoveBodySchema = z.object({
  cid: z.string().min(1).max(64),
  area: z.enum(['court', 'hall']),
  from: point,
  to: point,
});
export const templeSitBodySchema = z.object({
  cid: z.string().min(1).max(64),
  seat: z
    .number()
    .int()
    .min(0)
    .max(TEMPLE_RULES.cushions - 1),
});
export const templeBowBodySchema = z.object({
  cid: z.string().min(1).max(64),
  times: z.union([z.literal(1), z.literal(3)]),
});

export interface TemplePlayer {
  id: string;
  name: string;
  figure: string | null;
  area: TempleArea;
  /** Where the walk started and where it goes (devices walk it on their grid). */
  from: RoomPoint;
  to: RoomPoint;
  /** Milliseconds since the walk started (server time). */
  elapsed: number;
  seat: number | null;
}

export type TempleEvent =
  | { type: 'hello'; cid: string; me: string; players: TemplePlayer[]; seats: (string | null)[] }
  | { type: 'join'; player: TemplePlayer }
  | { type: 'move'; id: string; area: TempleArea; from: RoomPoint; to: RoomPoint }
  | { type: 'sit'; id: string; seat: number }
  | { type: 'stand'; id: string }
  | { type: 'bow'; id: string; times: 1 | 3 }
  | { type: 'leave'; id: string }
  | { type: 'replaced' }
  | { type: 'tick' };
