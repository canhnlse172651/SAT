import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  CONFLICT,
  STORY_ID,
  STORY_STAGE_COUNT,
  type ConvStoryProgress,
  convStoryRestartRequestSchema,
  convStoryStageRequestSchema,
} from '@sat/shared';
import { type Model, Types } from 'mongoose';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { parse } from '../../common/validation/parse.js';
import { AppError } from '../../errors.js';
import { MissionsService } from '../missions/missions.service.js';
import { CONVERSATION_STORY_MODEL, type ConversationStoryDoc } from './conversation-story.model.js';

const EMPTY: ConvStoryProgress = { completed: false, best: null, run: null };
const ATTEMPTS = 5;

const toDto = (d: ConversationStoryDoc | null): ConvStoryProgress =>
  d
    ? {
        completed: d.completed,
        best: d.best ?? null,
        run: d.run
          ? { id: d.run.id, stages: d.run.stages.map((s) => ({ n: s.n, mistakes: s.mistakes })) }
          : null,
      }
    : EMPTY;

/** The device's run is not the open one (another device restarted or moved on): it reloads and resumes (AC-19.4). */
const otherRun = (progress: ConvStoryProgress) =>
  new AppError(409, CONFLICT, 'Tiến độ câu chuyện đã thay đổi trên thiết bị khác.', { progress });

/**
 * 022 V26-55 — the restaurant story progress of one HV (REQ-19, REQ-12): saved per finished stage, each stage counted
 * once per run, the run closed and "Lần tốt nhất" set when stage 5 is saved. Only the caller's own document in the
 * caller's workspace; no xu, no score (AC-12.5).
 */
@Injectable()
export class ConversationStoryService {
  private readonly log = new Logger('conversation');

  constructor(
    @InjectModel(CONVERSATION_STORY_MODEL) private readonly story: Model<ConversationStoryDoc>,
    private readonly missions: MissionsService,
  ) {}

  private find(p: AuthPrincipal) {
    return scoped(this.story, p.workspaceId)
      .findOne({ userId: new Types.ObjectId(p.userId), storyId: STORY_ID })
      .lean<ConversationStoryDoc>();
  }

  /** `GET /api/conversation/story` (AC-19.4). */
  async get(p: AuthPrincipal): Promise<ConvStoryProgress> {
    return toDto(await this.find(p));
  }

  /**
   * `POST /api/conversation/story/stages` — stage `stage` of run `runId` reached its last line (AC-19.2): the next stage
   * of the open run is appended, a stage already recorded is answered as is (resend, two devices — NFR-14), stage 5
   * completes the story (AC-19.5). A different open run → 409 with the current progress.
   */
  async stage(p: AuthPrincipal, body: unknown): Promise<ConvStoryProgress> {
    const { runId, stage, mistakes } = parse(convStoryStageRequestSchema, body);
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
      const doc = await this.find(p);
      if (!doc) {
        if (stage !== 1) throw otherRun(EMPTY);
        try {
          const created = await scoped(this.story, p.workspaceId).create({
            userId: new Types.ObjectId(p.userId),
            storyId: STORY_ID,
            run: { id: runId, stages: [{ n: 1, mistakes }] },
          });
          this.logStage(stage, mistakes, false);
          await this.missions.record(p.workspaceId, p.userId, { kind: 'situation', id: `${STORY_ID}-c1` }); // 023 AC-3.1
          return toDto(created.toObject() as ConversationStoryDoc);
        } catch (err) {
          if ((err as { code?: number }).code === 11000) continue; // the other device created it first
          throw err;
        }
      }
      let next: Partial<ConversationStoryDoc>;
      let completes = false;
      if (!doc.run) {
        if (doc.lastRunId === runId && stage === STORY_STAGE_COUNT) return toDto(doc);
        if (stage !== 1) throw otherRun(toDto(doc));
        next = { run: { id: runId, stages: [{ n: 1, mistakes }] } };
      } else if (doc.run.id !== runId) {
        throw otherRun(toDto(doc));
      } else {
        const done = doc.run.stages.length;
        if (stage <= done) return toDto(doc);
        if (stage !== done + 1) throw otherRun(toDto(doc));
        const stages = [...doc.run.stages, { n: stage, mistakes }];
        if (stage === STORY_STAGE_COUNT) {
          const total = stages.reduce((n, s) => n + s.mistakes, 0);
          completes = true;
          next = {
            completed: true,
            best: Math.min(doc.best ?? total, total),
            completions: doc.completions + 1,
            run: null,
            lastRunId: runId,
          };
        } else next = { run: { id: runId, stages } };
      }
      const res = await scoped(this.story, p.workspaceId).updateOne(
        { _id: doc._id, version: doc.version },
        { $set: next, $inc: { version: 1 } },
      );
      if (res.matchedCount === 1) {
        this.logStage(stage, mistakes, completes);
        // 023 AC-3.1: a segment newly recorded (never a resend) counts for the Nhà hàng missions
        await this.missions.record(p.workspaceId, p.userId, {
          kind: 'situation',
          id: `${STORY_ID}-c${stage}`,
        });
        return toDto({ ...doc, ...next } as ConversationStoryDoc);
      }
    }
    throw otherRun(toDto(await this.find(p)));
  }

  /** `POST /api/conversation/story/restart` — "Bắt đầu lại" drops the open run `runId`; completion and best stay (AC-18.5). */
  async restart(p: AuthPrincipal, body: unknown): Promise<ConvStoryProgress> {
    const { runId } = parse(convStoryRestartRequestSchema, body);
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
      const doc = await this.find(p);
      if (!doc?.run || doc.run.id !== runId) return toDto(doc);
      const res = await scoped(this.story, p.workspaceId).updateOne(
        { _id: doc._id, version: doc.version },
        { $set: { run: null }, $inc: { version: 1 } },
      );
      if (res.matchedCount === 1) {
        this.log.log({
          action: 'conversation.restart',
          situationId: STORY_ID,
          stage: doc.run.stages.length,
          result: 'ok',
        });
        return toDto({ ...doc, run: null });
      }
    }
    return toDto(await this.find(p));
  }

  private logStage(stage: number, mistakes: number, completed: boolean): void {
    this.log.log({
      action: 'conversation.stageSaved',
      situationId: `${STORY_ID}-c${stage}`,
      stage,
      mistakes,
      result: 'ok',
    });
    if (completed)
      this.log.log({ action: 'conversation.storyCompleted', situationId: STORY_ID, result: 'ok' });
  }
}
