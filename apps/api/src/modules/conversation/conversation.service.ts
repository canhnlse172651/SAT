import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  type ConvProgress,
  convCompleteRequestSchema,
  convEventSchema,
  convSituation,
  isConvSubject,
  vnDayKey,
} from '@sat/shared';
import { type Model, Types } from 'mongoose';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CLOCK, type Clock } from '../../common/ports/index.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { parse } from '../../common/validation/parse.js';
import { MissionsService } from '../missions/missions.service.js';
import { CONVERSATION_PROGRESS_MODEL, type ConversationProgressDoc } from './conversation.model.js';

/**
 * 022 progress of one HV (REQ-10, REQ-12): only the caller's own rows in the caller's workspace; a situation id outside
 * the fixed catalogue is the uniform 404 (AC-12.2). No xu, no score (AC-12.5).
 */
@Injectable()
export class ConversationService {
  private readonly log = new Logger('conversation');

  constructor(
    @InjectModel(CONVERSATION_PROGRESS_MODEL)
    private readonly progress: Model<ConversationProgressDoc>,
    @Inject(CLOCK) private readonly clock: Clock,
    private readonly missions: MissionsService,
  ) {}

  /**
   * `GET /api/conversation/progress` — completed situations with their best run (AC-10.4) and whether the last
   * completion fell on today's Vietnam day (S29 / the map label count today only, owner 2026-11-27).
   */
  async list(p: AuthPrincipal): Promise<ConvProgress> {
    const rows = await scoped(this.progress, p.workspaceId)
      .find({ userId: new Types.ObjectId(p.userId) })
      .select({ situationId: 1, best: 1, lastAt: 1 })
      .lean<Pick<ConversationProgressDoc, 'situationId' | 'best' | 'lastAt'>[]>();
    const today = vnDayKey(this.clock.now());
    return {
      situations: rows
        .filter((r) => convSituation(r.situationId))
        .map((r) => ({ id: r.situationId, best: r.best, today: vnDayKey(r.lastAt) === today })),
    };
  }

  /**
   * `POST /api/conversation/progress/:situationId` — a run reached its last line (AC-10.1): "Đã hoàn thành" forever,
   * best = the minimum of every completion. `$min` keeps resends and two devices finishing together right (NFR-3).
   */
  async complete(
    p: AuthPrincipal,
    situationId: string,
    body: unknown,
  ): Promise<{ id: string; best: number; today: true }> {
    if (!convSituation(situationId)) throw notFound();
    const { mistakes } = parse(convCompleteRequestSchema, body);
    const now = this.clock.now();
    const filter = {
      workspaceId: new Types.ObjectId(p.workspaceId),
      userId: new Types.ObjectId(p.userId),
      situationId,
    };
    const update = { $min: { best: mistakes }, $inc: { completions: 1 }, $set: { lastAt: now } };
    // an upsert names the workspace in its filter (scoped() has no upsert)
    try {
      await this.progress.updateOne(filter, update, { upsert: true });
    } catch (err) {
      // two first completions racing: the loser updates the row the winner created
      if ((err as { code?: number }).code !== 11000) throw err;
      await this.progress.updateOne(filter, update);
    }
    const row = await scoped(this.progress, p.workspaceId)
      .findOne({ userId: filter.userId, situationId })
      .lean<ConversationProgressDoc>();
    this.log.log({ action: 'conversation.complete', situationId, mistakes, result: 'ok' });
    // 023 AC-3.1: a completed situation (replays too; Nhà hàng's are its S31 stages) counts for the mission that asks
    // for it — one mission = one situation (owner 2026-11-27)
    await this.missions.record(p.workspaceId, p.userId, { kind: 'situation', id: situationId });
    return { id: situationId, best: row?.best ?? mistakes, today: true };
  }

  /** `POST /api/conversation/events` — client events of NFR-10, logged with ids only (never the dialogue). */
  event(body: unknown): void {
    const e = parse(convEventSchema, body);
    if (!isConvSubject(e.situationId)) throw notFound();
    this.log.log({
      action: `conversation.${e.type}`,
      situationId: e.situationId,
      turn: e.turn,
      attempts: e.attempts,
      platform: e.platform,
      stage: e.stage,
      mode: e.mode,
      view: e.view,
      mistakes: e.mistakes,
      durationMs: e.durationMs,
      source: e.source,
      result: 'ok',
    });
  }
}
