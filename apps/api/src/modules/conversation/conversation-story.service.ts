import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  CONFLICT,
  STORY_DEFS,
  STORY_ID,
  VALIDATION_ERROR,
  type ConvStoryProgress,
  type StoryDef,
  convStoryRestartRequestSchema,
  convStoryStageRequestSchema,
  vnDayKey,
} from '@sat/shared';
import { type Model, Types } from 'mongoose';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CLOCK, type Clock } from '../../common/ports/index.js';
import { notFound } from '../../common/tenancy/not-found.js';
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
 * 022 — the story progress of one HV per topic (REQ-19, REQ-12; V26-55 restaurant, V26-61 every story topic): saved per
 * finished stage, each stage counted once per run, the run closed and "Lần tốt nhất" set when the last stage is saved. A
 * run lives one Vietnam day and the stages learnt today are counted for the building's label and the mission "Hoàn thành
 * chủ đề …" (owner 2026-11-27). Only the caller's own document in the caller's workspace; no xu, no score (AC-12.5).
 */
@Injectable()
export class ConversationStoryService {
  private readonly log = new Logger('conversation');

  constructor(
    @InjectModel(CONVERSATION_STORY_MODEL) private readonly story: Model<ConversationStoryDoc>,
    @Inject(CLOCK) private readonly clock: Clock,
    private readonly missions: MissionsService,
  ) {}

  /** The story of `topic` (absent = the restaurant); an unknown or not-yet-3D topic is the uniform 404. */
  private def(topic: string | undefined): StoryDef {
    const d = STORY_DEFS[(topic ?? STORY_ID) as keyof typeof STORY_DEFS];
    if (!d) throw notFound();
    return d;
  }

  private find(p: AuthPrincipal, topic: string) {
    return scoped(this.story, p.workspaceId)
      .findOne({ userId: new Types.ObjectId(p.userId), storyId: topic })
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

  /** `GET /api/conversation/story?topic=` (AC-19.4). */
  async get(p: AuthPrincipal, topic?: string): Promise<ConvStoryProgress> {
    const d = this.def(topic);
    return toDto(await this.find(p, d.topic), this.today());
  }

  /** `GET /api/conversation/stories` — every story topic's progress, for the map labels (V26-61). */
  async list(p: AuthPrincipal): Promise<{ items: (ConvStoryProgress & { topic: string })[] }> {
    const today = this.today();
    const docs = await scoped(this.story, p.workspaceId)
      .find({ userId: new Types.ObjectId(p.userId) })
      .lean<ConversationStoryDoc[]>();
    const items = Object.values(STORY_DEFS).map((d) => ({
      topic: d.topic,
      ...toDto(docs.find((x) => x.storyId === d.topic) ?? null, today),
    }));
    return { items };
  }

  /**
   * `POST /api/conversation/story/stages` — stage `stage` of run `runId` reached its last line (AC-19.2): the next stage
   * of today's open run is appended, a stage already recorded is answered as is (resend, two devices — NFR-14), stage 5
   * completes the story (AC-19.5). A different open run → 409 with the current progress.
   */
  async stage(p: AuthPrincipal, body: unknown): Promise<ConvStoryProgress> {
    const { topic, runId, stage, mistakes } = parse(convStoryStageRequestSchema, body);
    const d = this.def(topic);
    const count = d.stages.length;
    if (stage > count)
      throw new AppError(400, VALIDATION_ERROR, `Câu chuyện này chỉ có ${count} chặng.`);
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
      const today = this.today();
      const doc = await this.find(p, d.topic);
      const run = openRun(doc, today);
      let next: Partial<ConversationStoryDoc>;
      let completes = false;
      if (!run) {
        if (doc?.lastRunId === runId && stage === count) return toDto(doc, today);
        if (stage !== 1) {
          // 023 NFR-10: a stage of an earlier day's run counts for no mission (AC-14.7)
          if (doc?.run?.id === runId) this.missions.stageNotCounted(d.topic, stage);
          throw this.otherRun(toDto(doc, today));
        }
        next = { run: { id: runId, day: today, stages: [{ n: 1, mistakes }] } };
      } else if (run.id !== runId) {
        throw this.otherRun(toDto(doc, today));
      } else {
        const done = run.stages.length;
        if (stage <= done) return toDto(doc, today);
        if (stage !== done + 1) throw this.otherRun(toDto(doc, today));
        const stages = [...run.stages, { n: stage, mistakes }];
        if (stage === count) {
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
            storyId: d.topic,
            ...next,
          });
          await this.recorded(p, d.topic, stage, mistakes, stage === count);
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
        await this.recorded(p, d.topic, stage, mistakes, completes);
        return toDto({ ...doc, ...next } as ConversationStoryDoc, today);
      }
    }
    throw this.otherRun(toDto(await this.find(p, d.topic), this.today()));
  }

  /** `POST /api/conversation/story/restart` — "Bắt đầu lại" drops the open run `runId`; completion and best stay (AC-18.5). */
  async restart(p: AuthPrincipal, body: unknown): Promise<ConvStoryProgress> {
    const { topic, runId } = parse(convStoryRestartRequestSchema, body);
    const d = this.def(topic);
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
      const today = this.today();
      const doc = await this.find(p, d.topic);
      const run = openRun(doc, today);
      if (!doc || !run || run.id !== runId) return toDto(doc, today);
      const res = await scoped(this.story, p.workspaceId).updateOne(
        { _id: doc._id, version: doc.version },
        { $set: { run: null }, $inc: { version: 1 } },
      );
      if (res.matchedCount === 1) {
        this.log.log({
          action: 'conversation.restart',
          situationId: d.topic,
          stage: run.stages.length,
          result: 'ok',
        });
        return toDto({ ...doc, run: null }, today);
      }
    }
    return toDto(await this.find(p, d.topic), this.today());
  }

  /** A stage newly recorded (never a resend): logged, and counted for 023 "Hoàn thành chủ đề …" (AC-3.1). */
  private async recorded(
    p: AuthPrincipal,
    topic: string,
    stage: number,
    mistakes: number,
    completed: boolean,
  ) {
    this.log.log({
      action: 'conversation.stageSaved',
      situationId: `${topic}-c${stage}`,
      stage,
      mistakes,
      result: 'ok',
    });
    if (completed)
      this.log.log({ action: 'conversation.storyCompleted', situationId: topic, result: 'ok' });
    await this.missions.record(p.workspaceId, p.userId, { kind: 'stage', n: stage, topic });
  }
}
