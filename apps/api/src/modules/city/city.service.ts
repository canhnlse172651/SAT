import {
  Inject,
  Injectable,
  Logger,
  type MessageEvent,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  CITY_ERROR_CODES,
  type CityBlock,
  type CityChannelMessage,
  type CityMe,
  type CityStreamQuery,
  cityTextSchema,
  visibleLength,
} from '@sat/shared';
import { type Model, Types } from 'mongoose';
import type { Observable } from 'rxjs';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { SessionService } from '../../common/auth/session.service.js';
import { CLOCK, type Clock } from '../../common/ports/index.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { AppError } from '../../errors.js';
import { StudentDirectory } from '../accounts/student-directory.js';
import { FiguresReader } from '../profile/figures.module.js';
import { filterMessage } from './city-filter.js';
import { CityHub } from './city-hub.js';
import {
  CITY_BLOCK_MODEL,
  CITY_MESSAGE_MODEL,
  CITY_RULES_MODEL,
  type CityBlockDoc,
  type CityMessageDoc,
  type CityRulesDoc,
} from './city.model.js';

const DAY_MS = 24 * 60 * 60 * 1000;
/** AC-4.3: at most 50 messages when entering the city. */
const CHANNEL_LIMIT = 50;
/** How often the accounts of the HVs in a city are re-checked (lock / delete — AC-10.5). */
const ACCOUNT_CHECK_MS = 3000;

const oid = (id: string): Types.ObjectId => new Types.ObjectId(id);

/** An insert that two requests may race on: the unique index keeps one, the duplicate is fine. */
async function once(insert: Promise<unknown>): Promise<void> {
  try {
    await insert;
  } catch (err) {
    if ((err as { code?: number }).code !== 11000) throw err;
  }
}

/**
 * 020 "Thành phố trực tuyến" — the stored side: "Kênh chung" (24 h), blocks and the rules acknowledgement; presence,
 * movement, invitations and private chats live in `CityHub` (in memory, ADR-0013).
 */
@Injectable()
export class CityService implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger('city');
  private accounts: NodeJS.Timeout | null = null;
  private offSessions: (() => void) | null = null;

  constructor(
    private readonly hub: CityHub,
    private readonly sessions: SessionService,
    private readonly students: StudentDirectory,
    private readonly figures: FiguresReader,
    @Inject(CLOCK) private readonly clock: Clock,
    @InjectModel(CITY_MESSAGE_MODEL) private readonly messages: Model<CityMessageDoc>,
    @InjectModel(CITY_BLOCK_MODEL) private readonly blocks: Model<CityBlockDoc>,
    @InjectModel(CITY_RULES_MODEL) private readonly rules: Model<CityRulesDoc>,
  ) {}

  onModuleInit(): void {
    // AC-1.4 (TC-004): a signed-out / locked HV leaves the city at once, not after the heartbeat grace
    this.offSessions = this.sessions.onEnded((e) => this.hub.sessionEnded(e));
    // AC-10.5, AC-10.6: a locked or deleted HV leaves the city within a few seconds, whatever its device does
    this.accounts = setInterval(() => void this.checkAccounts(), ACCOUNT_CHECK_MS);
    this.accounts.unref();
  }

  onModuleDestroy(): void {
    if (this.accounts) clearInterval(this.accounts);
    this.offSessions?.();
  }

  private async checkAccounts(): Promise<void> {
    for (const [ws, ids] of this.hub.people()) {
      try {
        const found = await this.students.byIds(ws, ids);
        // AC-10.7: a Họ tên changed by the GV meanwhile is what the next viewer to enter sees
        this.hub.rename(ws, new Map(found.map((s) => [s.id, s.displayName])));
        const ok = new Set(found.filter((s) => s.status !== 'locked').map((s) => s.id));
        for (const id of ids) {
          if (ok.has(id)) continue;
          const gone = !found.some((s) => s.id === id);
          this.hub.evict(ws, id, gone ? 'deleted' : 'locked');
        }
      } catch (err) {
        this.log.warn({
          action: 'city.accounts',
          workspaceId: ws,
          result: 'error',
          reason: (err as Error).name,
        });
      }
    }
  }

  /** An HV of the caller's workspace, else the uniform 404 (AC-10.3). */
  private async student(workspaceId: string, id: string) {
    const [s] = await this.students.byIds(workspaceId, [id]);
    if (!s) throw notFound();
    return s;
  }

  /* ---------- presence ---------- */

  async stream(p: AuthPrincipal, q: CityStreamQuery): Promise<Observable<MessageEvent>> {
    const me = await this.student(p.workspaceId, p.userId);
    const codes = await this.figures.codes(p.workspaceId, [p.userId]);
    // AC-10.7: whoever enters sees the current Họ tên of everybody already in the city
    const there = this.hub.people().get(p.workspaceId) ?? [];
    if (there.length) {
      const people = await this.students.byIds(p.workspaceId, there);
      this.hub.rename(p.workspaceId, new Map(people.map((s) => [s.id, s.displayName])));
    }
    return this.hub.join(
      {
        workspaceId: p.workspaceId,
        userId: p.userId,
        name: me.displayName,
        figure: codes.get(p.userId) ?? null,
        sessionId: p.sessionId,
      },
      q,
    );
  }

  /* ---------- me: rules + blocks (REQ-8) ---------- */

  async me(p: AuthPrincipal): Promise<CityMe> {
    const [rule, rows] = await Promise.all([
      scoped(this.rules, p.workspaceId)
        .findOne({ userId: oid(p.userId) })
        .lean<CityRulesDoc>(),
      scoped(this.blocks, p.workspaceId)
        .find({ userId: oid(p.userId) })
        .sort({ createdAt: -1, _id: -1 })
        .lean<CityBlockDoc[]>(),
    ]);
    const people = await this.students.byIds(
      p.workspaceId,
      rows.map((r) => String(r.blockedId)),
    );
    const names = new Map(people.map((s) => [s.id, s.displayName]));
    const blocks: CityBlock[] = rows.flatMap((r) => {
      const name = names.get(String(r.blockedId));
      return name ? [{ userId: String(r.blockedId), name, at: r.createdAt.toISOString() }] : [];
    });
    return { rulesAccepted: rule !== null, blocks };
  }

  async acceptRules(p: AuthPrincipal): Promise<CityMe> {
    const scope = scoped(this.rules, p.workspaceId);
    if (!(await scope.exists({ userId: oid(p.userId) })))
      await once(scope.create({ userId: oid(p.userId), acceptedAt: this.clock.now() }));
    this.log.log({ action: 'city.rules', result: 'accepted' });
    return this.me(p);
  }

  private async requireRules(p: AuthPrincipal): Promise<void> {
    const rule = await scoped(this.rules, p.workspaceId).exists({ userId: oid(p.userId) });
    if (!rule)
      throw new AppError(409, CITY_ERROR_CODES.RULES, 'Hãy đọc "Quy tắc trò chuyện" trước.');
  }

  async block(p: AuthPrincipal, userId: string): Promise<CityMe> {
    if (userId === p.userId) throw notFound();
    const target = await this.student(p.workspaceId, userId);
    const scope = scoped(this.blocks, p.workspaceId);
    const pair = { userId: oid(p.userId), blockedId: oid(target.id) };
    if (!(await scope.exists(pair))) await once(scope.create(pair));
    // AC-8.6: a chat or a pending invitation with that HV ends
    this.hub.endWith(p.workspaceId, p.userId, target.id);
    this.log.log({ action: 'city.block', result: 'ok' });
    return this.me(p);
  }

  async unblock(p: AuthPrincipal, userId: string): Promise<CityMe> {
    if (!Types.ObjectId.isValid(userId)) throw notFound();
    const res = await scoped(this.blocks, p.workspaceId).deleteOne({
      userId: oid(p.userId),
      blockedId: oid(userId),
    });
    if (!res.deletedCount) throw notFound();
    this.log.log({ action: 'city.unblock', result: 'ok' });
    return this.me(p);
  }

  /** Who blocked `userId` (they must not get that HV's messages / invitations — AC-8.4). */
  private async blockersOf(workspaceId: string, userId: string): Promise<Set<string>> {
    const rows = await scoped(this.blocks, workspaceId)
      .find({ blockedId: oid(userId) })
      .select({ userId: 1 })
      .lean<CityBlockDoc[]>();
    return new Set(rows.map((r) => String(r.userId)));
  }

  /* ---------- "Kênh chung" (REQ-4, REQ-5) ---------- */

  /** AC-4.3: the 50 latest of the last 24 h, oldest first, without the senders the caller blocked; current names. */
  async channel(p: AuthPrincipal): Promise<{ messages: CityChannelMessage[]; now: string }> {
    const now = this.clock.now();
    const blocked = await scoped(this.blocks, p.workspaceId)
      .find({ userId: oid(p.userId) })
      .select({ blockedId: 1 })
      .lean<CityBlockDoc[]>();
    const rows = await scoped(this.messages, p.workspaceId)
      .find({
        sentAt: { $gt: new Date(now.getTime() - DAY_MS), $lte: now },
        userId: { $nin: blocked.map((b) => b.blockedId) },
      })
      .sort({ sentAt: -1, _id: -1 })
      .limit(CHANNEL_LIMIT)
      .lean<CityMessageDoc[]>();
    const people = await this.students.byIds(p.workspaceId, [
      ...new Set(rows.map((r) => String(r.userId))),
    ]);
    const names = new Map(people.map((s) => [s.id, s.displayName]));
    const messages = rows.reverse().flatMap((r) => {
      const name = names.get(String(r.userId));
      return name ? [this.messageDto(r, name)] : [];
    });
    return { messages, now: now.toISOString() };
  }

  private messageDto(r: CityMessageDoc, name: string): CityChannelMessage {
    return {
      id: String(r._id),
      userId: String(r.userId),
      name,
      text: r.text,
      at: r.sentAt.toISOString(),
    };
  }

  /** Length, filter, rate (AC-5.2 – AC-5.4); the text as it will be shown to everybody. */
  private prepare(
    workspaceId: string,
    userId: string,
    raw: string,
    channel: 'channel' | 'private',
  ): { text: string; filtered: boolean } {
    const parsed = cityTextSchema.safeParse(raw);
    if (!parsed.success) {
      this.log.log({ action: 'city.message', result: 'refused', reason: 'length', channel });
      throw new AppError(
        400,
        CITY_ERROR_CODES.MESSAGE_INVALID,
        'Tin nhắn phải có từ 1 đến 200 ký tự.',
      );
    }
    this.hub.checkRate(workspaceId, userId);
    return filterMessage(parsed.data);
  }

  async postChannel(
    p: AuthPrincipal,
    cid: string,
    raw: string,
  ): Promise<{ message: CityChannelMessage; filtered: boolean }> {
    await this.requireRules(p);
    const player = this.hub.player(p.workspaceId, p.userId, cid);
    const { text, filtered } = this.prepare(p.workspaceId, p.userId, raw, 'channel');
    const doc = await scoped(this.messages, p.workspaceId).create({
      userId: oid(p.userId),
      text,
      sentAt: this.clock.now(),
    });
    this.hub.commitRate(p.userId);
    const message = this.messageDto(
      {
        _id: doc._id,
        workspaceId: doc.workspaceId,
        userId: doc.userId,
        text: doc.text,
        sentAt: doc.sentAt,
        createdAt: doc.createdAt,
      },
      player.name,
    );
    const exclude = await this.blockersOf(p.workspaceId, p.userId);
    this.hub.channel(p.workspaceId, { type: 'channel', message }, exclude);
    this.log.log({
      action: 'city.message',
      result: 'ok',
      channel: 'channel',
      length: visibleLength(text),
      filtered,
    });
    return { message, filtered };
  }

  /* ---------- invitations and private chat (REQ-6, REQ-7) ---------- */

  async invite(
    p: AuthPrincipal,
    cid: string,
    to: string,
  ): Promise<{ inviteId: string; expiresIn: number }> {
    await this.requireRules(p);
    this.hub.player(p.workspaceId, p.userId, cid);
    let blockedByTarget = false;
    if (!to.startsWith('bot-')) {
      if (!this.hub.isIn(p.workspaceId, to)) {
        // AC-10.3: an HV of another workspace or nobody = 404; an HV of this workspace who left = "đã rời thành phố"
        await this.student(p.workspaceId, to);
        throw new AppError(409, CITY_ERROR_CODES.LEFT, 'Người này đã rời thành phố.');
      }
      blockedByTarget = await scoped(this.blocks, p.workspaceId)
        .exists({ userId: oid(to), blockedId: oid(p.userId) })
        .then((r) => r !== null);
      const iBlocked = await scoped(this.blocks, p.workspaceId).exists({
        userId: oid(p.userId),
        blockedId: oid(to),
      });
      if (iBlocked) throw notFound();
    } else if (!this.hub.isIn(p.workspaceId, to)) throw notFound();
    return this.hub.invite(p.workspaceId, p.userId, cid, to, blockedByTarget);
  }

  async chatSend(
    p: AuthPrincipal,
    cid: string,
    raw: string,
  ): Promise<{ at: string; filtered: boolean; text: string }> {
    const partner = this.hub.partnerOf(p.workspaceId, p.userId, cid);
    void partner;
    const { text, filtered } = this.prepare(p.workspaceId, p.userId, raw, 'private');
    const { at } = this.hub.chatSend(p.workspaceId, p.userId, cid, text);
    this.hub.commitRate(p.userId);
    this.log.log({
      action: 'city.message',
      result: 'ok',
      channel: 'private',
      length: visibleLength(text),
      filtered,
    });
    return { at, filtered, text };
  }

  /* ---------- delete (AC-10.6) ---------- */

  /** Called when an HV is deleted (001 → 003 `onStudentDeleted`): gone from the city, messages, blocks and rules. */
  async purge(workspaceId: string, userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(userId) || !Types.ObjectId.isValid(workspaceId)) return;
    this.hub.evict(workspaceId, userId, 'deleted');
    const uid = oid(userId);
    await scoped(this.messages, workspaceId).deleteMany({ userId: uid });
    await scoped(this.blocks, workspaceId).deleteMany({
      $or: [{ userId: uid }, { blockedId: uid }],
    });
    await scoped(this.rules, workspaceId).deleteMany({ userId: uid });
    this.hub.purged(workspaceId, userId);
    this.log.log({ action: 'city.purge', result: 'ok' });
  }
}
