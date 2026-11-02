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
  type RunStarted,
  startRunRequestSchema,
} from '@sat/shared';
import { type Model, Types } from 'mongoose';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CLOCK, type Clock } from '../../common/ports/index.js';
import { parse } from '../../common/validation/parse.js';
import { AppError } from '../../errors.js';
import { FiguresReader } from '../profile/figures.module.js';
import { SAMPLE_WORDS, buildDeck, toGameQuestion, toSimpleQuestion } from './deck.js';
import { GAME_RUN_MODEL, type GameRunDoc } from './runs.model.js';
import { SELF_STUDY_VOCABULARY, type SelfStudyVocabulary } from './vocabulary.port.js';
import { WalletService, levelOf } from './wallet.service.js';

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
  ) {}

  /** S22 (AC-2.1, AC-2.2, AC-2.5, AC-7.4, AC-8.1, AC-8.2): wallet summary, the 7 levels, the HV's own figure. */
  async home(p: AuthPrincipal): Promise<GameHome> {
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
   * 120 starts in 60 minutes → 429 with the AC-7.10 message; the deck is a content snapshot shaped by mode.
   */
  async start(p: AuthPrincipal, body: unknown): Promise<RunStarted> {
    const req = parse(startRunRequestSchema, body);
    const counts = await this.vocabulary.publishedCounts(p.workspaceId);
    if ((counts.get(req.level) ?? 0) < GAME_RULES.minWordsPerLevel) {
      this.log.warn({
        action: 'game.run.start.rejected',
        reason: 'notEnoughWords',
        level: req.level,
      });
      throw new AppError(
        409,
        GAME_ERROR_CODES.NOT_ENOUGH_WORDS,
        'Cấp này chưa có đủ từ vựng để chơi.',
      );
    }
    const words = await this.vocabulary.sample(p.workspaceId, req.level, SAMPLE_WORDS);
    const questions = buildDeck(words, req.mode, req.sound);
    const runId = new Types.ObjectId();
    const startedAt = this.clock.now();
    const started = await this.wallet.startRun(p.workspaceId, p.userId, {
      runId: String(runId),
      startedAt,
      level: req.level,
    });
    if (!started.ok) {
      this.log.warn({ action: 'game.run.start.rejected', reason: 'rateLimited' });
      throw new AppError(429, ERROR_CODES.RATE_LIMITED, GAME_MESSAGES.tooManyStarts);
    }
    const seed = randomInt(0, 2 ** 32);
    // the run document is inserted after the wallet write, with the same start time (precondition 1)
    await this.runs.create({
      _id: runId,
      workspaceId: new Types.ObjectId(p.workspaceId),
      userId: new Types.ObjectId(p.userId),
      mode: req.mode,
      level: String(req.level),
      seed,
      sound: req.sound,
      startedAt,
      status: 'active',
      questions,
    });
    this.log.log({
      action: 'game.run.start',
      runId: String(runId),
      mode: req.mode,
      level: req.level,
      questions: questions.length,
    });
    return {
      runId: String(runId),
      mode: req.mode,
      level: req.level,
      seed,
      startedAt: startedAt.toISOString(),
      questions: questions.map((q) =>
        req.mode === 'simple' ? toSimpleQuestion(q) : toGameQuestion(q),
      ),
    };
  }
}
