/**
 * Module 022 — Giao tiếp hằng ngày: catalogue, content model and check, the S31 story and room, API contracts. The
 * scripts (21 situations + the restaurant story) are not in the barrel:
 * `@sat/shared/conversation-scripts` (only the S30 chunk loads them).
 */
import { z } from 'zod';
import { convSituation, convTopic } from './catalogue.js';
import { STORY_DEFS } from './stories.js';
import { STORY_ID } from './story.js';

export * from './catalogue.js';
export * from './place.js';
export * from './room.js';
export * from './room-hotel.js';
export * from './rules.js';
export * from './story.js';
export * from './stories.js';
export * from './story-topics.js';

/** At most 2 mistakes per turn, at most 6 turns (AC-6.4, AC-11.2). */
export const CONV_MAX_MISTAKES = 12;

/** `POST /api/conversation/progress/:situationId` — a run reached its last line (AC-10.1). */
export const convCompleteRequestSchema = z.strictObject({
  mistakes: z.number().int().min(0).max(CONV_MAX_MISTAKES),
});

/**
 * `GET /api/conversation/progress` — the caller's completed situations: their best run (AC-10.4) and whether one was
 * completed today (Vietnam day — S29 and the map label show today's status, back to 0 at 00:00; owner 2026-11-27).
 */
export const convProgressSchema = z.object({
  situations: z.array(
    z.object({ id: z.string(), best: z.number().int().min(0), today: z.boolean() }),
  ),
});
export type ConvProgress = z.infer<typeof convProgressSchema>;

export const convCompleteResponseSchema = z.object({
  id: z.string(),
  best: z.number().int().min(0),
  today: z.literal(true),
});

/**
 * `POST /api/conversation/events` — client events logged for NFR-10 (no text of the dialogue). `situationId` is a
 * situation id, or for S31 the story id `nha-hang` / a stage id `nha-hang-c<n>` (V26-55).
 */
export const convEventSchema = z.strictObject({
  type: z.enum([
    'start',
    'leave',
    'noVoice',
    'speakError',
    'saveRetry',
    'storyOpen',
    'stageStart',
    'stageDone',
    'stageLeave',
    'restart',
    'storyDone',
    'fallback2d',
    'lowFps',
    // V26-57 (NFR-10): S29 opened — with how it was reached
    'topicOpen',
    // V26-64 (NFR-10): an old S29 / S30 link of a story topic forwarded to its S31 (`situationId` = the old subject)
    'redirect',
  ]),
  situationId: z.string().max(40),
  turn: z.number().int().min(0).max(12).optional(),
  attempts: z.number().int().min(0).max(1000).optional(),
  platform: z.string().max(60).optional(),
  stage: z.number().int().min(1).max(5).optional(),
  mode: z.enum(['new', 'resume']).optional(),
  view: z.enum(['3d', '2d']).optional(),
  mistakes: z.number().int().min(0).max(60).optional(),
  durationMs: z.number().int().min(0).max(86_400_000).optional(),
  /** `topicOpen` / `storyOpen`: a tap on "Sân bay" / "Ga tàu" / a street building (`map`), the equivalent list, a 2D card or a link. */
  source: z.enum(['airport', 'station', 'map', 'list', 'card', 'link']).optional(),
});

/** One client event (S30 and, since V26-55, the S31 story). */
export type ConvEvent = z.infer<typeof convEventSchema>;

/** A known event subject: a situation of topics 2 – 8, a topic (`topicOpen`), a 3D story or one of its stages. */
export function isConvSubject(id: string): boolean {
  return (
    !!convSituation(id) ||
    !!convTopic(id) ||
    id === STORY_ID ||
    // a stage of any 3D story (`nha-hang-c1`, `khach-san-c2` — V26-61)
    Object.values(STORY_DEFS).some((d) => d?.stages.some((s) => s.id === id))
  );
}
