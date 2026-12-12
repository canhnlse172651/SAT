import { randomInt } from 'node:crypto';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  MISSION_BONUS_XU,
  MISSION_ERROR_CODES,
  MISSION_NEEDS,
  MISSION_TEXT,
  MISSION_TIERS,
  type MissionClaimResponse,
  type MissionDayState,
  type MissionEvent,
  type MissionsToday,
  applyMissionEvent,
  eligibleFor,
  luckyDayLabel,
  missionClaimId,
  missionClaimRequestSchema,
  missionDef,
  missionDevPresetSchema,
  missionEventRequestSchema,
  missionSeenRequestSchema,
  pickMissions,
  storeItem,
  vnDayKey,
} from '@sat/shared';
import { type Model, Types } from 'mongoose';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { casUpdate } from '../../common/persistence/cas.js';
import { CLOCK, type Clock } from '../../common/ports/index.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { parse } from '../../common/validation/parse.js';
import { AppError } from '../../errors.js';
import { WalletService } from '../game/wallet.service.js';
import type { SelfStudyVocabulary } from '../game/vocabulary.port.js';
import { DAILY_MISSION_MODEL, type DailyMissionDoc } from './missions.model.js';

/** 023's own binding of 016's published vocabulary (same adapters as 017 — the module imports no feature module). */
export const MISSION_VOCABULARY = Symbol('MISSION_VOCABULARY');

const CAS_ATTEMPTS = 8;
const oid = (id: string): Types.ObjectId => {
  if (!Types.ObjectId.isValid(id)) throw notFound();
  return new Types.ObjectId(id);
};

const stateOf = (doc: DailyMissionDoc): MissionDayState => ({
  picks: doc.picks.map((p) => ({
    id: p.id,
    progress: p.progress,
    completedAt: p.completedAt ? p.completedAt.getTime() : null,
  })),
  tried: [...doc.tried],
});

const isDone = (p: { id: string; progress: number }) =>
  p.progress >= (missionDef(p.id)?.target ?? Number.POSITIVE_INFINITY);

/** NFR-10: what one story stage did for the day's "Hoàn thành chủ đề …" mission. */
interface StageOutcome {
  mission: string | null;
  counted: boolean;
  progress?: number;
  target?: number;
  reason?: 'noMission' | 'otherTopic' | 'alreadyCountedToday' | 'missionDone';
  missionTopic?: string;
}
function stageOutcome(
  before: MissionDayState,
  after: MissionDayState,
  e: { n: number; topic?: string | undefined },
): StageOutcome {
  const topic = e.topic ?? 'nha-hang';
  const topicOf = (id: string): string | undefined => {
    const d = missionDef(id);
    return d?.storyTopic ?? (d?.id === 'restaurant' ? 'nha-hang' : undefined);
  };
  const pick = before.picks.find((p) => topicOf(p.id) === topic);
  if (!pick) {
    const other = before.picks.find((p) => topicOf(p.id) !== undefined);
    return other
      ? { mission: other.id, counted: false, reason: 'otherTopic', missionTopic: topicOf(other.id) }
      : { mission: null, counted: false, reason: 'noMission' };
  }
  const target = missionDef(pick.id)?.target ?? 0;
  const now = after.picks.find((p) => p.id === pick.id)?.progress ?? pick.progress;
  if (now > pick.progress) return { mission: pick.id, counted: true, progress: now, target };
  return {
    mission: pick.id,
    counted: false,
    progress: pick.progress,
    target,
    reason: pick.progress >= target ? 'missionDone' : 'alreadyCountedToday',
  };
}

/**
 * 023 Nhiệm vụ hằng ngày (REQ-2, REQ-3, REQ-8 – REQ-10): the day's 3 missions per HV, picked on first need; progress from
 * the activities 017 / 018 / 022 record (`record`, called by their services) and from device reports (places, Store
 * items); claims credit the 017 wallet once. Every query is `scoped()` to the session's workspace + HV.
 */
@Injectable()
export class MissionsService {
  private readonly log = new Logger('missions');

  constructor(
    @InjectModel(DAILY_MISSION_MODEL) private readonly days: Model<DailyMissionDoc>,
    private readonly wallet: WalletService,
    @Inject(MISSION_VOCABULARY) private readonly vocabulary: SelfStudyVocabulary,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  private scope(workspaceId: string) {
    return scoped(this.days, workspaceId);
  }

  /** The HV's missions of `day`, picked now when they do not exist yet (AC-2.2 – AC-2.4). */
  private async ensure(workspaceId: string, userId: string, day: string): Promise<DailyMissionDoc> {
    const filter = { userId: oid(userId), day };
    const found = await this.scope(workspaceId).findOne(filter);
    if (found) return found;
    const [counts, claims, previous] = await Promise.all([
      this.vocabulary.publishedCounts(workspaceId),
      this.wallet.missionClaims(workspaceId, userId),
      // V26-89: the HV's latest mission days — the topic round and the last activities / games (no endless repeats)
      this.scope(workspaceId)
        .find({ userId: oid(userId), day: { $lt: day } })
        .sort({ day: -1 })
        .limit(2)
        .lean<Pick<DailyMissionDoc, 'picks' | 'topicBag'>[]>(),
    ]);
    const eligible = eligibleFor({ balance: claims.balance, counts: [...counts.values()] });
    const { ids, topicBag } = pickMissions(eligible, (max) => randomInt(max), {
      topicBag: previous[0]?.topicBag ?? [],
      recent: previous.map((d) => d.picks.map((p) => p.id)),
    });
    try {
      const created = (await this.scope(workspaceId).create({
        ...filter,
        picks: ids.map((id) => ({ id, progress: 0, completedAt: null })),
        topicBag,
      })) as unknown as DailyMissionDoc;
      this.log.log({
        action: 'missions.pick',
        day,
        missions: ids,
        round: topicBag.length,
        skipped: [
          ...(eligible.runner ? [] : ['runner']),
          ...(eligible.quiz ? [] : ['quiz']),
          ...(eligible.balance >= MISSION_NEEDS.luckyBalance ? [] : ['lucky']),
        ],
        result: 'ok',
      });
      await this.logExpired(workspaceId, userId, day, claims.ids);
      return created;
    } catch (err) {
      if ((err as { code?: number }).code !== 11000) throw err;
      const raced = await this.scope(workspaceId).findOne(filter);
      if (!raced) throw err;
      return raced;
    }
  }

  /** NFR-10: rewards of the HV's previous mission day left unclaimed at 00:00. */
  private async logExpired(
    workspaceId: string,
    userId: string,
    day: string,
    claimed: Set<string>,
  ): Promise<void> {
    const prev = await this.scope(workspaceId)
      .findOne({ userId: oid(userId), day: { $lt: day } })
      .sort({ day: -1 });
    if (!prev) return;
    const done = prev.picks.filter(isDone);
    const slots = MISSION_TIERS.filter((_, i) => prev.picks[i] && isDone(prev.picks[i]));
    const unclaimed =
      slots.filter((s, i) => !claimed.has(missionClaimId(userId, prev.day, s, prev.picks[i]?.id)))
        .length +
      (done.length === 3 && !claimed.has(missionClaimId(userId, prev.day, 'bonus')) ? 1 : 0);
    if (unclaimed > 0)
      this.log.log({ action: 'missions.expired', day: prev.day, count: unclaimed, result: 'ok' });
  }

  private view(
    doc: DailyMissionDoc,
    userId: string,
    claims: Set<string>,
    now: Date,
  ): MissionsToday {
    const missions = MISSION_TIERS.map((slot, i) => {
      const p = doc.picks[i];
      const d = p ? missionDef(p.id) : undefined;
      if (!p || !d) throw new Error(`mission pick ${slot} missing`);
      const claimed = claims.has(missionClaimId(userId, doc.day, slot, p.id));
      return {
        slot,
        id: p.id,
        progress: Math.min(p.progress, d.target),
        target: d.target,
        xu: d.xu,
        state: claimed ? ('claimed' as const) : isDone(p) ? ('done' as const) : ('doing' as const),
        completedAt: p.completedAt ? p.completedAt.toISOString() : null,
      };
    });
    const done = doc.picks.filter(isDone).length;
    const bonusClaimed = claims.has(missionClaimId(userId, doc.day, 'bonus'));
    return {
      now: now.toISOString(),
      day: doc.day,
      missions,
      bonus: {
        done,
        state: bonusClaimed ? 'claimed' : done === 3 ? 'done' : 'locked',
      },
      boxSeen: doc.boxSeen,
      panelSeen: doc.panelSeen,
    };
  }

  private async todayOf(workspaceId: string, userId: string, now: Date): Promise<MissionsToday> {
    const doc = await this.ensure(workspaceId, userId, vnDayKey(now));
    const { ids } = await this.wallet.missionClaims(workspaceId, userId);
    return this.view(doc, userId, ids, now);
  }

  /** `GET /api/missions/today` (REQ-4 – REQ-6). */
  async today(p: AuthPrincipal): Promise<MissionsToday> {
    return this.todayOf(p.workspaceId, p.userId, this.clock.now());
  }

  /**
   * An activity recorded by 017 / 018 / 022 or reported by the device (AC-3.1 – AC-3.5): counted for the day the system
   * records it, only for a mission of that day, capped at its target. Never throws — the host activity must not fail.
   */
  async record(workspaceId: string, userId: string, event: MissionEvent): Promise<void> {
    try {
      const now = this.clock.now();
      const day = vnDayKey(now);
      await this.ensure(workspaceId, userId, day);
      const seen: { stage: StageOutcome | null } = { stage: null };
      const out = await casUpdate<DailyMissionDoc, string[]>(
        this.scope(workspaceId),
        { userId: oid(userId), day },
        (doc) => {
          const before = stateOf(doc);
          const next = applyMissionEvent(before, event, now.getTime());
          if (event.kind === 'stage') seen.stage = stageOutcome(before, next.state, event);
          if (!next.changed) return { changes: null, result: [] };
          return {
            changes: {
              picks: next.state.picks.map((p) => ({
                ...p,
                completedAt: p.completedAt === null ? null : new Date(p.completedAt),
              })),
              tried: next.state.tried,
            },
            result: next.completed,
          };
        },
        { attempts: CAS_ATTEMPTS },
      );
      const stage = seen.stage;
      if (out.changed || stage)
        this.log.log({
          action: 'missions.progress',
          day,
          event: event.kind,
          ...(event.kind === 'stage' ? { topic: event.topic ?? 'nha-hang', stage: event.n } : {}),
          ...(stage ?? {}),
          completed: out.changed ? out.result : [],
          result: 'ok',
        });
    } catch (err) {
      this.log.error({ action: 'missions.progress', event: event.kind, result: 'error', err });
    }
  }

  /**
   * NFR-10: a stage of a run begun on an earlier VN day was refused by 022 (AC-14.7), so it counts for no mission today.
   */
  stageNotCounted(topic: string, n: number): void {
    this.log.log({
      action: 'missions.progress',
      day: vnDayKey(this.clock.now()),
      event: 'stage',
      topic,
      stage: n,
      counted: false,
      reason: 'previousDayRun',
      completed: [],
      result: 'ok',
    });
  }

  /** `POST /api/missions/events` — the device's place arrivals and Store selections (§7 #1 – #3, NFR-6). */
  async event(p: AuthPrincipal, body: unknown): Promise<void> {
    const e = parse(missionEventRequestSchema, body);
    if (e.kind === 'tryOn' && !storeItem(e.itemId))
      throw new AppError(400, 'VALIDATION_ERROR', 'Món này không có trong Cửa hàng.');
    await this.record(p.workspaceId, p.userId, e);
  }

  /** `POST /api/missions/claims` (REQ-8 – REQ-10). The day is checked at receipt (`clock.now()` read once). */
  async claim(p: AuthPrincipal, body: unknown): Promise<MissionClaimResponse> {
    const { day, slot } = parse(missionClaimRequestSchema, body);
    const now = this.clock.now();
    const today = vnDayKey(now);
    const refuse = (reason: string) =>
      this.log.warn({ action: 'missions.claim', day, slot, result: 'refused', reason });
    if (day < today) {
      refuse('dayOver');
      throw new AppError(
        409,
        MISSION_ERROR_CODES.dayOver,
        MISSION_TEXT.dayOver(luckyDayLabel(day)),
        {
          day,
          today: await this.todayOf(p.workspaceId, p.userId, now),
        },
      );
    }
    if (day > today) throw notFound();
    const doc = await this.ensure(p.workspaceId, p.userId, day);
    const done = doc.picks.filter(isDone).length;
    const index = slot === 'bonus' ? -1 : MISSION_TIERS.indexOf(slot);
    const pick = index >= 0 ? doc.picks[index] : undefined;
    const earned = slot === 'bonus' ? done === 3 : !!pick && isDone(pick);
    if (!earned) {
      refuse('notDone');
      throw new AppError(409, MISSION_ERROR_CODES.notDone, 'Nhiệm vụ này chưa hoàn thành.');
    }
    const amount = slot === 'bonus' ? MISSION_BONUS_XU : (missionDef(pick!.id)?.xu ?? 0);
    const out = await this.wallet.missionClaim(p.workspaceId, p.userId, {
      claimId: missionClaimId(p.userId, day, slot, slot === 'bonus' ? undefined : pick!.id),
      day,
      kind: slot === 'bonus' ? 'missionBonus' : 'mission',
      amount,
      missionId: slot === 'bonus' ? null : pick!.id,
      at: now,
    });
    this.log.log({
      action: 'missions.claim',
      day,
      slot,
      amount: out.replayed ? 0 : amount,
      result: out.replayed ? 'already' : 'claimed',
    });
    return {
      result: out.replayed ? 'already' : 'claimed',
      amount,
      balance: out.balance,
      today: await this.todayOf(p.workspaceId, p.userId, now),
    };
  }

  /** `POST /api/missions/seen` — the daily box closed / the panel opened, for the account and that day (AC-5.1, AC-5.4). */
  async seen(p: AuthPrincipal, body: unknown): Promise<void> {
    const { what, day } = parse(missionSeenRequestSchema, body);
    if (day !== vnDayKey(this.clock.now())) return;
    await this.ensure(p.workspaceId, p.userId, day);
    await this.scope(p.workspaceId).updateOne(
      { userId: oid(p.userId), day },
      {
        $set: what === 'box' ? { boxSeen: true } : { panelSeen: true, boxSeen: true },
        $inc: { version: 1 },
      },
    );
  }

  /** Dev / test only (`POST /api/dev/missions`): preset today's picks / progress / flags of the caller. */
  async devPreset(p: AuthPrincipal, body: unknown): Promise<MissionsToday> {
    const input = parse(missionDevPresetSchema, body);
    const now = this.clock.now();
    const day = vnDayKey(now);
    const doc = await this.ensure(p.workspaceId, p.userId, day);
    const ids = input.ids ?? doc.picks.map((x) => x.id);
    ids.forEach((id, i) => {
      if (missionDef(id)?.tier !== MISSION_TIERS[i])
        throw new AppError(
          400,
          'VALIDATION_ERROR',
          `ids[${i}] must be a ${MISSION_TIERS[i]} mission`,
        );
    });
    const picks = ids.map((id, i) => {
      const target = missionDef(id)!.target;
      const progress = Math.min(
        target,
        input.progress?.[i] ?? (input.ids ? 0 : (doc.picks[i]?.progress ?? 0)),
      );
      return { id, progress, completedAt: progress >= target ? now : null };
    });
    await this.scope(p.workspaceId).updateOne(
      { _id: doc._id },
      {
        $set: {
          picks,
          ...(input.ids ? { tried: [] } : {}),
          ...(input.boxSeen !== undefined ? { boxSeen: input.boxSeen } : {}),
          ...(input.panelSeen !== undefined ? { panelSeen: input.panelSeen } : {}),
        },
        $inc: { version: 1 },
      },
    );
    return this.todayOf(p.workspaceId, p.userId, now);
  }
}
