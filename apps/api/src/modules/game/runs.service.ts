import { randomInt } from 'node:crypto';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  ERROR_CODES,
  GAME_ERROR_CODES,
  GAME_MESSAGES,
  GAME_RULES,
  type GameHome,
  HSK_BANDS,
  type RunOutcome,
  type RunStarted,
  checkRunPlausibility,
  runEarnings,
  runResultRequestSchema,
  startRunRequestSchema,
  vnDayKey,
} from '@sat/shared';
import { type Model, Types } from 'mongoose';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CLOCK, type Clock } from '../../common/ports/index.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { parse } from '../../common/validation/parse.js';
import { AppError } from '../../errors.js';
import { FiguresReader } from '../profile/figures.module.js';
import { SAMPLE_WORDS, buildDeck, toGameQuestion } from './deck.js';
import {
  type AcceptedResult,
  GAME_RUN_MODEL,
  type GameRunDoc,
  type RunCredit,
} from './runs.model.js';
import { SELF_STUDY_VOCABULARY, type SelfStudyVocabulary } from './vocabulary.port.js';
import { WalletService, levelOf } from './wallet.service.js';
import { MissionsService } from '../missions/missions.service.js';

/**
 * 017 runs (REQ-2 … REQ-7): S22's data, run start and run result. Every number comes from the session's own HV
 * (AC-13.1, AC-13.5); runs and wallets are read through `scoped()` + `userId`.
 */
@Injectable()
export class RunsService {
  private readonly log = new Logger('game');

  constructor(
    private readonly wallet: WalletService,
    private readonly figures: FiguresReader,
    @Inject(SELF_STUDY_VOCABULARY) private readonly vocabulary: SelfStudyVocabulary,
    @InjectModel(GAME_RUN_MODEL) private readonly runs: Model<GameRunDoc>,
    @Inject(CLOCK) private readonly clock: Clock,
    private readonly missions: MissionsService,
  ) {}

  /** S22 (AC-2.1, AC-2.2, AC-2.5, AC-7.4, AC-8.1, AC-8.2): wallet summary, the 7 levels, the HV's own figure. */
  async home(p: AuthPrincipal): Promise<GameHome> {
    // every accepted result counts in the balance shown (data-model §3)
    await this.settleStuck(p);
    const [summary, doc, counts, codes] = await Promise.all([
      this.wallet.summary(p.workspaceId, p.userId),
      this.wallet.ensure(p.workspaceId, p.userId),
      this.vocabulary.publishedCounts(p.workspaceId),
      this.figures.codes(p.workspaceId, [p.userId]),
    ]);
    return {
      wallet: summary,
      levels: HSK_BANDS.map((level) => {
        const published = counts.get(level) ?? 0;
        return { level, published, playable: published >= GAME_RULES.minWordsPerLevel };
      }),
      lastLevel: levelOf(doc.lastLevel),
      figure: codes.get(p.userId) ?? null,
    };
  }

  /**
   * Start a run (AC-3.1, AC-3.6, AC-6.7, AC-7.10, AC-12.8, NFR-5): the level must be playable (409 otherwise); the start
   * time is read once and used for the wallet's open run and the run document (data-model §3 precondition 1); more than
   * 120 starts in 60 minutes → 429 with the AC-7.10 message; the deck is a content snapshot. Every new run is 3D
   * (V26-96: "Chế độ đơn giản" is gone).
   */
  async start(p: AuthPrincipal, body: unknown): Promise<RunStarted> {
    const req = parse(startRunRequestSchema, body);
    await this.settleStuck(p);
    const counts = await this.vocabulary.publishedCounts(p.workspaceId);
    if ((counts.get(req.level) ?? 0) < GAME_RULES.minWordsPerLevel) {
      this.log.warn({
        action: 'game.run.start.rejected',
        result: 'rejected',
        reason: 'notEnoughWords',
        hskLevel: req.level,
      });
      throw new AppError(
        409,
        GAME_ERROR_CODES.NOT_ENOUGH_WORDS,
        'Cấp này chưa có đủ từ vựng để chơi.',
      );
    }
    const words = await this.vocabulary.sample(p.workspaceId, req.level, SAMPLE_WORDS);
    const questions = buildDeck(words, req.sound);
    const runId = new Types.ObjectId();
    const startedAt = this.clock.now();
    const started = await this.wallet.startRun(p.workspaceId, p.userId, {
      runId: String(runId),
      startedAt,
      level: req.level,
    });
    if (!started.ok) {
      this.log.warn({
        action: 'game.run.start.rejected',
        result: 'rejected',
        reason: 'rateLimited',
      });
      throw new AppError(429, ERROR_CODES.RATE_LIMITED, GAME_MESSAGES.tooManyStarts);
    }
    const seed = randomInt(0, 2 ** 32);
    // the run document is inserted after the wallet write, with the same start time (precondition 1)
    await this.runs.create({
      _id: runId,
      workspaceId: new Types.ObjectId(p.workspaceId),
      userId: new Types.ObjectId(p.userId),
      mode: '3d',
      level: String(req.level),
      seed,
      sound: req.sound,
      startedAt,
      status: 'active',
      questions,
    });
    this.log.log({
      action: 'game.run.start',
      result: 'ok',
      runId: String(runId),
      // not `level`: that key is the log level of pino (QA TC-159)
      hskLevel: req.level,
      questions: questions.length,
    });
    return {
      runId: String(runId),
      level: req.level,
      seed,
      startedAt: startedAt.toISOString(),
      questions: questions.map(toGameQuestion),
    };
  }

  /** Run id lookup (F28): malformed, unknown, another HV's or another workspace's run → the one 404 (AC-13.4). */
  private async ownRun(p: AuthPrincipal, runId: string): Promise<GameRunDoc> {
    if (!/^[0-9a-f]{24}$/.test(runId)) throw notFound();
    const run = await scoped(this.runs, p.workspaceId)
      .findOne({ _id: new Types.ObjectId(runId), userId: new Types.ObjectId(p.userId) })
      .lean<GameRunDoc>();
    if (!run) throw notFound();
    return run;
  }

  /** A refused result (NFR-9): every refusal writes `game.run.rejected` with its reason, ids only. */
  private rejected(runId: string, reason: string): AppError {
    this.log.warn({ action: 'game.run.rejected', result: 'rejected', runId, reason });
    return new AppError(422, GAME_ERROR_CODES.RUN_REJECTED, GAME_MESSAGES.notRecorded, { reason });
  }

  /**
   * A run's result (017 REQ-7, AC-7.1 – AC-7.11, NFR-4, NFR-5): plausibility, server grading, an atomic `active →
   * settling` with the fixed result (the first submission wins), then the credit — repeatable until the run is `ended`.
   */
  async result(p: AuthPrincipal, runId: string, body: unknown): Promise<RunOutcome> {
    const req = parse(runResultRequestSchema, body);
    for (let round = 0; round < 3; round += 1) {
      const run = await this.ownRun(p, runId);
      const same = run.result?.submissionId === req.submissionId;
      if (run.status === 'ended') {
        if (!same) throw this.rejected(runId, 'notActive');
        this.log.log({ action: 'game.run.replayed', runId });
        return this.outcome(p, run, true);
      }
      if (run.status === 'settling') {
        if (!same) throw this.rejected(runId, 'notActive');
        // the same submission was accepted by an earlier request (TC-151): finish its settlement, answer as a replay
        this.log.log({ action: 'game.run.replayed', runId });
        return this.outcome(p, await this.settle(p, run), true);
      }
      if (run.status !== 'active') throw this.rejected(runId, 'notActive');
      // a "Chế độ đơn giản" run started before V26-96 takes no result any more (it is abandoned after 25 h)
      if (run.mode !== '3d') throw this.rejected(runId, 'modeMismatch');

      const now = this.clock.now();
      const check = checkRunPlausibility(
        { startedAt: run.startedAt.getTime(), questionCount: run.questions.length },
        req,
        now.getTime(),
      );
      if (!check.ok) {
        await scoped(this.runs, p.workspaceId).updateOne(
          { _id: run._id, status: 'active', result: null },
          { $set: { status: 'rejected', rejectReason: check.reason } },
        );
        // NFR-9: the refusal and its reason, ids only (logged by `rejected`)
        throw this.rejected(runId, check.reason);
      }

      // grading: the body's choices against the stored deck
      const correct = req.answers.filter((a) => run.questions[a.i]?.correct === a.choice).length;
      const asked = req.answers.length;
      const coins = req.coins;
      const { raw } = runEarnings(coins, correct);
      const start = run.startedAt.getTime();
      const endedMs = Math.min(
        Math.max(Date.parse(req.endedAt), start + req.activeMs),
        now.getTime(),
      );
      const endedAt = new Date(endedMs);
      const accepted: AcceptedResult = {
        submissionId: req.submissionId,
        receivedAt: now,
        endedAt,
        day: vnDayKey(endedAt),
        activeMs: req.activeMs,
        distance: req.distance,
        coins,
        answers: req.answers.map((a) => ({ i: a.i, choice: a.choice, variant: a.variant ?? null })),
        correct,
        asked,
        raw,
      };
      const claimed = await scoped(this.runs, p.workspaceId)
        .findOneAndUpdate(
          { _id: run._id, status: 'active', result: null },
          { $set: { status: 'settling', result: accepted } },
          { returnDocument: 'after' },
        )
        .lean<GameRunDoc>();
      // lost the race to another submission: read the run again and answer by its new status
      if (!claimed) continue;
      return this.outcome(p, await this.settle(p, claimed), false);
    }
    throw new AppError(503, ERROR_CODES.INTERNAL, 'Hệ thống đang bận. Vui lòng thử lại.');
  }

  /** Credit an accepted result once, then `settling → ended` (idempotent: a repeat finds the credit already given). */
  private async settle(p: AuthPrincipal, run: GameRunDoc): Promise<GameRunDoc> {
    const result = run.result;
    if (!result) return run;
    const outcome = await this.wallet.creditRun(p.workspaceId, p.userId, {
      runId: String(run._id),
      // 'simple' only for a "Chế độ đơn giản" run left settling from before V26-96
      kind: run.mode === 'simple' ? 'simple' : 'run3d',
      at: new Date(result.endedAt),
      raw: result.raw,
      day: result.day,
      distance: result.distance,
    });
    const credit: RunCredit = outcome ?? {
      raw: result.raw,
      credited: 0,
      capped: false,
      newRecord: false,
    };
    const lastAsked =
      result.asked > 0 ? Math.max(...result.answers.map((a) => a.i), result.asked - 1) : -1;
    const ended = await scoped(this.runs, p.workspaceId)
      .findOneAndUpdate(
        { _id: run._id, status: 'settling' },
        { $set: { status: 'ended', credit, questions: run.questions.slice(0, lastAsked + 1) } },
        { returnDocument: 'after' },
      )
      .lean<GameRunDoc>();
    if (!ended) return this.ownRun(p, String(run._id)); // another request ended it first
    // 023 AC-3.1: an accepted, ended run counts for the day's runner missions (once: only the request that ended it)
    await this.missions.record(p.workspaceId, p.userId, {
      kind: 'run',
      answered: result.asked,
      correct: result.correct,
    });
    this.log.log({
      action: 'game.run.end',
      result: 'ok',
      runId: String(run._id),
      credited: credit.credited,
      raw: credit.raw,
      capped: credit.capped,
    });
    return ended;
  }

  private async outcome(p: AuthPrincipal, run: GameRunDoc, replayed: boolean): Promise<RunOutcome> {
    const result = run.result;
    const credit = run.credit;
    if (!result || !credit) throw this.rejected(String(run._id), 'notActive');
    return {
      coins: result.coins,
      bonus: result.correct * GAME_RULES.xuPerCorrect,
      correct: result.correct,
      asked: result.asked,
      raw: result.raw,
      credited: credit.credited,
      capped: credit.capped,
      distance: result.distance,
      newRecord: credit.newRecord,
      wallet: await this.wallet.summary(p.workspaceId, p.userId),
      replayed,
    };
  }

  /**
   * Finish what a crash or an exhausted CAS left (data-model §3): settle own `settling` runs, abandon own `active` runs
   * started more than 25 h ago, prune `openRuns` older than 26 h except runs still settling. `now` is read first (F26).
   */
  async settleStuck(p: AuthPrincipal): Promise<void> {
    const now = this.clock.now().getTime();
    const scope = scoped(this.runs, p.workspaceId);
    const userId = new Types.ObjectId(p.userId);
    const settling = await scope.find({ userId, status: 'settling' }).lean<GameRunDoc[]>();
    for (const run of settling) {
      await this.settle(p, run);
      this.log.log({ action: 'game.run.settled', runId: String(run._id) });
    }
    const abandoned = await scope.updateMany(
      {
        userId,
        status: 'active',
        result: null,
        startedAt: { $lt: new Date(now - GAME_RULES.acceptanceWindowMs) },
      },
      { $set: { status: 'abandoned' } },
    );
    if (abandoned.modifiedCount > 0)
      this.log.log({ action: 'game.run.abandoned', runs: abandoned.modifiedCount });
    const keep = (
      await scope
        .find({ userId, status: 'settling' })
        .select({ _id: 1 })
        .lean<{ _id: Types.ObjectId }[]>()
    ).map((r) => String(r._id));
    await this.wallet.pruneOpenRuns(p.workspaceId, p.userId, {
      cutoff: new Date(now - GAME_RULES.pruneAgeMs),
      keep,
    });
  }
}
