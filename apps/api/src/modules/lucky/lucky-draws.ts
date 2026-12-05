import { randomInt } from 'node:crypto';
import {
  Inject,
  Injectable,
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  LUCKY_RULES,
  addDays,
  drawInstant,
  firstDrawDay,
  lastDueDay,
  openDrawDay,
  pickWinners,
} from '@sat/shared';
import { type Model, Types } from 'mongoose';
import { WORKSPACE_DIRECTORY, type WorkspaceDirectory } from '../../common/directory/index.js';
import { CLOCK, type Clock } from '../../common/ports/index.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { WalletService } from '../game/wallet.service.js';
import {
  LUCKY_DRAW_MODEL,
  LUCKY_META_MODEL,
  LUCKY_RESULT_MODEL,
  type LuckyDrawDoc,
  type LuckyMetaDoc,
  type LuckyResultDoc,
} from './lucky.model.js';

/** How often the job looks for due draws, and how long after 20:00:00 it waits for purchases still in flight. */
const SWEEP_MS = 5000;
const GRACE_MS = 3000;
/** Re-reads of a draw day's holders before giving up for this pass (a purchase landing meanwhile). */
const PASSES = 5;

/**
 * 021 REQ-10, REQ-11 — the daily draw at 20:00:00 VN of every workspace (system job, no request context; every query
 * still names its workspace). Each pass: every day from a workspace's first draw through the last due day gets its draw
 * (missed ones in date order — AC-10.6), then unfinished draws and tickets still held in wallets are settled. A draw is
 * created once with 10 `node:crypto` winners (AC-10.2) — never before its instant (AC-10.3) — and each HV's tickets are
 * paid once: the result is written first, then the wallet row is settled by compare-and-set (AC-11.2, AC-10.5).
 */
@Injectable()
export class LuckyDraws implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger('lucky-draws');
  private timer: ReturnType<typeof setInterval> | null = null;
  private running: Promise<void> | null = null;
  /** The last due day every workspace's draws were created through (skips the workspace scan until the next 20:00). */
  private doneThrough: string | null = null;
  private release: Date | null = null;
  /** Dev / test only: the system is "down" — no draw, no payout (AC-10.6 tests). */
  paused = false;
  /** Dev / test only: the winners of a coming draw, by `<workspaceId>:<day>`. */
  private readonly presets = new Map<string, number[]>();

  constructor(
    @InjectModel(LUCKY_DRAW_MODEL) private readonly draws: Model<LuckyDrawDoc>,
    @InjectModel(LUCKY_RESULT_MODEL) private readonly results: Model<LuckyResultDoc>,
    @InjectModel(LUCKY_META_MODEL) private readonly meta: Model<LuckyMetaDoc>,
    private readonly wallet: WalletService,
    @Inject(WORKSPACE_DIRECTORY) private readonly directory: WorkspaceDirectory,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.releasedAt();
    this.timer = setInterval(() => void this.sweep().catch(() => undefined), SWEEP_MS);
    this.timer.unref?.();
  }

  onModuleDestroy(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  /** When 021 first ran on this database (AC-10.1 "021 được phát hành"). */
  async releasedAt(): Promise<Date> {
    if (this.release) return this.release;
    await this.meta.updateOne(
      { _id: 'release' },
      { $setOnInsert: { at: this.clock.now() } },
      { upsert: true },
    );
    const doc = await this.meta.findById('release').lean();
    this.release = doc?.at ?? this.clock.now();
    return this.release;
  }

  /** The first draw day of a workspace: the first 20:00 after max(release, workspace created) (AC-10.1). */
  async firstDay(createdAt: Date | undefined): Promise<string> {
    const release = await this.releasedAt();
    const since = createdAt && createdAt > release ? createdAt : release;
    return firstDrawDay(since);
  }

  /** Dev / test only: the winners of the draw open now in the workspace (set before its 20:00). */
  presetNext(workspaceId: string, winners: number[]): string {
    const day = openDrawDay(this.clock.now());
    this.presets.set(
      `${workspaceId}:${day}`,
      [...winners].sort((a, b) => a - b),
    );
    return day;
  }

  /**
   * One pass now (the timer; `POST /api/dev/lucky/sweep` forces one, also while paused and without the grace after
   * 20:00). A pass already running is awaited first.
   */
  async sweep(opts: { force?: boolean } = {}): Promise<void> {
    if (this.paused && !opts.force) return;
    if (this.running) {
      await this.running.catch(() => undefined);
      if (!opts.force) return;
    }
    this.running = this.pass(opts.force === true).finally(() => {
      this.running = null;
    });
    try {
      await this.running;
    } catch (err) {
      this.log.error({ action: 'lucky.sweep', result: 'error', error: (err as Error).message });
    }
  }

  private async pass(force: boolean): Promise<void> {
    const now = this.clock.now();
    const due = lastDueDay(now.getTime() - (force ? 0 : GRACE_MS));
    if (due !== this.doneThrough) {
      for (const ws of await this.directory.listWorkspaces()) {
        const first = await this.firstDay(ws.createdAt);
        const last = await scoped(this.draws, ws.id)
          .findOne({})
          .sort({ day: -1 })
          .select({ day: 1 })
          .lean<{ day: string }>();
        for (let day = last ? addDays(last.day, 1) : first; day <= due; day = addDays(day, 1))
          await this.settle(ws.id, day);
      }
      this.doneThrough = due;
    }
    const unfinished = await this.draws
      .find({ status: 'paying' })
      .select({ workspaceId: 1, day: 1 })
      .lean<{ workspaceId: Types.ObjectId; day: string }[]>();
    for (const d of unfinished) await this.settle(String(d.workspaceId), d.day);
    for (const held of await this.wallet.luckyDue(due))
      await this.settle(held.workspaceId, held.day);
  }

  /** The draw of `day` (created now with its winners when missing), every holder paid once, then `done`. */
  private async settle(workspaceId: string, day: string): Promise<void> {
    const drawAt = drawInstant(day);
    if (this.clock.now() < drawAt) return;
    const draw = await this.ensureDraw(workspaceId, day, drawAt);
    let tickets = 0;
    let wins = 0;
    let left = 0;
    for (let pass = 0; pass < PASSES; pass++) {
      const holders = await this.wallet.luckyHolders(workspaceId, day);
      left = holders.length;
      if (!left) break;
      for (const h of holders) {
        // F1: rows a failed flush left in the holder's ledger outbox are copied first (never blocks the draw)
        await this.wallet.flushPending(workspaceId, h.userId);
        const won = h.numbers.filter((n) => draw.winners.includes(n));
        const uid = new Types.ObjectId(h.userId);
        // upserts name the workspace in the filter (scoped() has no upsert)
        await this.results.updateOne(
          { workspaceId: new Types.ObjectId(workspaceId), userId: uid, day },
          {
            $set: { numbers: h.numbers, wins: won, payout: won.length * LUCKY_RULES.payout },
            $setOnInsert: { seenAt: null },
          },
          { upsert: true },
        );
        const out = await this.wallet.luckySettle(workspaceId, h.userId, {
          day,
          winners: draw.winners,
          expected: h.numbers,
          at: this.clock.now(),
        });
        if (!out.settled) continue;
        tickets += out.numbers.length;
        wins += out.wins.length;
        this.log.log({
          action: 'lucky.pay',
          day,
          userId: h.userId,
          tickets: out.numbers.length,
          amount: out.payout,
          result: out.payout > 0 ? 'won' : 'lost',
        });
      }
    }
    if (draw.status === 'done' || left > 0) return;
    const completedAt = this.clock.now();
    const late = completedAt.getTime() - drawAt.getTime() > LUCKY_RULES.lateAfterMs;
    const done = await scoped(this.draws, workspaceId).updateOne(
      { _id: draw._id, status: 'paying' },
      { $set: { status: 'done', completedAt, late } },
    );
    if (done.modifiedCount)
      // the winners are logged only now that the draw is done (NFR-11)
      this.log.log({
        action: 'lucky.draw',
        day,
        late,
        tickets,
        wins,
        winners: draw.winners,
        result: 'done',
      });
  }

  private async ensureDraw(workspaceId: string, day: string, drawAt: Date): Promise<LuckyDrawDoc> {
    const scope = scoped(this.draws, workspaceId);
    const found = await scope.findOne({ day }).lean<LuckyDrawDoc>();
    if (found) return found;
    const key = `${workspaceId}:${day}`;
    const winners = this.presets.get(key) ?? pickWinners((max) => randomInt(max));
    try {
      const res = await this.draws.updateOne(
        { workspaceId: new Types.ObjectId(workspaceId), day },
        { $setOnInsert: { drawAt, winners, status: 'paying', completedAt: null, late: false } },
        { upsert: true },
      );
      if (res.upsertedCount) {
        this.presets.delete(key);
        this.log.log({ action: 'lucky.draw', day, result: 'drawn' });
      }
    } catch (err) {
      if ((err as { code?: number }).code !== 11000) throw err;
    }
    const doc = await scope.findOne({ day }).lean<LuckyDrawDoc>();
    if (!doc) throw new Error('lucky draw not stored');
    return doc;
  }
}
