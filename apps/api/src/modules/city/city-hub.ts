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
import type { SessionEnded } from '../../common/auth/session.service.js';
import type { PhotoViewers } from '../profile/photo-viewers.port.js';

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
/**
 * Walk requests of one HV (perf plan P3-6): at most one walk every 200 ms (≤ 5 / s); a burst inside that gap keeps only
 * its latest target, applied when the gap ends — the latest wins silently (020 has no wording for walk limits).
 */
const MOVE_GAP_MS = 200;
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
  path: CityPoint[];
  startedAt: number;
  cid: string;
  /** Session of the current stream (null for bots). */
  sessionId: string | null;
  /**
   * The device has used `cid` (a heartbeat or any action) — so it got `hello`. A stream that closes before that was
   * dropped on the way (the page changed while it opened, TC-004): the player goes at once, without the AC-9.5 grace.
   */
  confirmed: boolean;
  /** The `cid` a newer stream of the same tab replaced; its `leave` still counts until the new one is confirmed. */
  prevCid: string | null;
  tab: string;
  out: Subscriber<MessageEvent> | null;
  lastBeat: number;
  grace: NodeJS.Timeout | null;
  invite: Invite | null;
  chat: Chat | null;
  bot: { wander: NodeJS.Timeout | null; reply: boolean } | null;
  /** When the last walk was applied (MOVE_GAP_MS). */
  lastMoveAt: number;
  /** The latest walk asked for inside the gap (null target = a stop), applied by `moveTimer`. */
  pendingMove: { to: CityPoint | null } | null;
  moveTimer: NodeJS.Timeout | null;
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
  /** The session the stream was opened with — ending it (sign-out, lock) removes the player at once (TC-004). */
  sessionId?: string;
}

/**
 * 020's live city (ADR-0013): per workspace, who is in S26, where they walk (paths found here on the shared walk grid at
 * the shared speed — devices only name targets, NFR-5), invitations and private chats (relayed, never stored, AC-7.8).
 * In memory of this API process.
 */
@Injectable()
export class CityHub implements OnModuleDestroy, PhotoViewers {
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

  /**
   * One structured `city.*` line (NFR-7). The subject HV and its workspace are always given explicitly: many lines come
   * from timers or from another HV's request (a drop, an expiry, a lock), where the request context is absent or wrong.
   * Ids only — never names or message text.
   */
  private note(
    action: string,
    who: { workspaceId: string; userId: string },
    fields: Record<string, unknown> = {},
  ): void {
    this.log.log({
      action: `city.${action}`,
      userId: who.userId,
      workspaceId: who.workspaceId,
      ...fields,
    });
  }

  /* ---------- events ---------- */

  /**
   * The SSE message of an event, serialised once (perf plan P3-6): Nest writes a string `data` as it is, so every
   * recipient gets the same JSON text as before without one `JSON.stringify` per recipient.
   */
  private wire(event: CityEvent): MessageEvent {
    return { type: event.type, data: JSON.stringify(event) };
  }

  private send(p: Player, event: CityEvent): void {
    p.out?.next(this.wire(event));
  }

  private others(workspaceId: string, exceptId: string): Player[] {
    return [...this.city(workspaceId).players.values()].filter((p) => p.id !== exceptId);
  }

  private broadcast(workspaceId: string, exceptId: string | null, event: CityEvent): void {
    let msg: MessageEvent | null = null;
    for (const p of this.city(workspaceId).players.values())
      if (p.id !== exceptId && p.out) p.out.next((msg ??= this.wire(event)));
  }

  dto(p: Player): CityPlayer {
    return {
      id: p.id,
      name: p.name,
      figure: p.figure,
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
      const who = { workspaceId: info.workspaceId, userId: info.userId };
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
          this.note('replace', who, { result: 'ok' });
        }
        if (prev.grace) clearTimeout(prev.grace);
        prev.grace = null;
        this.dropPendingMove(prev);
        const at = this.startPoint(q, prev);
        prev.path = [at];
        prev.startedAt = mono();
        // the same page opened a new stream before the old one's `leave` arrived: that `leave` still counts (TC-039)
        prev.prevCid = prev.tab === q.tab ? prev.cid : null;
        prev.cid = cid;
        prev.sessionId = info.sessionId ?? null;
        prev.confirmed = false;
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
        this.note(resume ? 'resume' : 'rejoin', who, { result: 'ok' });
      } else {
        const at = this.startPoint(q, null);
        p = {
          id: info.userId,
          name: info.name,
          figure: info.figure,
          path: [at],
          startedAt: mono(),
          cid,
          sessionId: info.sessionId ?? null,
          confirmed: false,
          prevCid: null,
          tab: q.tab,
          out,
          lastBeat: mono(),
          grace: null,
          invite: null,
          chat: null,
          bot: null,
          lastMoveAt: -Infinity,
          pendingMove: null,
          moveTimer: null,
        };
        city.players.set(p.id, p);
        this.broadcast(info.workspaceId, p.id, { type: 'join', player: this.dto(p) });
        this.note('join', who, { result: 'ok', online: city.players.size });
      }
      this.send(p, {
        type: 'hello',
        cid,
        me: p.id,
        now: this.clock.now().getTime(),
        you: this.dto(p),
        players: this.others(info.workspaceId, p.id).map((o) => this.dto(o)),
      });
      return () => {
        // the stream closed: unless it was replaced or removed meanwhile, keep the player for a short grace (AC-9.5) —
        // but only when its device ever used the stream; one closed before the device got `hello` is gone at once
        const cur = this.city(info.workspaceId).players.get(info.userId);
        if (!cur || cur.cid !== cid) return;
        cur.out = null;
        if (!cur.confirmed) {
          this.remove(info.workspaceId, cur, 'dropped');
          return;
        }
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
    // the device knows its cid, so it got `hello`
    p.confirmed = true;
    p.prevCid = null;
    return p;
  }

  beat(workspaceId: string, userId: string, cid: string): void {
    this.player(workspaceId, userId, cid).lastBeat = mono();
  }

  /**
   * AC-1.4: left through the app — gone at once, a pending invitation cancelled (AC-6.6). Also the `leave` of a stream
   * that a newer, not yet used stream of the same page replaced (the page changed while the old `leave` was on its way).
   */
  leave(workspaceId: string, userId: string, cid: string): void {
    const p = this.city(workspaceId).players.get(userId);
    if (!p) return;
    if (p.cid !== cid && !(p.prevCid === cid && !p.confirmed)) return;
    this.remove(workspaceId, p, 'left');
  }

  /**
   * AC-10.7: the current Họ tên of the HVs in the city (read from 001 when somebody (re)joins and on the account check)
   * — every later `hello`, card and list shows it.
   */
  rename(workspaceId: string, names: ReadonlyMap<string, string>): void {
    for (const p of this.city(workspaceId).players.values()) {
      const name = names.get(p.id);
      if (name !== undefined && !p.bot) p.name = name;
    }
  }

  /**
   * AC-1.4 (TC-004 step 3): a session ended — sign-out, lock, password reset. Its stream ends and the HV leaves the city
   * at once (no AC-9.5 grace): the page would only learn it from its next heartbeat, and its own leave is then refused.
   */
  sessionEnded(e: SessionEnded): void {
    for (const [ws, city] of this.cities)
      for (const p of [...city.players.values()]) {
        if (p.bot || p.sessionId === null) continue;
        const hit =
          'sessionId' in e
            ? p.sessionId === e.sessionId
            : p.id === e.userId && p.sessionId !== e.exceptSessionId;
        if (hit) this.remove(ws, p, 'signedOut');
      }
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
    this.dropPendingMove(p);
    this.endInvite(workspaceId, p, 'cancelled');
    this.endChat(workspaceId, p);
    city.players.delete(p.id);
    const out = p.out;
    p.out = null;
    out?.complete();
    this.broadcast(workspaceId, null, { type: 'leave', id: p.id });
    this.note(
      'leave',
      { workspaceId, userId: p.id },
      { result: reason, online: city.players.size },
    );
  }

  /** Every second: drops players without a heartbeat (AC-1.5) and ticks every open stream (one shared message). */
  private sweep(): void {
    const now = mono();
    let tick: MessageEvent | null = null;
    for (const [ws, city] of this.cities)
      for (const p of [...city.players.values()]) {
        if (p.bot || !p.out) continue;
        if (now - p.lastBeat > BEAT_TIMEOUT_MS) this.remove(ws, p, 'timeout');
        else p.out.next((tick ??= this.wire({ type: 'tick', now: this.clock.now().getTime() })));
      }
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

  /**
   * V26-106 (REQ-16, 011 `PHOTO_VIEWERS`): `viewerId` sees `ownerId` in the city right now — both are in the workspace's
   * city — so the "Hồ sơ" card may show the owner's photos.
   */
  sees(workspaceId: string, viewerId: string, ownerId: string): boolean {
    const players = this.cities.get(workspaceId)?.players;
    return viewerId !== ownerId && !!players?.has(viewerId) && !!players.has(ownerId);
  }

  /** The Họ tên shown in the city (a dev bot's too), or null when not in the city. */
  nameOf(workspaceId: string, userId: string): string | null {
    return this.cities.get(workspaceId)?.players.get(userId)?.name ?? null;
  }

  /* ---------- movement (REQ-2) ---------- */

  /**
   * A walk to `to` (or a stop): the path is found here from the server's own position (NFR-5). At most one walk per
   * MOVE_GAP_MS per HV; a request inside the gap replaces any earlier one still waiting and runs when the gap ends.
   */
  move(workspaceId: string, userId: string, cid: string, to: CityPoint | null): void {
    const p = this.player(workspaceId, userId, cid);
    const wait = p.lastMoveAt + MOVE_GAP_MS - mono();
    if (wait <= 0 && !p.moveTimer) {
      this.walk(workspaceId, p, to);
      return;
    }
    p.pendingMove = { to };
    if (p.moveTimer) return;
    p.moveTimer = setTimeout(
      () => {
        p.moveTimer = null;
        const next = p.pendingMove;
        p.pendingMove = null;
        if (next && this.city(workspaceId).players.get(p.id) === p)
          this.walk(workspaceId, p, next.to);
      },
      Math.max(0, wait),
    );
    p.moveTimer.unref();
  }

  private dropPendingMove(p: Player): void {
    if (p.moveTimer) clearTimeout(p.moveTimer);
    p.moveTimer = null;
    p.pendingMove = null;
  }

  private walk(workspaceId: string, p: Player, to: CityPoint | null): void {
    p.lastMoveAt = mono();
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
  checkRate(workspaceId: string, userId: string): void {
    const now = mono();
    const list = (this.sent.get(userId) ?? []).filter((t) => now - t < WINDOW_MS);
    this.sent.set(userId, list);
    const last = list[list.length - 1];
    let wait = 0;
    if (last !== undefined && now - last < MIN_GAP_MS) wait = MIN_GAP_MS - (now - last);
    if (list.length >= WINDOW_MAX) wait = Math.max(wait, (list[0] ?? now) + WINDOW_MS - now);
    if (wait > 0) {
      const seconds = Math.max(1, Math.ceil(wait / 1000));
      this.note('message', { workspaceId, userId }, { result: 'refused', reason: 'rate' });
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
    let msg: MessageEvent | null = null;
    for (const p of this.city(workspaceId).players.values())
      if (!exclude.has(p.id) && p.out) p.out.next((msg ??= this.wire(event)));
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
      this.note('invite', { workspaceId, userId }, { result: 'refused', reason });
      return new AppError(409, code, message);
    };
    if (!to || to.id === from.id)
      throw refuse(CITY_ERROR_CODES.LEFT, 'left', 'Người này đã rời thành phố.');
    if (this.busy(from) || from.invite)
      throw refuse(CITY_ERROR_CODES.BUSY, 'self-busy', 'Bạn đang bận.');
    if (this.busy(to) || (to.invite && !to.invite.silent))
      throw refuse(CITY_ERROR_CODES.BUSY, 'busy', 'Người này đang bận.');
    if (!this.near(from, to))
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
    this.note('invite', { workspaceId, userId }, { result: 'sent', silent: invite.silent });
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
    /** AC-8.6: the inviter was blocked by the invitee — their side closes without a line. */
    quietForInviter = false,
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
    const event = (name: string): Extract<CityEvent, { type: 'inviteClosed' }> => ({
      type: 'inviteClosed',
      inviteId,
      reason,
      name,
    });
    if (reason === 'expired') {
      if (from) this.send(from, event(to?.name ?? ''));
      if (to && !inv.silent) this.send(to, event(from?.name ?? ''));
    } else if (reason === 'declined') {
      if (from) this.send(from, event(to?.name ?? ''));
    } else {
      // cancelled by one side (or that side left): tell the other
      if (by !== inv.from && from)
        this.send(
          from,
          quietForInviter ? { ...event(to?.name ?? ''), quiet: true } : event(to?.name ?? ''),
        );
      if (by !== inv.to && to && !inv.silent) this.send(to, event(from?.name ?? ''));
    }
    if (from) this.busyChanged(workspaceId, from);
    if (to && !inv.silent) this.busyChanged(workspaceId, to);
    this.note('invite', { workspaceId, userId: by ?? inv.from }, { result: reason });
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
    this.note('invite', { workspaceId, userId }, { result: 'accepted' });
    this.note('chat', { workspaceId, userId }, { result: 'start' });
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
      // V26-97 Q3: blocking the HV who invited me closes it silently for them (AC-8.5)
      this.closeInvite(workspaceId, me.invite.id, 'cancelled', me.id, me.invite.from === otherId);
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
    this.note('chat', { workspaceId, userId: me.id }, { result: 'end' });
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
        path: [start],
        startedAt: mono(),
        cid: `bot-${randomUUID()}`,
        sessionId: null,
        confirmed: true,
        prevCid: null,
        tab: 'bot',
        out: null,
        lastBeat: mono(),
        grace: null,
        invite: null,
        chat: null,
        bot: { wander: null, reply },
        lastMoveAt: -Infinity,
        pendingMove: null,
        moveTimer: null,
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
