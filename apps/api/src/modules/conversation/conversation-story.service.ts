import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  CONFLICT,
  STORY_ID,
  STORY_STAGE_COUNT,
  type ConvStoryProgress,
  convStoryRestartRequestSchema,
  convStoryStageRequestSchema,
  vnDayKey,
} from '@sat/shared';
import { type Model, Types } from 'mongoose';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CLOCK, type Clock } from '../../common/ports/index.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { parse } from '../../common/validation/parse.js';
import { AppError } from '../../errors.js';
import { MissionsService } from '../missions/missions.service.js';
import { CONVERSATION_STORY_MODEL, type ConversationStoryDoc } from './conversation-story.model.js';

const ATTEMPTS = 5;
type Run = NonNullable<ConversationStoryDoc['run']>;

/** The open run if it was started today (Vietnam day); a run of an earlier day is not resumed (owner 2026-11-27). */
function openRun(d: ConversationStoryDoc | null, today: string): Run | null {
  if (!d?.run) return null;
  return (d.run.day ?? vnDayKey(d.updatedAt)) === today ? d.run : null;
}

function toDto(d: ConversationStoryDoc | null, today: string): ConvStoryProgress {
  if (!d) return { completed: false, today: 0, best: null, run: null };
  const run = openRun(d, today);
  return {
    completed: d.completed,
    today: d.todayDay === today ? (d.todayStages ?? []).length : 0,
    best: d.best ?? null,
    run: run
      ? { id: run.id, stages: run.stages.map((s) => ({ n: s.n, mistakes: s.mistakes })) }
      : null,
  };
}

/** The different stages learnt today, with stage `n` added. */
function learntToday(d: ConversationStoryDoc | null, today: string, n: number) {
  const before = d?.todayDay === today ? (d.todayStages ?? []) : [];
  return { todayDay: today, todayStages: before.includes(n) ? before : [...before, n] };
}

/**
 * 022 V26-55 — the restaurant story progress of one HV (REQ-19, REQ-12): saved per finished stage, each stage counted
 * once per run, the run closed and "Lần tốt nhất" set when stage 5 is saved. A run lives one Vietnam day and the stages
 * learnt today are counted for the building's label and the mission "Hoàn thành chủ đề Nhà hàng" (owner 2026-11-27).
 * Only the caller's own document in the caller's workspace; no xu, no score (AC-12.5).
 */
@Injectable()
export class ConversationStoryService {
  private readonly log = new Logger('conversation');

  constructor(
    @InjectModel(CONVERSATION_STORY_MODEL) private readonly story: Model<ConversationStoryDoc>,
    @Inject(CLOCK) private readonly clock: Clock,
    private readonly missions: MissionsService,
  ) {}

  private find(p: AuthPrincipal) {
    return scoped(this.story, p.workspaceId)
      .findOne({ userId: new Types.ObjectId(p.userId), storyId: STORY_ID })
      .lean<ConversationStoryDoc>();
  }

  private today(): string {
    return vnDayKey(this.clock.now());
  }

  /** The device's run is not the open one (another device restarted or moved on): it reloads and resumes (AC-19.4). */
  private otherRun(progress: ConvStoryProgress) {
    return new AppError(409, CONFLICT, 'Tiến độ câu chuyện đã thay đổi trên thiết bị khác.', {
      progress,
    });
  }

  /** `GET /api/conversation/story` (AC-19.4). */
  async get(p: AuthPrincipal): Promise<ConvStoryProgress> {
    return toDto(await this.find(p), this.today());
  }

  /**
   * `POST /api/conversation/story/stages` — stage `stage` of run `runId` reached its last line (AC-19.2): the next stage
   * of today's open run is appended, a stage already recorded is answered as is (resend, two devices — NFR-14), stage 5
   * completes the story (AC-19.5). A different open run → 409 with the current progress.
   */
  async stage(p: AuthPrincipal, body: unknown): Promise<ConvStoryProgress> {
    const { runId, stage, mistakes } = parse(convStoryStageRequestSchema, body);
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
      const today = this.today();
      const doc = await this.find(p);
      const run = openRun(doc, today);
      let next: Partial<ConversationStoryDoc>;
      let completes = false;
      if (!run) {
        if (doc?.lastRunId === runId && stage === STORY_STAGE_COUNT) return toDto(doc, today);
        if (stage !== 1) throw this.otherRun(toDto(doc, today));
        next = { run: { id: runId, day: today, stages: [{ n: 1, mistakes }] } };
      } else if (run.id !== runId) {
        throw this.otherRun(toDto(doc, today));
      } else {
        const done = run.stages.length;
        if (stage <= done) return toDto(doc, today);
        if (stage !== done + 1) throw this.otherRun(toDto(doc, today));
        const stages = [...run.stages, { n: stage, mistakes }];
        if (stage === STORY_STAGE_COUNT) {
          const total = stages.reduce((n, s) => n + s.mistakes, 0);
          completes = true;
          next = {
            completed: true,
            best: Math.min(doc?.best ?? total, total),
            completions: (doc?.completions ?? 0) + 1,
            run: null,
            lastRunId: runId,
          };
        } else next = { run: { id: runId, day: run.day ?? today, stages } };
      }
      next = { ...next, ...learntToday(doc, today, stage) };

      if (!doc) {
        try {
          const created = await scoped(this.story, p.workspaceId).create({
            userId: new Types.ObjectId(p.userId),
            storyId: STORY_ID,
            ...next,
          });
          await this.recorded(p, stage, mistakes, false);
          return toDto(created.toObject() as ConversationStoryDoc, today);
        } catch (err) {
          if ((err as { code?: number }).code === 11000) continue; // the other device created it first
          throw err;
        }
      }
      const res = await scoped(this.story, p.workspaceId).updateOne(
        { _id: doc._id, version: doc.version },
        { $set: next, $inc: { version: 1 } },
      );
      if (res.matchedCount === 1) {
        await this.recorded(p, stage, mistakes, completes);
        return toDto({ ...doc, ...next } as ConversationStoryDoc, today);
      }
    }
    throw this.otherRun(toDto(await this.find(p), this.today()));
  }

  /** `POST /api/conversation/story/restart` — "Bắt đầu lại" drops the open run `runId`; completion and best stay (AC-18.5). */
  async restart(p: AuthPrincipal, body: unknown): Promise<ConvStoryProgress> {
    const { runId } = parse(convStoryRestartRequestSchema, body);
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
      const today = this.today();
      const doc = await this.find(p);
      const run = openRun(doc, today);
      if (!doc || !run || run.id !== runId) return toDto(doc, today);
      const res = await scoped(this.story, p.workspaceId).updateOne(
        { _id: doc._id, version: doc.version },
        { $set: { run: null }, $inc: { version: 1 } },
      );
      if (res.matchedCount === 1) {
        this.log.log({
          action: 'conversation.restart',
          situationId: STORY_ID,
          stage: run.stages.length,
          result: 'ok',
        });
        return toDto({ ...doc, run: null }, today);
      }
    }
    return toDto(await this.find(p), this.today());
  }

  /** A stage newly recorded (never a resend): logged, and counted for 023 "Hoàn thành chủ đề Nhà hàng" (AC-3.1). */
  private async recorded(p: AuthPrincipal, stage: number, mistakes: number, completed: boolean) {
    this.log.log({
      action: 'conversation.stageSaved',
      situationId: `${STORY_ID}-c${stage}`,
      stage,
      mistakes,
      result: 'ok',
    });
    if (completed)
      this.log.log({ action: 'conversation.storyCompleted', situationId: STORY_ID, result: 'ok' });
    await this.missions.record(p.workspaceId, p.userId, { kind: 'stage', n: stage });
  }
}
