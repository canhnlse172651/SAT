import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  GAME_ERROR_CODES,
  LUCKY_ERROR_CODES,
  LUCKY_MESSAGES,
  LUCKY_RULES,
  type LuckyBuyResponse,
  type LuckyHistory,
  type LuckyResult,
  type LuckyState,
  drawInstant,
  lastDueDay,
  luckyBuyRequestSchema,
  luckyDaySchema,
  openDrawDay,
} from '@sat/shared';
import { type Model, Types } from 'mongoose';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { WORKSPACE_DIRECTORY, type WorkspaceDirectory } from '../../common/directory/index.js';
import { CLOCK, type Clock } from '../../common/ports/index.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { parse } from '../../common/validation/parse.js';
import { AppError } from '../../errors.js';
import { WalletService } from '../game/wallet.service.js';
import { MissionsService } from '../missions/missions.service.js';
import { LuckyDraws } from './lucky-draws.js';
import {
  LUCKY_DRAW_MODEL,
  LUCKY_PLAYER_MODEL,
  LUCKY_RESULT_MODEL,
  type LuckyDrawDoc,
  type LuckyPlayerDoc,
  type LuckyResultDoc,
} from './lucky.model.js';

const iso = (d: Date) => d.toISOString();

/**
 * 021 S28 for one HV (REQ-1, REQ-6 – REQ-9, REQ-12, REQ-14, REQ-15): everything is the caller's own data in the caller's
 * workspace; the winners of a draw are returned only once it is done (AC-10.3).
 */
@Injectable()
export class LuckyService {
  private readonly log = new Logger('lucky');

  constructor(
    @InjectModel(LUCKY_DRAW_MODEL) private readonly draws: Model<LuckyDrawDoc>,
    @InjectModel(LUCKY_RESULT_MODEL) private readonly results: Model<LuckyResultDoc>,
    @InjectModel(LUCKY_PLAYER_MODEL) private readonly players: Model<LuckyPlayerDoc>,
    private readonly wallet: WalletService,
    private readonly job: LuckyDraws,
    private readonly missions: MissionsService,
    @Inject(WORKSPACE_DIRECTORY) private readonly directory: WorkspaceDirectory,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  private uid(p: AuthPrincipal): Types.ObjectId {
    return new Types.ObjectId(p.userId);
  }

  private view(draw: LuckyDrawDoc, mine: LuckyResultDoc | null): LuckyResult {
    return {
      day: draw.day,
      drawAt: iso(draw.drawAt),
      winners: draw.winners,
      numbers: mine?.numbers ?? [],
      wins: mine?.wins ?? [],
      payout: mine?.payout ?? 0,
      lateAt: draw.late && draw.completedAt ? iso(draw.completedAt) : null,
    };
  }

  /** `GET /api/lucky` (AC-1.1, AC-6.2, AC-9.1, AC-12.1 – AC-12.4, AC-14.1). */
  async state(p: AuthPrincipal): Promise<LuckyState> {
    const now = this.clock.now();
    const uid = this.uid(p);
    await this.wallet.flushPending(p.workspaceId, p.userId);
    const wallet = await this.wallet.ensure(p.workspaceId, p.userId);
    const rows = wallet.lucky ?? [];
    const openDay = openDrawDay(now);
    const latestDay = lastDueDay(now);
    const workspace = await this.directory.findWorkspace(p.workspaceId);
    const firstDay = await this.job.firstDay(workspace?.createdAt);

    const draws = scoped(this.draws, p.workspaceId);
    const results = scoped(this.results, p.workspaceId);
    let latest: LuckyState['latest'];
    if (latestDay < firstDay) latest = { status: 'none', firstDay };
    else {
      const draw = await draws.findOne({ day: latestDay }).lean<LuckyDrawDoc>();
      const mine = await results.findOne({ userId: uid, day: latestDay }).lean<LuckyResultDoc>();
      latest =
        draw?.status === 'done'
          ? { status: 'done', ...this.view(draw, mine) }
          : {
              status: 'drawing',
              day: latestDay,
              drawAt: iso(drawInstant(latestDay)),
              numbers: rows.find((r) => r.day === latestDay)?.numbers ?? mine?.numbers ?? [],
            };
    }

    let unseen: LuckyResult | null = null;
    const lastDone = await draws
      .findOne({ status: 'done', day: { $lte: latestDay } })
      .sort({ day: -1 })
      .lean<LuckyDrawDoc>();
    if (lastDone) {
      const mine = await results.findOne({ userId: uid, day: lastDone.day }).lean<LuckyResultDoc>();
      if (mine && mine.numbers.length && !mine.seenAt) unseen = this.view(lastDone, mine);
    }
    const player = await scoped(this.players, p.workspaceId)
      .findOne({ userId: uid })
      .lean<LuckyPlayerDoc>();

    return {
      now: iso(now),
      balance: wallet.balance,
      open: {
        day: openDay,
        drawAt: iso(drawInstant(openDay)),
        tickets: rows.find((r) => r.day === openDay)?.numbers ?? [],
      },
      latest,
      unseen,
      rulesSeen: !!player?.rulesSeenAt,
    };
  }

  /** `POST /api/lucky/tickets` — "Xác nhận mua" (AC-7.3, AC-8.1 – AC-8.5). */
  async buy(p: AuthPrincipal, body: unknown): Promise<LuckyBuyResponse> {
    const req = parse(luckyBuyRequestSchema, body);
    const at = this.clock.now();
    const openDay = openDrawDay(at);
    const refuse = (reason: string) =>
      this.log.warn({
        action: 'lucky.buy',
        day: req.day,
        tickets: req.numbers.length,
        amount: req.numbers.length * LUCKY_RULES.price,
        result: reason,
      });
    if (req.day !== openDay) {
      // a confirmation already applied and resent after the draw closed is still that purchase (AC-8.5)
      const wallet = await this.wallet.ensure(p.workspaceId, p.userId);
      const seen = (wallet.lucky ?? []).find((r) => r.requests.includes(req.requestId));
      if (seen)
        return {
          day: seen.day,
          numbers: [...req.numbers].sort((a, b) => a - b),
          tickets: seen.numbers,
          balance: wallet.balance,
        };
      if (req.day < openDay) {
        refuse('closed');
        throw new AppError(
          409,
          LUCKY_ERROR_CODES.DRAW_CLOSED,
          LUCKY_MESSAGES.closed(req.day, openDay),
          {
            closedDay: req.day,
            openDay,
          },
        );
      }
      refuse('notOpen');
      throw new AppError(409, LUCKY_ERROR_CODES.DRAW_NOT_OPEN, LUCKY_MESSAGES.notOpen, { openDay });
    }
    const out = await this.wallet.luckyBuy(p.workspaceId, p.userId, {
      day: req.day,
      numbers: req.numbers,
      requestId: req.requestId,
      at,
    });
    if (out.ok) {
      this.log.log({
        action: 'lucky.buy',
        day: req.day,
        tickets: req.numbers.length,
        amount: req.numbers.length * LUCKY_RULES.price,
        result: out.replayed ? 'replayed' : 'ok',
      });
      // 023 V26-89: "Mua số may mắn"
      if (!out.replayed) await this.missions.record(p.workspaceId, p.userId, { kind: 'lucky' });
      return {
        day: req.day,
        numbers: [...req.numbers].sort((a, b) => a - b),
        tickets: out.tickets,
        balance: out.state.balance,
      };
    }
    refuse(out.reason);
    if (out.reason === 'INSUFFICIENT_COINS')
      throw new AppError(409, GAME_ERROR_CODES.INSUFFICIENT_COINS, LUCKY_MESSAGES.insufficient, {
        balance: out.balance,
      });
    if (out.reason === 'ALREADY_BOUGHT')
      throw new AppError(409, LUCKY_ERROR_CODES.ALREADY_BOUGHT, LUCKY_MESSAGES.alreadyBought, {
        numbers: out.numbers,
        tickets: out.tickets,
        balance: out.balance,
      });
    throw new AppError(409, LUCKY_ERROR_CODES.LIMIT, LUCKY_MESSAGES.limit(out.remaining), {
      remaining: out.remaining,
      tickets: out.tickets,
      balance: out.balance,
    });
  }

  /** `GET /api/lucky/history` — the 7 latest finished draws of the workspace with the caller's tickets (AC-12.5). */
  async history(p: AuthPrincipal): Promise<LuckyHistory> {
    const done = await scoped(this.draws, p.workspaceId)
      // only draws already due by the server clock (a dev clock moved back must not show a later one)
      .find({ status: 'done', day: { $lte: lastDueDay(this.clock.now()) } })
      .sort({ day: -1 })
      .limit(LUCKY_RULES.history)
      .lean<LuckyDrawDoc[]>();
    const mine = await scoped(this.results, p.workspaceId)
      .find({ userId: this.uid(p), day: { $in: done.map((d) => d.day) } })
      .lean<LuckyResultDoc[]>();
    return { draws: done.map((d) => this.view(d, mine.find((r) => r.day === d.day) ?? null)) };
  }

  /** `POST /api/lucky/results/:day/seen` — the result box was shown (AC-12.4); someone else's / unknown → 404. */
  async seen(p: AuthPrincipal, day: string): Promise<void> {
    if (!luckyDaySchema.safeParse(day).success) throw notFound();
    const res = await scoped(this.results, p.workspaceId).updateOne(
      { userId: this.uid(p), day },
      { $set: { seenAt: this.clock.now() } },
    );
    if (!res.matchedCount) throw notFound();
  }

  /** `POST /api/lucky/rules-seen` — the "Cách chơi" box opened once was closed (AC-14.1). */
  async rulesSeen(p: AuthPrincipal): Promise<void> {
    // an upsert names the workspace in the filter (scoped() has no upsert)
    await this.players.updateOne(
      { workspaceId: new Types.ObjectId(p.workspaceId), userId: this.uid(p) },
      { $set: { rulesSeenAt: this.clock.now() } },
      { upsert: true },
    );
  }
}
