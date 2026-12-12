/**
 * Module 020: the city's request schemas (validated on the server — NFR-5). Split from `city.ts` (V26-99 round 2) so the
 * town's plan and walk grid load without zod — the S26 worker, the missions and the temple import only those.
 */
import { z } from 'zod';
import { CITY_MESSAGE_MAX, WALK_EDGE, visibleLength } from './city.js';
import { PROFILE_MESSAGES } from './profile.js';

/** A message as received: trimmed, 1 – 200 visible characters (AC-5.1, AC-5.2). */
export const cityTextSchema = z
  .string()
  .max(CITY_MESSAGE_MAX * 16)
  .transform((s) => s.trim())
  .refine(
    (s) => s.length > 0 && visibleLength(s) <= CITY_MESSAGE_MAX,
    'Tin nhắn phải có từ 1 đến 200 ký tự.',
  );

/* ---------- requests (validated on the server — NFR-5) ---------- */

/** Any point of the walk grid — the outskirts (V26-57) reach beyond ±60. */
const coord = z.number().finite().min(-WALK_EDGE).max(WALK_EDGE);
const cid = z.string().min(1).max(64);
/** Another player: a real HV (object id) or a dev bot (`bot-<n>`, dev / test only). */
export const cityPlayerId = z.string().regex(/^([a-f0-9]{24}|bot-\d{1,4})$/i, 'Invalid id');

export const cityStreamQuerySchema = z.strictObject({
  /** One id per page load: the same tab reconnecting resumes, another tab takes over (AC-1.7). */
  tab: z.string().min(1).max(64),
  /** Where the HV's chibi stands (a door point on return, the plaza, or the spot on reconnect). */
  x: z.coerce.number().finite().min(-WALK_EDGE).max(WALK_EDGE).optional(),
  z: z.coerce.number().finite().min(-WALK_EDGE).max(WALK_EDGE).optional(),
  /** "Dùng ở đây": take the city back from another tab or device. */
  takeover: z.enum(['1']).optional(),
});
export type CityStreamQuery = z.infer<typeof cityStreamQuerySchema>;

export const cityCidBodySchema = z.strictObject({ cid });
export const cityMoveBodySchema = z.union([
  z.strictObject({ cid, to: z.strictObject({ x: coord, z: coord }) }),
  z.strictObject({ cid, stop: z.literal(true) }),
]);
export const cityTextBodySchema = z.strictObject({
  cid,
  text: z.string().max(CITY_MESSAGE_MAX * 16),
});
export const cityInviteBodySchema = z.strictObject({ cid, to: cityPlayerId });
export const cityBlockBodySchema = z.strictObject({
  userId: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid id'),
});

/* ---------- V26-106 (REQ-16): the "Hồ sơ" card of another HV met in the city ---------- */

/**
 * GET /api/city/players/:userId/profile — what the card shows and nothing more (AC-16.3, AC-16.4): Họ tên, the access-checked
 * addresses of the avatar and cover (null = 011's default photo) and 011's class line (`classLine`, AC-15.3) of the classes
 * the player is learning now. Strict: an e-mail, a phone, scores, progress, xu or missions never pass.
 */
export const cityPlayerProfileSchema = z.strictObject({
  id: z.string(),
  name: z.string(),
  avatarUrl: z.string().nullable(),
  coverUrl: z.string().nullable(),
  classLine: z.string(),
});
export type CityPlayerProfile = z.infer<typeof cityPlayerProfileSchema>;

/** The card's class line: "Đang học: {line}", or 011's "Chưa có lớp đang học" as it is. */
export const cityProfileClasses = (line: string): string =>
  line === PROFILE_MESSAGES.noActiveClass ? line : `Đang học: ${line}`;

export const CITY_PROFILE_TEXT = {
  /** The card's label (the dialog itself is named by the player's Họ tên). */
  title: 'Hồ sơ',
  /** The button of "Người chơi online" and of the player card that opens it (keyboard way, AC-16.7). */
  open: 'Hồ sơ',
  avatar: (name: string): string => `Ảnh đại diện của ${name}`,
  cover: (name: string): string => `Ảnh bìa của ${name}`,
  loading: 'Đang tải hồ sơ…',
  failed: 'Không tải được hồ sơ.',
} as const;
