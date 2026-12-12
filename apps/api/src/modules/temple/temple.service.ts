import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  GAME_ERROR_CODES,
  TEMPLE_ERROR_CODES,
  TEMPLE_MESSAGES,
  TEMPLE_RULES,
  type TempleAdminList,
  type TempleMyPrayers,
  type TempleOfferingResponse,
  type TemplePrayer,
  type TempleReadResponse,
  type TempleState,
  foldSearch,
  prayerLength,
  templeAdminQuerySchema,
  templeMyPrayersQuerySchema,
  templeOfferingRequestSchema,
  templePrayerRequestSchema,
  templeReadBodySchema,
  vnDayKey,
} from '@sat/shared';
import { type Model, Types } from 'mongoose';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CLOCK, type Clock } from '../../common/ports/index.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { parse } from '../../common/validation/parse.js';
import { AppError } from '../../errors.js';
import { StudentDirectory } from '../accounts/student-directory.js';
import { WalletService } from '../game/wallet.service.js';
import { MissionsService } from '../missions/missions.service.js';
import {
  TEMPLE_PRAYER_DAY_MODEL,
  TEMPLE_PRAYER_MODEL,
  type TemplePrayerDayDoc,
  type TemplePrayerDoc,
} from './temple.model.js';

const oid = (id: string): Types.ObjectId => new Types.ObjectId(id);
const escapeRegex = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isDup = (err: unknown): boolean => (err as { code?: number }).code === 11000;

const OPEN_SOURCES = ['map', 'list', 'link', 'guide'] as const;

/**
 * 024 Chùa — the stored side: S32's state, prayers (REQ-7, REQ-8), offerings on the 017 wallet (REQ-9, REQ-10) and the
 * GV's T29 table (REQ-12, REQ-13). Everything is `scoped()` to the caller's workspace; an HV only ever reads their own
 * prayers and offerings; the GV routes never read a wallet (AC-14.2). Logs carry ids and lengths, never prayer text.
 */
@Injectable()
export class TempleService {
  private readonly log = new Logger('temple');

  constructor(
    @InjectModel(TEMPLE_PRAYER_MODEL) private readonly prayers: Model<TemplePrayerDoc>,
    @InjectModel(TEMPLE_PRAYER_DAY_MODEL) private readonly days: Model<TemplePrayerDayDoc>,
    private readonly wallet: WalletService,
    private readonly students: StudentDirectory,
    private readonly missions: MissionsService,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  private async todayCount(p: AuthPrincipal, day: string): Promise<number> {
    const row = await scoped(this.days, p.workspaceId)
      .findOne({ userId: oid(p.userId), day })
      .lean<TemplePrayerDayDoc>();
    return row?.count ?? 0;
  }

  private view(d: Pick<TemplePrayerDoc, '_id' | 'at' | 'text'>): TemplePrayer {
    return { id: String(d._id), at: d.at.toISOString(), text: d.text };
  }

  /* ---------- HV: S32 ---------- */

  /** `GET /api/temple` (AC-1.1, AC-7.1, AC-9.1); `source` only for the log (NFR-10). */
  async state(p: AuthPrincipal, query: Record<string, unknown>): Promise<TempleState> {
    const now = this.clock.now();
    const day = vnDayKey(now);
    await this.wallet.flushPending(p.workspaceId, p.userId);
    const wallet = await this.wallet.ensure(p.workspaceId, p.userId);
    const source = OPEN_SOURCES.find((s) => s === query.source) ?? 'link';
    this.log.log({ action: 'temple.open', source, result: 'ok' });
    return {
      now: now.toISOString(),
      day,
      balance: wallet.balance,
      offered: wallet.offered ?? 0,
      prayersToday: await this.todayCount(p, day),
    };
  }

  /** `POST /api/temple/prayers` (AC-7.2, AC-7.6, AC-8.1, AC-8.2). */
  async postPrayer(
    p: AuthPrincipal,
    body: unknown,
  ): Promise<{ prayer: TemplePrayer; today: number }> {
    const req = parse(templePrayerRequestSchema, body);
    const uid = oid(p.userId);
    const scope = scoped(this.prayers, p.workspaceId);
    const at = this.clock.now();
    const day = vnDayKey(at);
    const replay = async (): Promise<{ prayer: TemplePrayer; today: number } | null> => {
      const found = await scope
        .findOne({ userId: uid, requestId: req.requestId })
        .lean<TemplePrayerDoc>();
      return found ? { prayer: this.view(found), today: await this.todayCount(p, day) } : null;
    };
    const known = await replay();
    if (known) {
      this.log.log({ action: 'temple.prayer', length: prayerLength(req.text), result: 'replayed' });
      return known;
    }
    // the day's counter, conditional on < 10: the 11th prayer finds no row to bump and its upsert hits the unique index
    const ws = oid(p.workspaceId);
    try {
      await this.days.updateOne(
        { workspaceId: ws, userId: uid, day, count: { $lt: TEMPLE_RULES.prayersPerDay } },
        { $inc: { count: 1 } },
        { upsert: true },
      );
    } catch (err) {
      if (!isDup(err)) throw err;
      this.log.warn({ action: 'temple.prayer', length: prayerLength(req.text), result: 'limit' });
      throw new AppError(409, TEMPLE_ERROR_CODES.PRAYER_LIMIT, TEMPLE_MESSAGES.prayerLimit, {
        today: TEMPLE_RULES.prayersPerDay,
      });
    }
    try {
      const doc = (await scope.create({
        userId: uid,
        requestId: req.requestId,
        text: req.text,
        searchKey: foldSearch(req.text),
        day,
        at,
        read: false,
      })) as unknown as TemplePrayerDoc;
      this.log.log({ action: 'temple.prayer', length: prayerLength(req.text), result: 'ok' });
      // 023 V26-89: "Cầu nguyện (và cúng dường) ở Chùa"
      await this.missions.record(p.workspaceId, p.userId, { kind: 'prayer' });
      return { prayer: this.view(doc), today: await this.todayCount(p, day) };
    } catch (err) {
      if (!isDup(err)) throw err;
      // the same submission raced in twice: one prayer, the second count given back
      await this.days.updateOne(
        { workspaceId: ws, userId: uid, day, count: { $gt: 0 } },
        { $inc: { count: -1 } },
      );
      const again = await replay();
      if (!again) throw err;
      return again;
    }
  }

  /** `GET /api/temple/prayers?before=` — "Lời cầu nguyện của tôi" (AC-8.4, AC-8.5). */
  async myPrayers(p: AuthPrincipal, query: unknown): Promise<TempleMyPrayers> {
    const q = parse(templeMyPrayersQuerySchema, query);
    const filter: Record<string, unknown> = { userId: oid(p.userId) };
    if (q.before) {
      const [ms, id] = q.before.split('_');
      const at = new Date(Number(ms));
      if (!id || !Types.ObjectId.isValid(id) || Number.isNaN(at.getTime())) throw notFound();
      filter.$or = [{ at: { $lt: at } }, { at, _id: { $lt: oid(id) } }];
    }
    const rows = await scoped(this.prayers, p.workspaceId)
      .find(filter)
      .sort({ at: -1, _id: -1 })
      .limit(TEMPLE_RULES.page + 1)
      .select({ at: 1, text: 1 })
      .lean<TemplePrayerDoc[]>();
    const page = rows.slice(0, TEMPLE_RULES.page);
    const last = page.at(-1);
    return {
      items: page.map((d) => this.view(d)),
      nextCursor:
        rows.length > TEMPLE_RULES.page && last ? `${last.at.getTime()}_${String(last._id)}` : null,
    };
  }

  /** `POST /api/temple/offerings` (AC-9.5, AC-10.1 – AC-10.5). */
  async offer(p: AuthPrincipal, body: unknown): Promise<TempleOfferingResponse> {
    const req = parse(templeOfferingRequestSchema, body);
    const out = await this.wallet.offering(p.workspaceId, p.userId, {
      requestId: req.requestId,
      amount: req.amount,
      at: this.clock.now(),
    });
    if (!out.ok) {
      this.log.warn({ action: 'temple.offering', amount: req.amount, result: 'insufficient' });
      throw new AppError(
        409,
        GAME_ERROR_CODES.INSUFFICIENT_COINS,
        TEMPLE_MESSAGES.insufficient(req.amount),
        { balance: out.balance },
      );
    }
    this.log.log({
      action: 'temple.offering',
      amount: req.amount,
      result: out.replayed ? 'replayed' : 'ok',
    });
    if (!out.replayed) await this.missions.record(p.workspaceId, p.userId, { kind: 'offering' });
    return { amount: req.amount, balance: out.balance, offered: out.offered };
  }

  /* ---------- GV: T29 ---------- */

  /** HVs that still exist and have at least one prayer, by name (AC-13.2, AC-14.6). */
  private async authors(workspaceId: string): Promise<{ id: string; name: string }[]> {
    // scoped() has no distinct: the workspace is named in the filter
    const ids = (await this.prayers.distinct('userId', {
      workspaceId: oid(workspaceId),
    })) as Types.ObjectId[];
    const found = await this.students.byIds(
      workspaceId,
      ids.map((i) => String(i)),
    );
    const collator = new Intl.Collator('vi');
    return found
      .map((s) => ({ id: s.id, name: s.displayName }))
      .sort((a, b) => collator.compare(a.name, b.name) || a.id.localeCompare(b.id));
  }

  /** `GET /api/temple-prayers` (AC-12.1 – AC-12.6, AC-13.1 – AC-13.5). */
  async list(p: AuthPrincipal, query: unknown): Promise<TempleAdminList> {
    const q = parse(templeAdminQuerySchema, query);
    const scope = scoped(this.prayers, p.workspaceId);
    const students = await this.authors(p.workspaceId);
    const names = new Map(students.map((s) => [s.id, s.name]));
    const existing = { userId: { $in: students.map((s) => oid(s.id)) } };
    const filter: Record<string, unknown> = { ...existing };
    const and: Record<string, unknown>[] = [];
    const folded = foldSearch(q.q ?? '');
    if (folded) {
      const re = { $regex: escapeRegex(folded) };
      const byName = students
        .filter((s) => foldSearch(s.name).includes(folded))
        .map((s) => oid(s.id));
      and.push({ $or: [{ searchKey: re }, { userId: { $in: byName } }] });
    }
    if (q.student) and.push({ userId: oid(q.student) });
    // AC-13.4: a start after the end filters by neither date
    if (!(q.from && q.to && q.from > q.to)) {
      const day: Record<string, string> = {};
      if (q.from) day.$gte = q.from;
      if (q.to) day.$lte = q.to;
      if (Object.keys(day).length) and.push({ day });
    }
    if (and.length) filter.$and = and;
    const limit = TEMPLE_RULES.page;
    const [total, workspaceTotal, unread, rows] = await Promise.all([
      scope.count(filter),
      scope.count(existing),
      scope.count({ ...existing, read: false }),
      scope
        .find(filter)
        .sort({ at: -1, _id: -1 })
        .skip((q.page - 1) * limit)
        .limit(limit)
        .lean<TemplePrayerDoc[]>(),
    ]);
    this.log.log({ action: 'temple.admin.list', page: q.page, result: 'ok' });
    return {
      items: rows.map((d) => ({
        id: String(d._id),
        at: d.at.toISOString(),
        studentId: String(d.userId),
        studentName: names.get(String(d.userId)) ?? '',
        text: d.text,
        read: d.read,
      })),
      page: q.page,
      limit,
      total,
      workspaceTotal,
      unread,
      students,
    };
  }

  /** `PATCH /api/temple-prayers/:id` — "Đánh dấu đã đọc" / "Đánh dấu chưa đọc" (AC-13.6). */
  async markRead(p: AuthPrincipal, id: string, body: unknown): Promise<TempleReadResponse> {
    if (!Types.ObjectId.isValid(id)) throw notFound();
    const { read } = parse(templeReadBodySchema, body);
    const scope = scoped(this.prayers, p.workspaceId);
    const res = await scope.updateOne({ _id: oid(id) }, { $set: { read } });
    if (!res.matchedCount) throw notFound();
    const students = await this.authors(p.workspaceId);
    const unread = await scope.count({
      userId: { $in: students.map((s) => oid(s.id)) },
      read: false,
    });
    this.log.log({ action: 'temple.admin.read', read, result: 'ok' });
    return { id, read, unread };
  }
}
