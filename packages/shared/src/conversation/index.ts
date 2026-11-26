/**
 * Module 022 — Giao tiếp hằng ngày: catalogue, content model and check, the S31 story and room, API contracts. The
 * scripts (21 situations + the restaurant story) are not in the barrel:
 * `@sat/shared/conversation-scripts` (only the S30 chunk loads them).
 */
import { z } from 'zod';
import { convSituation, convTopic } from './catalogue.js';
import { STORY_ID, STORY_STAGES } from './story.js';

export * from './catalogue.js';
export * from './room.js';
export * from './rules.js';
export * from './story.js';
export * from './visit.js';

/** At most 2 mistakes per turn, at most 6 turns (AC-6.4, AC-11.2). */
export const CONV_MAX_MISTAKES = 12;

/** `POST /api/conversation/progress/:situationId` — a run reached its last line (AC-10.1). */
export const convCompleteRequestSchema = z.strictObject({
  mistakes: z.number().int().min(0).max(CONV_MAX_MISTAKES),
});

/** `GET /api/conversation/progress` — the caller's completed situations and their best run (AC-10.4). */
export const convProgressSchema = z.object({
  situations: z.array(z.object({ id: z.string(), best: z.number().int().min(0) })),
});
export type ConvProgress = z.infer<typeof convProgressSchema>;

export const convCompleteResponseSchema = z.object({
  id: z.string(),
  best: z.number().int().min(0),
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
    // V26-58 (NFR-10): a visit of S30 starts, a branch is picked, the HV says goodbye, the HV leaves the visit
    'visitStart',
    'branchPick',
    'visitEnd',
    'visitLeave',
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
  /**
   * `topicOpen` / `visitStart` (V26-58): a tap on "Sân bay" / "Ga tàu" / a street building (`map`), the equivalent list,
   * a 2D card, a link, "Học lại" (`again`) or an old situation link (`legacy`).
   */
  source: z
    .enum(['airport', 'station', 'map', 'list', 'card', 'link', 'again', 'legacy'])
    .optional(),
  /** `branchPick` (V26-58): at the choice turn or a follow-up turn, and whether the branch was completed before. */
  at: z.enum(['choice', 'more']).optional(),
  done: z.boolean().optional(),
  /** `visitEnd`: branches finished in the visit. */
  branches: z.number().int().min(0).max(3).optional(),
  /** `visitLeave`: where the HV was. */
  part: z.enum(['opening', 'choice', 'branch', 'more', 'closing', 'end']).optional(),
});

/** One client event (S30 and, since V26-55, the S31 story). */
export type ConvEvent = z.infer<typeof convEventSchema>;

/** A known event subject: a situation of topics 2 – 8, a topic (`topicOpen`), the restaurant story or one of its stages. */
export function isConvSubject(id: string): boolean {
  return (
    !!convSituation(id) ||
    !!convTopic(id) ||
    id === STORY_ID ||
    STORY_STAGES.some((s) => s.id === id)
  );
}
