import { randomInt } from 'node:crypto';
import { Inject, Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  GAME_ERROR_CODES,
  HSK_BANDS,
  QUIZ_ERROR_CODES,
  QUIZ_MESSAGES,
  QUIZ_RULES,
  type QuizEndReason,
  type QuizLobby,
  type QuizRoundView,
  quizAnswerRequestSchema,
  quizBetRequestSchema,
  quizFiftyRequestSchema,
  quizNextRequestSchema,
  quizReadyRequestSchema,
  quizRoundViewSchema,
  quizSkipRequestSchema,
} from '@sat/shared';
import { type Model, Types } from 'mongoose';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CLOCK, type Clock } from '../../common/ports/index.js';
import { JOB_SCHEDULER, type JobScheduler } from '../../common/ports/scheduler.js';
import { casUpdate } from '../../common/persistence/cas.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { parse } from '../../common/validation/parse.js';
import { AppError } from '../../errors.js';
import { FiguresReader } from '../profile/figures.module.js';
import { QUIZ_SAMPLE_WORDS, buildQuizDeck, withoutListening } from './quiz-deck.js';
import { QUIZ_ROUND_MODEL, type QuizQuestionRow, type QuizRoundDoc } from './quiz.model.js';
import { SELF_STUDY_VOCABULARY, type SelfStudyVocabulary } from './vocabulary.port.js';
import { WalletService, levelOf } from './wallet.service.js';
import { MissionsService } from '../missions/missions.service.js';

const Q = QUIZ_RULES;
const SETTLE_JOB = 'quiz.settle';
const CAS_ATTEMPTS = 8;
/** A device may report "time is up" up to 1 s early (its countdown follows the server within 1 s, NFR-4). */
const DEVICE_TIMEOUT_SLACK_MS = 1000;

/** The fields of a round that change after it started (the `$set` of every write). */
type Draft = Pick<
  QuizRoundDoc,
  | 'questions'
  | 'current'
  | 'wrong'
  | 'right'
  | 'fifty'
  | 'skip'
  | 'status'
  | 'endReason'
  | 'lastActionAt'
  | 'endedAt'
  | 'payout'
  | 'endedAway'
  | 'seen'
  | 'settled'
> &
  Pick<QuizRoundDoc, 'bet'>;

const plain = (doc: QuizRoundDoc): QuizRoundDoc =>
  ((doc as unknown as { toObject?: () => QuizRoundDoc }).toObject?.() ?? doc) as QuizRoundDoc;

function draftOf(doc: QuizRoundDoc): Draft {
  const d = plain(doc);
  return structuredClone({
    questions: d.questions,
    current: d.current,
    wrong: d.wrong,
    right: d.right,
    fifty: d.fifty,
    skip: d.skip ?? null,
    status: d.status,
    endReason: d.endReason,
    lastActionAt: d.lastActionAt,
    endedAt: d.endedAt,
    payout: d.payout,
    endedAway: d.endedAway,
    seen: d.seen,
    settled: d.settled,
    bet: d.bet,
  });
}

const changesOf = ({ bet: _bet, ...d }: Draft): Record<string, unknown> => d;

function end(d: Draft, won: boolean, reason: QuizEndReason, at: Date, away: boolean): void {
  d.status = won ? 'won' : 'lost';
  d.endReason = reason;
  d.endedAt = at;
  d.payout = won ? d.bet * Q.payoutFactor : 0;
  d.endedAway = away;
}

/** Right answers a round needs to win: 18 of 20 (AC-10.2), also when a question was skipped (AC-17.2). */
const TO_WIN = Q.questions - Q.maxWrong;

/** After question 20 (graded or skipped): won with ≥ 18 right, else lost (AC-10.2, AC-10.7). */
function finishIfLast(d: Draft, at: Date, away: boolean): void {
  if (d.status !== 'active' || d.current !== Q.questions - 1) return;
  if (d.right >= TO_WIN) end(d, true, 'completed', at, away);
  else end(d, false, 'notEnough', at, away);
}

/** Grade the current question (AC-7.2 – AC-7.4) and end the round on the 3rd wrong answer or after question 20 (AC-10.1, AC-10.2, AC-10.7). */
function grade(d: Draft, q: QuizQuestionRow, choice: number | null, at: Date, away: boolean): void {
  q.choice = choice;
  q.answeredAt = at;
  q.result = choice === null ? 'timeout' : choice === q.correct ? 'correct' : 'wrong';
  if (q.result === 'correct') d.right += 1;
  else d.wrong += 1;
  if (d.wrong > Q.maxWrong) end(d, false, 'thirdWrong', at, away);
  else finishIfLast(d, at, away);
}

/**
 * Let time pass (AC-8.2, AC-11.3, AC-11.5): the current question times out once 32 s after it was put out have passed
 * (graded as at 30 s); 60 continuous minutes without an action of the HV lose the round. Both happen "away".
 */
function advance(d: Draft, now: number): boolean {
  if (d.status !== 'active') return false;
  let changed = false;
  const q = d.questions[d.current];
  if (q?.shownAt && !q.result && now > q.shownAt.getTime() + Q.questionMs + Q.graceMs) {
    grade(d, q, null, new Date(q.shownAt.getTime() + Q.questionMs), true);
    changed = true;
  }
  const idleAt = d.lastActionAt.getTime() + Q.idleMs;
  if (d.status === 'active' && now >= idleAt) {
    end(d, false, 'idle', new Date(idleAt), true);
    changed = true;
  }
  return changed;
}

/** What the device may see (AC-8.1): the answer key only inside `graded`, once the question was graded. */
function toView(doc: QuizRoundDoc, d: Draft, balance: number, now: number): QuizRoundView {
  const q = d.questions[d.current] as QuizQuestionRow;
  const asked = d.questions.filter((x) => x.result !== null || x.shownAt !== null);
  const isWrong = (x: QuizQuestionRow) => x.result === 'wrong' || x.result === 'timeout';
  const isSkipped = (x: QuizQuestionRow) => x.result === 'skipped';
  const isRight = (x: QuizQuestionRow) => !isWrong(x) && !isSkipped(x);
  return quizRoundViewSchema.parse({
    roundId: String(doc._id),
    level: levelOf(doc.level) ?? 1,
    bet: doc.bet,
    balance,
    status: d.status,
    endReason: d.endReason,
    i: d.current,
    wrong: d.wrong,
    right: d.right,
    fiftyUsed: d.fifty !== null,
    skipUsed: d.skip !== null,
    endedAway: d.endedAway && !d.seen,
    question: {
      i: d.current,
      type: q.type,
      prompt: {
        meaning: q.type === 'meaningToHanzi' ? q.word.meaning : null,
        hanzi: q.type === 'hanziToPinyin' ? q.word.hanzi : null,
        audioUrl: q.type === 'listenToHanzi' ? q.word.audioUrl : null,
      },
      options: q.options,
      hidden: q.hidden,
      pendingAudio: q.pendingAudio,
      remainingMs:
        q.shownAt && !q.result && d.status === 'active'
          ? Math.max(0, q.shownAt.getTime() + Q.questionMs - now)
          : null,
      graded: q.result
        ? { choice: q.choice, result: q.result, correctIndex: q.correct, word: q.word }
        : null,
    },
    result:
      d.status === 'active'
        ? null
        : {
            payout: d.payout,
            // AC-10.5: wrong (incl. timeout) first, then the skipped word, then the right ones
            review: [
              ...asked.filter(isWrong),
              ...asked.filter(isSkipped),
              ...asked.filter(isRight),
            ].map((x) => ({ ...x.word, wrong: isWrong(x), skipped: isSkipped(x) })),
          },
  });
}

/**
 * 018 "AI là triệu phú" (S25): lobby, bet, questions, grading, 50:50, quitting. The system grades and keeps time (REQ-8);
 * a round advances lazily on every read / write and by the `quiz.settle` job; the wallet holds the bet and pays a win once.
 */
@Injectable()
export class QuizService implements OnModuleInit {
  private readonly log = new Logger('quiz');

  constructor(
    private readonly wallet: WalletService,
    private readonly figures: FiguresReader,
    @Inject(SELF_STUDY_VOCABULARY) private readonly vocabulary: SelfStudyVocabulary,
    @InjectModel(QUIZ_ROUND_MODEL) private readonly rounds: Model<QuizRoundDoc>,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(JOB_SCHEDULER) private readonly jobs: JobScheduler,
    private readonly missions: MissionsService,
  ) {}

  onModuleInit(): void {
    // S22, S24 and "Lịch sử xu" show a round that ended away (and its win) before their balance (AC-10.2, AC-12.4)
    this.wallet.beforeRead((ws, uid) => this.settleDue(ws, uid));
    this.jobs.handle(SETTLE_JOB, async (payload) => {
      const { workspaceId, userId } = (payload ?? {}) as { workspaceId?: string; userId?: string };
      if (workspaceId && userId) await this.settleDue(workspaceId, userId);
    });
  }

  private scope(workspaceId: string) {
    return scoped(this.rounds, workspaceId);
  }

  private filter(p: AuthPrincipal, roundId: string) {
    if (!Types.ObjectId.isValid(roundId)) throw notFound();
    return { _id: new Types.ObjectId(roundId), userId: new Types.ObjectId(p.userId) };
  }

  /** Apply `step` to the round under compare-and-set; ends are logged and settled with the wallet. */
  private async mutate(
    workspaceId: string,
    filter: Record<string, unknown>,
    step: (d: Draft, now: number) => boolean,
  ): Promise<{ doc: QuizRoundDoc; d: Draft; now: number }> {
    const now = this.clock.now().getTime();
    const out = await casUpdate<QuizRoundDoc, Draft>(
      this.scope(workspaceId),
      filter,
      (doc) => {
        const d = draftOf(doc);
        const wasActive = d.status === 'active';
        const changed = step(d, now);
        if (wasActive && d.status !== 'active') {
          this.log.log({
            action: 'quiz.round.end',
            roundId: String(doc._id),
            result: d.status,
            reason: d.endReason,
            right: d.right,
            wrong: d.wrong,
          });
        }
        return { changes: changed ? changesOf(d) : null, result: d };
      },
      { attempts: CAS_ATTEMPTS },
    );
    const doc = out.doc;
    const d = out.result;
    if (d.status !== 'active' && !d.settled) await this.settle(workspaceId, doc, d);
    return { doc, d, now };
  }

  /** Close the wallet's open round once: a win pays 3 × bet (AC-10.2), a loss keeps the bet (AC-10.1). */
  private async settle(workspaceId: string, doc: QuizRoundDoc, d: Draft): Promise<void> {
    await this.wallet.quizSettle(workspaceId, String(doc.userId), {
      roundId: String(doc._id),
      payout: d.payout,
      at: d.endedAt ?? this.clock.now(),
    });
    await this.scope(workspaceId).updateOne({ _id: doc._id }, { $set: { settled: true } });
    d.settled = true;
    // 023 V26-89: "Chơi 1 lượt AI là triệu phú" — won or lost
    await this.missions.record(workspaceId, String(doc.userId), { kind: 'quizRound' });
  }

  /** The wallet's open round, advanced to now and settled when it ended (lazy timeouts and idle loss). */
  async settleDue(workspaceId: string, userId: string): Promise<void> {
    const roundId = await this.wallet.openQuizRound(workspaceId, userId);
    if (!roundId) return;
    const filter = { _id: new Types.ObjectId(roundId), userId: new Types.ObjectId(userId) };
    const found = await this.scope(workspaceId).findOne(filter);
    if (!found) {
      // the round document is gone (purged): release the wallet without paying
      await this.wallet.quizSettle(workspaceId, userId, {
        roundId,
        payout: 0,
        at: this.clock.now(),
      });
      return;
    }
    await this.mutate(workspaceId, filter, (d, now) => advance(d, now));
  }

  private async view(p: AuthPrincipal, doc: QuizRoundDoc, d: Draft, now: number) {
    return toView(doc, d, await this.wallet.balance(p.workspaceId, p.userId), now);
  }

  /** Jobs that end a question or an idle round while nobody asks (AC-10.2, NFR-5); lazy reads do the same. */
  private async scheduleChecks(p: AuthPrincipal, d: Draft): Promise<void> {
    if (d.status !== 'active') return;
    const payload = { workspaceId: p.workspaceId, userId: p.userId };
    const q = d.questions[d.current];
    if (q?.shownAt && !q.result) {
      await this.jobs.schedule(
        SETTLE_JOB,
        new Date(q.shownAt.getTime() + Q.questionMs + Q.graceMs + 1000),
        payload,
      );
    }
    await this.jobs.schedule(
      SETTLE_JOB,
      new Date(d.lastActionAt.getTime() + Q.idleMs + 1000),
      payload,
    );
  }

  /** S22 "Đang chơi dở" (AC-1.6). */
  async status(p: AuthPrincipal): Promise<{ open: boolean }> {
    await this.settleDue(p.workspaceId, p.userId);
    return { open: (await this.wallet.openQuizRound(p.workspaceId, p.userId)) !== null };
  }

  /**
   * S25 data (AC-3.1, AC-3.2, AC-11.4, AC-11.6): balance, the 7 levels (≥ 20 published words), the level of the latest
   * round, the HV's figure and the open round — or, once, a round that ended while the HV was away. `open` = S25 is being
   * opened: an action of the round (AC-11.8).
   */
  async lobby(p: AuthPrincipal, open: boolean): Promise<QuizLobby> {
    await this.settleDue(p.workspaceId, p.userId);
    const uid = new Types.ObjectId(p.userId);
    const [counts, codes, latest, balance, openId] = await Promise.all([
      this.vocabulary.publishedCounts(p.workspaceId),
      this.figures.codes(p.workspaceId, [p.userId]),
      this.scope(p.workspaceId)
        .findOne({ userId: uid })
        .sort({ startedAt: -1 })
        .select({ level: 1 })
        .lean<Pick<QuizRoundDoc, 'level'>>(),
      this.wallet.balance(p.workspaceId, p.userId),
      this.wallet.openQuizRound(p.workspaceId, p.userId),
    ]);
    let round: QuizRoundView | null = null;
    if (openId) {
      const { doc, d, now } = await this.mutate(
        p.workspaceId,
        { _id: new Types.ObjectId(openId), userId: uid },
        (draft, at) => {
          const changed = advance(draft, at);
          if (!open || draft.status !== 'active') return changed;
          draft.lastActionAt = new Date(at);
          return true;
        },
      );
      if (open) await this.scheduleChecks(p, d);
      round = await this.view(p, doc, d, now);
    } else if (open) {
      const away = await this.scope(p.workspaceId)
        .findOne({ userId: uid, status: { $ne: 'active' }, endedAway: true, seen: false })
        .sort({ endedAt: -1 });
      if (away) {
        const { doc, d, now } = await this.mutate(
          p.workspaceId,
          { _id: away._id, userId: uid },
          (draft) => {
            draft.seen = true;
            return true;
          },
        );
        // shown once with the "ended away" line (AC-11.6)
        round = { ...(await this.view(p, doc, d, now)), endedAway: true };
      }
    }
    return {
      balance: round?.balance ?? balance,
      levels: HSK_BANDS.map((level) => {
        const published = counts.get(level) ?? 0;
        return { level, published, playable: published >= Q.minWords };
      }),
      lastLevel: levelOf(latest?.level),
      figure: codes.get(p.userId) ?? null,
      round,
    };
  }

  /**
   * Place a bet and start a round (AC-4.3 – AC-4.7, AC-5.1, AC-11.7): the round document is written first, then the
   * wallet debits the bet and opens the round in one compare-and-set write; a refused bet removes the unused document.
   */
  async bet(p: AuthPrincipal, body: unknown): Promise<QuizRoundView> {
    const req = parse(quizBetRequestSchema, body);
    await this.settleDue(p.workspaceId, p.userId);
    const uid = new Types.ObjectId(p.userId);
    const replay = await this.scope(p.workspaceId).findOne({
      userId: uid,
      requestId: req.requestId,
    });
    if (replay) return this.current(p, String(replay._id));

    const refuse = (reason: string) =>
      this.log.warn({ action: 'quiz.bet.rejected', reason, amount: req.bet, level: req.level });
    const counts = await this.vocabulary.publishedCounts(p.workspaceId);
    const words =
      (counts.get(req.level) ?? 0) >= Q.minWords
        ? await this.vocabulary.sample(p.workspaceId, req.level, QUIZ_SAMPLE_WORDS)
        : [];
    const deck = buildQuizDeck(words, req.sound);
    if (!deck) {
      refuse('notEnoughWords');
      throw new AppError(409, GAME_ERROR_CODES.NOT_ENOUGH_WORDS, QUIZ_MESSAGES.notEnoughWords);
    }
    const now = this.clock.now();
    const first = deck[0] as QuizQuestionRow;
    if (first.type === 'listenToHanzi') first.pendingAudio = true;
    else first.shownAt = now;
    const roundId = new Types.ObjectId();
    await this.scope(p.workspaceId).create({
      _id: roundId,
      userId: uid,
      level: String(req.level),
      bet: req.bet,
      requestId: req.requestId,
      status: 'active',
      questions: deck,
      startedAt: now,
      lastActionAt: now,
    });
    const placed = await this.wallet.quizBet(p.workspaceId, p.userId, {
      roundId: String(roundId),
      requestId: req.requestId,
      bet: req.bet,
    });
    if (!placed.ok || placed.replayed) {
      await this.scope(p.workspaceId).deleteOne({ _id: roundId });
      if (placed.ok) return this.current(p, placed.roundId);
      refuse(placed.reason);
      if (placed.reason === 'ROUND_OPEN') {
        throw new AppError(409, QUIZ_ERROR_CODES.ROUND_OPEN, QUIZ_MESSAGES.roundOpen, {
          roundId: placed.roundId,
        });
      }
      if (placed.reason === 'INSUFFICIENT_COINS') {
        throw new AppError(409, GAME_ERROR_CODES.INSUFFICIENT_COINS, QUIZ_MESSAGES.insufficient, {
          balance: placed.balance,
        });
      }
      throw new AppError(400, 'VALIDATION_ERROR', QUIZ_MESSAGES.belowMin);
    }
    this.log.log({
      action: 'quiz.round.start',
      roundId: String(roundId),
      amount: req.bet,
      level: req.level,
    });
    return this.current(p, String(roundId), true);
  }

  /** The round as it is now (resume, replays, stale requests — AC-8.4, AC-11.4). */
  async current(p: AuthPrincipal, roundId: string, schedule = false): Promise<QuizRoundView> {
    const { doc, d, now } = await this.mutate(p.workspaceId, this.filter(p, roundId), (draft, at) =>
      advance(draft, at),
    );
    if (schedule) await this.scheduleChecks(p, d);
    return this.view(p, doc, d, now);
  }

  /** "Câu tiếp" (AC-7.5): the next question with a new 30 s, a listening one waits for the audio check (AC-5.4, AC-5.5). */
  async next(p: AuthPrincipal, roundId: string, body: unknown): Promise<QuizRoundView> {
    const req = parse(quizNextRequestSchema, body);
    const { doc, d, now } = await this.mutate(
      p.workspaceId,
      this.filter(p, roundId),
      (draft, at) => {
        const changed = advance(draft, at);
        const q = draft.questions[draft.current];
        if (draft.status !== 'active' || !q?.result || draft.current >= Q.questions - 1)
          return changed;
        draft.current += 1;
        let nextQ = draft.questions[draft.current] as QuizQuestionRow;
        if (!req.sound) nextQ = withoutListening(nextQ);
        if (nextQ.type === 'listenToHanzi') nextQ.pendingAudio = true;
        else nextQ.shownAt = new Date(at);
        draft.questions[draft.current] = nextQ;
        draft.lastActionAt = new Date(at);
        return true;
      },
    );
    await this.scheduleChecks(p, d);
    return this.view(p, doc, d, now);
  }

  /** The device loaded the audio of a listening question — or not within 2 s (AC-5.5): its 30 s start now. */
  async ready(p: AuthPrincipal, roundId: string, body: unknown): Promise<QuizRoundView> {
    const req = parse(quizReadyRequestSchema, body);
    const { doc, d, now } = await this.mutate(
      p.workspaceId,
      this.filter(p, roundId),
      (draft, at) => {
        const changed = advance(draft, at);
        const q = draft.questions[draft.current];
        if (draft.status !== 'active' || req.i !== draft.current || !q?.pendingAudio)
          return changed;
        const shown = req.audio ? q : withoutListening(q);
        shown.pendingAudio = false;
        shown.shownAt = new Date(at);
        draft.questions[draft.current] = shown;
        return true;
      },
    );
    await this.scheduleChecks(p, d);
    return this.view(p, doc, d, now);
  }

  /**
   * An answer (AC-7.2, AC-8.1 – AC-8.4): graded by the system against its own key and clock; `choice: null` is the device's
   * "time is up" (graded as a timeout once 30 s have passed). Late, stale, foreign-question or hidden-option answers change
   * nothing and get the round as it is.
   */
  async answer(p: AuthPrincipal, roundId: string, body: unknown): Promise<QuizRoundView> {
    const req = parse(quizAnswerRequestSchema, body);
    let graded = false;
    const { doc, d, now } = await this.mutate(
      p.workspaceId,
      this.filter(p, roundId),
      (draft, at) => {
        graded = false;
        const changed = advance(draft, at);
        const q = draft.questions[draft.current];
        if (draft.status !== 'active' || req.i !== draft.current || !q?.shownAt || q.result)
          return changed;
        const shownAt = q.shownAt.getTime();
        if (req.choice === null) {
          if (at < shownAt + Q.questionMs - DEVICE_TIMEOUT_SLACK_MS) return changed;
          grade(draft, q, null, new Date(shownAt + Q.questionMs), false);
          graded = true;
          return true;
        }
        if (q.hidden.includes(req.choice)) return changed;
        grade(draft, q, req.choice, new Date(at), false);
        draft.lastActionAt = new Date(at);
        graded = true;
        return true;
      },
    );
    this.log.log({
      action: 'quiz.answer',
      roundId,
      i: req.i,
      result: graded ? (d.questions[req.i]?.result ?? null) : 'ignored',
    });
    // 023 AC-3.1: each answer the system grades right counts for "Trả lời đúng 5 câu trong AI là triệu phú"
    if (graded && d.questions[req.i]?.result === 'correct')
      await this.missions.record(p.workspaceId, p.userId, { kind: 'quizCorrect' });
    return this.view(p, doc, d, now);
  }

  /** 50:50 once per round (AC-9.1 – AC-9.3): the system hides 2 wrong options; the clock is untouched. */
  async fifty(p: AuthPrincipal, roundId: string, body: unknown): Promise<QuizRoundView> {
    const req = parse(quizFiftyRequestSchema, body);
    let used = false;
    const { doc, d, now } = await this.mutate(
      p.workspaceId,
      this.filter(p, roundId),
      (draft, at) => {
        const changed = advance(draft, at);
        const q = draft.questions[draft.current];
        if (
          draft.status !== 'active' ||
          draft.fifty !== null ||
          req.i !== draft.current ||
          !q?.shownAt ||
          q.result
        )
          return changed;
        const wrong = [0, 1, 2, 3].filter((k) => k !== q.correct);
        wrong.splice(randomInt(wrong.length), 1);
        q.hidden = wrong.sort((a, b) => a - b);
        draft.fifty = draft.current;
        draft.lastActionAt = new Date(at);
        used = true;
        return true;
      },
    );
    this.log.log({ action: 'quiz.fifty', roundId, i: req.i, result: used ? 'ok' : 'refused' });
    return this.view(p, doc, d, now);
  }

  /**
   * "Bỏ qua câu hỏi" once per round (V26-43, AC-17.1 – AC-17.5): only the question being asked, before it is graded and
   * within 32 s (time is advanced first, so a late skip finds the question timed out and the lifeline unused); the question
   * becomes "skipped" — neither right nor wrong, not replaced — and question 20 ends the round (AC-10.2, AC-10.7).
   */
  async skip(p: AuthPrincipal, roundId: string, body: unknown): Promise<QuizRoundView> {
    const req = parse(quizSkipRequestSchema, body);
    let used = false;
    const { doc, d, now } = await this.mutate(
      p.workspaceId,
      this.filter(p, roundId),
      (draft, at) => {
        used = false;
        const changed = advance(draft, at);
        const q = draft.questions[draft.current];
        if (
          draft.status !== 'active' ||
          draft.skip !== null ||
          req.i !== draft.current ||
          !q?.shownAt ||
          q.result
        )
          return changed;
        q.choice = null;
        q.answeredAt = new Date(at);
        q.result = 'skipped';
        draft.skip = draft.current;
        draft.lastActionAt = new Date(at);
        finishIfLast(draft, new Date(at), false);
        used = true;
        return true;
      },
    );
    this.log.log({ action: 'quiz.skip', roundId, i: req.i, result: used ? 'ok' : 'refused' });
    return this.view(p, doc, d, now);
  }

  /** "Dừng chơi" confirmed (AC-11.2): the round is lost, the bet kept. */
  async quit(p: AuthPrincipal, roundId: string): Promise<QuizRoundView> {
    const { doc, d, now } = await this.mutate(
      p.workspaceId,
      this.filter(p, roundId),
      (draft, at) => {
        const changed = advance(draft, at);
        if (draft.status !== 'active') return changed;
        end(draft, false, 'quit', new Date(at), false);
        return true;
      },
    );
    return this.view(p, doc, d, now);
  }

  /** Dev / test (`GET /api/dev/game/quiz/current`): the caller's latest round with its answer key, for QA. */
  async devCurrent(p: AuthPrincipal) {
    const doc = await this.scope(p.workspaceId)
      .findOne({ userId: new Types.ObjectId(p.userId) })
      .sort({ startedAt: -1 })
      .lean<QuizRoundDoc>();
    if (!doc) throw notFound();
    return {
      roundId: String(doc._id),
      status: doc.status,
      current: doc.current,
      questions: doc.questions.map((q, i) => ({
        i,
        type: q.type,
        correct: q.correct,
        hanzi: q.word.hanzi,
      })),
    };
  }
}
