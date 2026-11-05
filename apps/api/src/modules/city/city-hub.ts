import {
  Inject,
  Injectable,
  Logger,
  type MessageEvent,
  type OnModuleDestroy,
} from '@nestjs/common';
import {
  buildWalkGrid,
  CITY_ERROR_CODES,
  CITY_ITEM_IDS,
  type CityEvent,
  type CityPlayer,
  type CityPoint,
  type CityStreamQuery,
  findPath,
  ITEM_PLANS,
  isWalkable,
  METRE,
  NEAR_UNITS,
  nearestWalkable,
  positionAt,
  SPAWN,
  WALK_EDGE,
  WALK_SPEED,
  type WalkGrid,
} from '@sat/shared';
import { randomUUID } from 'node:crypto';
import { Observable, type Subscriber } from 'rxjs';
import { AppError } from '../../errors.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { CLOCK, type Clock } from '../../common/ports/index.js';

/** Heartbeat: devices beat every 3 s; 9 s without one removes the player (AC-1.5, AC-10.5). */
const BEAT_TIMEOUT_MS = 9000;
/** A closed stream keeps the player this long so a short drop keeps a private chat (AC-9.5). */
const GRACE_MS = 9000;
/** Invitations expire after 30 s (AC-6.5). */
const INVITE_MS = 30_000;
/** Rate limit (AC-5.4): 1 message / s and 20 / 60 s, both channels together. */
const MIN_GAP_MS = 1000;
const WINDOW_MS = 60_000;
const WINDOW_MAX = 20;
/** Room for the network: the server's simulated positions trail the devices by a round trip. */
const NEAR_SLACK = 0.5 * METRE;

/** Monotonic time for liveness, walking and timers — the dev clock (business time) can jump. */
const mono = (): number => performance.now();

interface Invite {
  id: string;
  from: string;
  to: string;
  /** Not delivered: the invitee blocked the inviter (AC-8.5). */
  silent: boolean;
  timer: NodeJS.Timeout;
}

interface Chat {
  id: string;
  a: string;
  b: string;
}

interface Player {
  id: string;
  name: string;
  figure: string | null;
  mode: '3d' | '2d';
  path: CityPoint[];
  startedAt: number;
  cid: string;
  tab: string;
  out: Subscriber<MessageEvent> | null;
  lastBeat: number;
  grace: NodeJS.Timeout | null;
  invite: Invite | null;
  chat: Chat | null;
  bot: { wander: NodeJS.Timeout | null; reply: boolean } | null;
}

interface City {
  players: Map<string, Player>;
  invites: Map<string, Invite>;
}

export interface JoinInfo {
  workspaceId: string;
  userId: string;
  name: string;
  figure: string | null;
}

/**
 * 020's live city (ADR-0013): per workspace, who is in S26, where they walk (paths found here on the shared walk grid at
 * the shared speed — devices only name targets, NFR-5), invitations and private chats (relayed, never stored, AC-7.8).
 * In memory of this API process.
 */
@Injectable()
export class CityHub implements OnModuleDestroy {
  private readonly log = new Logger('city');
  private readonly cities = new Map<string, City>();
  private readonly grid: WalkGrid = buildWalkGrid();
  private readonly sent = new Map<string, number[]>();
  private readonly sweeper: NodeJS.Timeout;

  constructor(@Inject(CLOCK) private readonly clock: Clock) {
    this.sweeper = setInterval(() => this.sweep(), 1000);
    this.sweeper.unref();
  }

  onModuleDestroy(): void {
    clearInterval(this.sweeper);
    for (const [ws, city] of this.cities)
      for (const p of [...city.players.values()]) this.remove(ws, p, 'shutdown');
  }

  private city(workspaceId: string): City {
    let c = this.cities.get(workspaceId);
    if (!c) {
      c = { players: new Map(), invites: new Map() };
      this.cities.set(workspaceId, c);
    }
    return c;
  }

  private note(action: string, fields: Record<string, unknown> = {}): void {
    this.log.log({ action: `city.${action}`, ...fields });
  }

  /* ---------- events ---------- */

  private send(p: Player, event: CityEvent): void {
    p.out?.next({ type: event.type, data: event });
  }

  private others(workspaceId: string, exceptId: string): Player[] {
    return [...this.city(workspaceId).players.values()].filter((p) => p.id !== exceptId);
  }

  private broadcast(workspaceId: string, exceptId: string | null, event: CityEvent): void {
    for (const p of this.city(workspaceId).players.values())
      if (p.id !== exceptId) this.send(p, event);
  }

  dto(p: Player): CityPlayer {
    return {
      id: p.id,
      name: p.name,
      figure: p.figure,
      mode: p.mode,
      walk: { path: p.path, elapsed: Math.round(mono() - p.startedAt) },
      busy: this.busy(p),
    };
  }

  private busy(p: Player): boolean {
    return p.chat !== null || (p.invite !== null && !(p.invite.silent && p.invite.to === p.id));
  }

  private where(p: Player): CityPoint {
    const at = positionAt(p.path, mono() - p.startedAt);
    return { x: at.x, z: at.z };
  }

  /* ---------- presence (REQ-1, REQ-9) ---------- */

  /** AC-1.3, AC-12.2 (019): a fresh player starts at the plaza or at a door point; a resume at its spot if reachable. */
  private startPoint(q: CityStreamQuery, prev: Player | null): CityPoint {
    if (q.mode === '2d') return { ...SPAWN };
    if (q.x === undefined || q.z === undefined) return prev ? this.where(prev) : { ...SPAWN };
    const asked = { x: q.x, z: q.z };
    if (prev) {
      // AC-9.3: back after a drop — the device's spot, if walkable and reachable in the time away
      const cur = this.where(prev);
      const away = (mono() - prev.lastBeat) / 1000 + 2;
      if (
        isWalkable(this.grid, asked.x, asked.z) &&
        Math.hypot(asked.x - cur.x, asked.z - cur.z) <= WALK_SPEED * away
      )
        return asked;
      return cur;
    }
    const allowed = [SPAWN, ...CITY_ITEM_IDS.map((id) => ITEM_PLANS[id].door)];
    return allowed.find((a) => Math.hypot(a.x - asked.x, a.z - asked.z) < 0.3) ?? { ...SPAWN };
  }

  /** `GET /api/city/stream`: joins (or resumes / takes over) and returns the event stream of this device. */
  join(info: JoinInfo, q: CityStreamQuery): Observable<MessageEvent> {
    return new Observable<MessageEvent>((out) => {
      const city = this.city(info.workspaceId);
      const prev = city.players.get(info.userId) ?? null;
      const cid = randomUUID();
      let p: Player;
      if (prev && !prev.bot) {
        const resume = prev.out === null && prev.tab === q.tab;
        if (prev.out && prev.tab !== q.tab) {
          // AC-1.7: another tab or device takes the place; the old one is told and its chat / invitation end
          this.send(prev, { type: 'replaced' });
          const old = prev.out;
          prev.out = null;
          old.complete();
          this.endInvite(info.workspaceId, prev, 'cancelled');
          this.endChat(info.workspaceId, prev);
          this.note('replace', { result: 'ok' });
        }
        if (prev.grace) clearTimeout(prev.grace);
        prev.grace = null;
        const at = this.startPoint(q, prev);
        prev.path = [at];
        prev.startedAt = mono();
        prev.mode = q.mode;
        prev.cid = cid;
        prev.tab = q.tab;
        prev.out = out;
        prev.lastBeat = mono();
        prev.name = info.name;
        prev.figure = info.figure;
        p = prev;
        this.broadcast(info.workspaceId, p.id, {
          type: 'move',
          id: p.id,
          walk: { path: p.path, elapsed: 0 },
        });
        this.note(resume ? 'resume' : 'rejoin', { result: 'ok', mode: q.mode });
      } else {
        const at = this.startPoint(q, null);
        p = {
          id: info.userId,
          name: info.name,
          figure: info.figure,
          mode: q.mode,
          path: [at],
          startedAt: mono(),
          cid,
          tab: q.tab,
          out,
          lastBeat: mono(),
          grace: null,
          invite: null,
          chat: null,
          bot: null,
        };
        city.players.set(p.id, p);
        this.broadcast(info.workspaceId, p.id, { type: 'join', player: this.dto(p) });
        this.note('join', { result: 'ok', mode: q.mode, online: city.players.size });
      }
      this.send(p, {
        type: 'hello',
        cid,
        me: p.id,
        now: this.clock.now().getTime(),
        you: this.dto(p),
        players: this.others(info.workspaceId, p.id).map((o) => this.dto(o)),
      });
      const tick = setInterval(
        () => out.next({ type: 'tick', data: { type: 'tick', now: this.clock.now().getTime() } }),
        1000,
      );
      return () => {
        clearInterval(tick);
        // the stream closed: keep the player for a short grace unless it was replaced or removed meanwhile
        const cur = this.city(info.workspaceId).players.get(info.userId);
        if (!cur || cur.cid !== cid) return;
        cur.out = null;
        cur.grace = setTimeout(() => this.remove(info.workspaceId, cur, 'dropped'), GRACE_MS);
        cur.grace.unref();
      };
    });
  }

  /** The player of this device, or an error (another tab took over — AC-1.7; not in the city). */
  player(workspaceId: string, userId: string, cid: string): Player {
    const p = this.city(workspaceId).players.get(userId);
    if (!p) throw new AppError(409, CITY_ERROR_CODES.NOT_IN_CITY, 'Bạn chưa ở trong thành phố.');
    if (p.cid !== cid)
      throw new AppError(
        409,
        CITY_ERROR_CODES.REPLACED,
        'Bạn đang ở thành phố trên một thẻ hoặc thiết bị khác.',
      );
    return p;
  }

  beat(workspaceId: string, userId: string, cid: string): void {
    this.player(workspaceId, userId, cid).lastBeat = mono();
  }

  /** AC-1.4: left through the app — gone at once. */
  leave(workspaceId: string, userId: string, cid: string): void {
    const p = this.city(workspaceId).players.get(userId);
    if (!p || p.cid !== cid) return;
    this.remove(workspaceId, p, 'left');
  }

  /** AC-10.5, AC-10.6: a locked or deleted HV is removed. */
  evict(workspaceId: string, userId: string, reason: 'locked' | 'deleted'): void {
    const p = this.city(workspaceId).players.get(userId);
    if (p) this.remove(workspaceId, p, reason);
  }

  private remove(workspaceId: string, p: Player, reason: string): void {
    const city = this.city(workspaceId);
    if (city.players.get(p.id) !== p) return;
    if (p.grace) clearTimeout(p.grace);
    if (p.bot?.wander) clearInterval(p.bot.wander);
    this.endInvite(workspaceId, p, 'cancelled');
    this.endChat(workspaceId, p);
    city.players.delete(p.id);
    const out = p.out;
    p.out = null;
    out?.complete();
    this.broadcast(workspaceId, null, { type: 'leave', id: p.id });
    this.note('leave', { result: reason, online: city.players.size });
  }

  private sweep(): void {
    const now = mono();
    for (const [ws, city] of this.cities)
      for (const p of [...city.players.values()])
        if (!p.bot && p.out && now - p.lastBeat > BEAT_TIMEOUT_MS) this.remove(ws, p, 'timeout');
  }

  /** Dev / test: closes the HV's open stream as a broken network would (the grace of AC-9.5 starts). */
  drop(workspaceId: string, userId: string): boolean {
    const p = this.city(workspaceId).players.get(userId);
    const out = p?.out;
    if (!out) return false;
    out.complete();
    return true;
  }

  /** Real HVs (no bots) in the city of every workspace — for the account check (AC-10.5, AC-10.6). */
  people(): Map<string, string[]> {
    const out = new Map<string, string[]>();
    for (const [ws, city] of this.cities) {
      const ids = [...city.players.values()].filter((p) => !p.bot).map((p) => p.id);
      if (ids.length) out.set(ws, ids);
    }
    return out;
  }

  online(workspaceId: string): string[] {
    return [...this.city(workspaceId).players.keys()];
  }

  isIn(workspaceId: string, userId: string): boolean {
    return this.city(workspaceId).players.has(userId);
  }

  /* ---------- movement (REQ-2) ---------- */

  /** A walk to `to` (or a stop): the path is found here from the server's own position (NFR-5). */
  move(workspaceId: string, userId: string, cid: string, to: CityPoint | null): void {
    const p = this.player(workspaceId, userId, cid);
    if (p.mode === '2d') return;
    const from = nearestWalkable(this.grid, ...this.xz(this.where(p)));
    const path = to
      ? findPath(this.grid, from, nearestWalkable(this.grid, to.x, to.z)).points
      : [from];
    p.path = path.length ? path : [from];
    p.startedAt = mono();
    this.broadcast(workspaceId, p.id, {
      type: 'move',
      id: p.id,
      walk: { path: p.path, elapsed: 0 },
    });
  }

  private xz(p: CityPoint): [number, number] {
    return [p.x, p.z];
  }

  private near(a: Player, b: Player): boolean {
    const pa = this.where(a);
    const pb = this.where(b);
    return Math.hypot(pa.x - pb.x, pa.z - pb.z) <= NEAR_UNITS + NEAR_SLACK;
  }

  /* ---------- rate limit (AC-5.4) ---------- */

  /** Throws `CITY_RATE_LIMITED` with the seconds to wait; a refused message is not counted. */
  checkRate(userId: string): void {
    const now = mono();
    const list = (this.sent.get(userId) ?? []).filter((t) => now - t < WINDOW_MS);
    this.sent.set(userId, list);
    const last = list[list.length - 1];
    let wait = 0;
    if (last !== undefined && now - last < MIN_GAP_MS) wait = MIN_GAP_MS - (now - last);
    if (list.length >= WINDOW_MAX) wait = Math.max(wait, (list[0] ?? now) + WINDOW_MS - now);
    if (wait > 0) {
      const seconds = Math.max(1, Math.ceil(wait / 1000));
      this.note('message', { result: 'refused', reason: 'rate' });
      throw new AppError(
        429,
        CITY_ERROR_CODES.RATE_LIMITED,
        `Bạn gửi tin nhắn quá nhanh. Vui lòng chờ ${seconds} giây.`,
        {
          waitSeconds: seconds,
        },
      );
    }
  }

  commitRate(userId: string): void {
    const list = this.sent.get(userId) ?? [];
    list.push(mono());
    this.sent.set(userId, list);
  }

  /* ---------- channel fan-out (REQ-4) ---------- */

  channel(workspaceId: string, event: CityEvent, exclude: ReadonlySet<string>): void {
    for (const p of this.city(workspaceId).players.values())
      if (!exclude.has(p.id)) this.send(p, event);
  }

  purged(workspaceId: string, userId: string): void {
    this.broadcast(workspaceId, null, { type: 'purged', userId });
  }

  /* ---------- invitations (REQ-6) ---------- */

  invite(
    workspaceId: string,
    userId: string,
    cid: string,
    toId: string,
    blockedByTarget: boolean,
  ): { inviteId: string; expiresIn: number } {
    const city = this.city(workspaceId);
    const from = this.player(workspaceId, userId, cid);
    const to = city.players.get(toId);
    const refuse = (code: string, reason: string, message: string) => {
      this.note('invite', { result: 'refused', reason });
      return new AppError(409, code, message);
    };
    if (!to || to.id === from.id)
      throw refuse(CITY_ERROR_CODES.LEFT, 'left', 'Người này đã rời thành phố.');
    if (this.busy(from) || from.invite)
      throw refuse(CITY_ERROR_CODES.BUSY, 'self-busy', 'Bạn đang bận.');
    if (this.busy(to) || (to.invite && !to.invite.silent))
      throw refuse(CITY_ERROR_CODES.BUSY, 'busy', 'Người này đang bận.');
    if (from.mode === '3d' && !this.near(from, to))
      throw refuse(CITY_ERROR_CODES.TOO_FAR, 'far', 'Hãy đến gần hơn để trò chuyện.');
    const id = randomUUID();
    const invite: Invite = {
      id,
      from: from.id,
      to: to.id,
      silent: blockedByTarget,
      timer: setTimeout(() => this.closeInvite(workspaceId, id, 'expired'), INVITE_MS),
    };
    invite.timer.unref();
    city.invites.set(id, invite);
    from.invite = invite;
    if (!invite.silent) {
      to.invite = invite;
      this.send(to, {
        type: 'invite',
        inviteId: id,
        from: { id: from.id, name: from.name },
        expiresIn: INVITE_MS,
      });
      this.busyChanged(workspaceId, to);
      if (to.bot?.reply) setTimeout(() => this.botAccept(workspaceId, to, id), 1000).unref();
    }
    this.busyChanged(workspaceId, from);
    this.note('invite', { result: 'sent', silent: invite.silent });
    return { inviteId: id, expiresIn: INVITE_MS };
  }

  private busyChanged(workspaceId: string, p: Player): void {
    this.broadcast(workspaceId, p.id, { type: 'busy', id: p.id, busy: this.busy(p) });
  }

  /** Closes an invitation for both sides; `notify` = the side told (the other one acted or nobody did). */
  private closeInvite(
    workspaceId: string,
    inviteId: string,
    reason: 'declined' | 'expired' | 'cancelled',
    by?: string,
  ): void {
    const city = this.city(workspaceId);
    const inv = city.invites.get(inviteId);
    if (!inv) return;
    clearTimeout(inv.timer);
    city.invites.delete(inviteId);
    const from = city.players.get(inv.from);
    const to = city.players.get(inv.to);
    if (from?.invite === inv) from.invite = null;
    if (to?.invite === inv) to.invite = null;
    const event = (name: string): CityEvent => ({ type: 'inviteClosed', inviteId, reason, name });
    if (reason === 'expired') {
      if (from) this.send(from, event(to?.name ?? ''));
      if (to && !inv.silent) this.send(to, event(from?.name ?? ''));
    } else if (reason === 'declined') {
      if (from) this.send(from, event(to?.name ?? ''));
    } else {
      // cancelled by one side (or that side left): tell the other
      if (by !== inv.from && from) this.send(from, event(to?.name ?? ''));
      if (by !== inv.to && to && !inv.silent) this.send(to, event(from?.name ?? ''));
    }
    if (from) this.busyChanged(workspaceId, from);
    if (to && !inv.silent) this.busyChanged(workspaceId, to);
    this.note('invite', { result: reason });
  }

  private endInvite(workspaceId: string, p: Player, reason: 'cancelled'): void {
    if (p.invite) this.closeInvite(workspaceId, p.invite.id, reason, p.id);
  }

  private inviteFor(workspaceId: string, inviteId: string): Invite {
    const inv = this.city(workspaceId).invites.get(inviteId);
    if (!inv) throw new AppError(409, CITY_ERROR_CODES.LEFT, 'Lời mời không còn hiệu lực.');
    return inv;
  }

  accept(workspaceId: string, userId: string, cid: string, inviteId: string): void {
    const me = this.player(workspaceId, userId, cid);
    const inv = this.city(workspaceId).invites.get(inviteId);
    if (!inv || inv.to !== me.id || inv.silent) throw notFound();
    const from = this.city(workspaceId).players.get(inv.from);
    if (!from) throw new AppError(409, CITY_ERROR_CODES.LEFT, 'Người này đã rời thành phố.');
    clearTimeout(inv.timer);
    this.city(workspaceId).invites.delete(inviteId);
    from.invite = null;
    me.invite = null;
    const chat: Chat = { id: randomUUID(), a: from.id, b: me.id };
    from.chat = chat;
    me.chat = chat;
    this.send(from, { type: 'chatOpen', chatId: chat.id, with: { id: me.id, name: me.name } });
    this.send(me, { type: 'chatOpen', chatId: chat.id, with: { id: from.id, name: from.name } });
    this.busyChanged(workspaceId, from);
    this.busyChanged(workspaceId, me);
    this.note('invite', { result: 'accepted' });
    this.note('chat', { result: 'start' });
  }

  decline(workspaceId: string, userId: string, cid: string, inviteId: string): void {
    const me = this.player(workspaceId, userId, cid);
    const inv = this.inviteFor(workspaceId, inviteId);
    if (inv.to !== me.id || inv.silent) throw notFound();
    this.closeInvite(workspaceId, inviteId, 'declined', me.id);
  }

  cancel(workspaceId: string, userId: string, cid: string, inviteId: string): void {
    const me = this.player(workspaceId, userId, cid);
    const inv = this.inviteFor(workspaceId, inviteId);
    if (inv.from !== me.id) throw notFound();
    this.closeInvite(workspaceId, inviteId, 'cancelled', me.id);
  }

  /** AC-8.6: blocking the other side of a chat or invitation ends it. */
  endWith(workspaceId: string, userId: string, otherId: string): void {
    const me = this.city(workspaceId).players.get(userId);
    if (!me) return;
    if (me.invite && (me.invite.from === otherId || me.invite.to === otherId))
      this.closeInvite(workspaceId, me.invite.id, 'cancelled', me.id);
    if (me.chat && (me.chat.a === otherId || me.chat.b === otherId)) this.endChat(workspaceId, me);
  }

  /* ---------- private chat (REQ-7) — relayed, never stored or logged ---------- */

  partnerOf(workspaceId: string, userId: string, cid: string): Player {
    const me = this.player(workspaceId, userId, cid);
    if (!me.chat) throw new AppError(409, CITY_ERROR_CODES.LEFT, 'Cuộc trò chuyện đã kết thúc.');
    const otherId = me.chat.a === me.id ? me.chat.b : me.chat.a;
    const other = this.city(workspaceId).players.get(otherId);
    if (!other) throw new AppError(409, CITY_ERROR_CODES.LEFT, 'Cuộc trò chuyện đã kết thúc.');
    if (!other.out && !other.bot)
      throw new AppError(
        409,
        CITY_ERROR_CODES.PARTNER_OFFLINE,
        `${other.name} đang mất kết nối. Tin nhắn chưa được gửi.`,
      );
    return other;
  }

  chatSend(workspaceId: string, userId: string, cid: string, text: string): { at: string } {
    const me = this.player(workspaceId, userId, cid);
    const other = this.partnerOf(workspaceId, userId, cid);
    const chat = me.chat;
    if (!chat) throw new AppError(409, CITY_ERROR_CODES.LEFT, 'Cuộc trò chuyện đã kết thúc.');
    const at = this.clock.now().toISOString();
    const event: CityEvent = { type: 'chatMessage', chatId: chat.id, from: me.id, text, at };
    this.send(me, event);
    this.send(other, event);
    if (other.bot?.reply)
      setTimeout(() => this.botReply(workspaceId, other, chat.id), 1000).unref();
    return { at };
  }

  chatEnd(workspaceId: string, userId: string, cid: string): void {
    this.endChat(workspaceId, this.player(workspaceId, userId, cid));
  }

  private endChat(workspaceId: string, me: Player): void {
    const chat = me.chat;
    if (!chat) return;
    const otherId = chat.a === me.id ? chat.b : chat.a;
    const other = this.city(workspaceId).players.get(otherId);
    me.chat = null;
    if (other?.chat === chat) {
      other.chat = null;
      this.send(other, { type: 'chatClosed', chatId: chat.id, name: me.name });
      this.busyChanged(workspaceId, other);
    }
    this.busyChanged(workspaceId, me);
    this.note('chat', { result: 'end' });
  }

  /* ---------- dev / test bots (QA, NFR-1 – NFR-3) ---------- */

  addBots(workspaceId: string, count: number, wander: boolean, reply: boolean): string[] {
    const city = this.city(workspaceId);
    const ids: string[] = [];
    let n = 1;
    for (let k = 0; k < count; k++) {
      while (city.players.has(`bot-${n}`)) n++;
      const id = `bot-${n}`;
      const start = nearestWalkable(
        this.grid,
        (Math.random() - 0.5) * 2 * WALK_EDGE * 0.8,
        (Math.random() - 0.5) * 2 * WALK_EDGE * 0.8,
      );
      const p: Player = {
        id,
        name: `Học viên thử ${n}`,
        figure: null,
        mode: '3d',
        path: [start],
        startedAt: mono(),
        cid: `bot-${randomUUID()}`,
        tab: 'bot',
        out: null,
        lastBeat: mono(),
        grace: null,
        invite: null,
        chat: null,
        bot: { wander: null, reply },
      };
      city.players.set(id, p);
      this.broadcast(workspaceId, id, { type: 'join', player: this.dto(p) });
      if (wander && p.bot) {
        p.bot.wander = setInterval(
          () => {
            if (p.chat || p.invite) return;
            const cur = this.where(p);
            const to = nearestWalkable(
              this.grid,
              cur.x + (Math.random() - 0.5) * 16,
              cur.z + (Math.random() - 0.5) * 16,
            );
            this.move(workspaceId, id, p.cid, to);
          },
          4000 + Math.random() * 4000,
        );
        p.bot.wander.unref();
      }
      ids.push(id);
    }
    return ids;
  }

  removeBots(workspaceId: string): number {
    const bots = [...this.city(workspaceId).players.values()].filter((p) => p.bot);
    for (const b of bots) this.remove(workspaceId, b, 'bot');
    return bots.length;
  }

  private botAccept(workspaceId: string, bot: Player, inviteId: string): void {
    if (this.city(workspaceId).invites.has(inviteId))
      this.accept(workspaceId, bot.id, bot.cid, inviteId);
  }

  private botReply(workspaceId: string, bot: Player, chatId: string): void {
    if (bot.chat?.id !== chatId) return;
    try {
      this.chatSend(workspaceId, bot.id, bot.cid, 'Chào bạn!');
    } catch {
      // the chat ended meanwhile
    }
  }
}
