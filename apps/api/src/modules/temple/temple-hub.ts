import { Injectable, Logger, type MessageEvent, type OnModuleDestroy } from '@nestjs/common';
import {
  CUSHIONS,
  TEMPLE_ERROR_CODES,
  TEMPLE_MESSAGES,
  TEMPLE_POINTS,
  TEMPLE_RULES,
  type RoomPoint,
  type TempleArea,
  type TempleEvent,
  type TemplePlayer,
  cushionApproach,
} from '@sat/shared';
import { randomUUID } from 'node:crypto';
import { Observable, type Subscriber } from 'rxjs';
import { AppError } from '../../errors.js';

/** Devices beat every 3 s; 9 s without one removes the HV (AC-11.4: ≤ 10 s). */
const BEAT_TIMEOUT_MS = 9000;
/** A closed stream keeps the HV this long (a page reload reconnects) before the cushion frees (AC-11.4: ≤ 10 s). */
const GRACE_MS = 5000;
const TICK_MS = 5000;

/** Monotonic time for liveness and walks — the dev clock (business time) can jump. */
const mono = (): number => performance.now();

interface Player {
  id: string;
  name: string;
  figure: string | null;
  area: TempleArea;
  from: RoomPoint;
  to: RoomPoint;
  startedAt: number;
  seat: number | null;
  cid: string;
  tab: string;
  out: Subscriber<MessageEvent> | null;
  lastBeat: number;
  grace: NodeJS.Timeout | null;
  bot: boolean;
}

interface Temple {
  players: Map<string, Player>;
  /** Who sits on each of the 24 cushions (AC-5.1, AC-11.5). */
  seats: (string | null)[];
}

export interface TempleJoinInfo {
  workspaceId: string;
  userId: string;
  name: string;
  figure: string | null;
}

/**
 * 024 REQ-11 — who is in the temple of each workspace, where they walk and who sits on which cushion, in the memory of this
 * API process (the 020 model, ADR-0013). One player per HV: a newer tab or device replaces the older one (AC-11.6). A
 * cushion is taken atomically here (single-threaded), so two HVs never share one (AC-11.5, NFR-12). Prayers and offerings
 * never pass through the hub (AC-11.2): it only relays walks, cushions and bows.
 */
@Injectable()
export class TempleHub implements OnModuleDestroy {
  private readonly log = new Logger('temple');
  private readonly temples = new Map<string, Temple>();
  private readonly sweeper: NodeJS.Timeout;

  constructor() {
    this.sweeper = setInterval(() => this.sweep(), 1000);
    this.sweeper.unref();
  }

  onModuleDestroy(): void {
    clearInterval(this.sweeper);
    for (const [ws, t] of this.temples)
      for (const p of [...t.players.values()]) this.remove(ws, p, 'shutdown');
  }

  private temple(workspaceId: string): Temple {
    let t = this.temples.get(workspaceId);
    if (!t) {
      t = { players: new Map(), seats: Array.from({ length: TEMPLE_RULES.cushions }, () => null) };
      this.temples.set(workspaceId, t);
    }
    return t;
  }

  /** The SSE message of an event, serialised once for every recipient (perf plan P3-6; same JSON text on the wire). */
  private wire(event: TempleEvent): MessageEvent {
    return { type: event.type, data: JSON.stringify(event) };
  }

  private send(p: Player, event: TempleEvent): void {
    p.out?.next(this.wire(event));
  }

  private broadcast(workspaceId: string, exceptId: string | null, event: TempleEvent): void {
    let msg: MessageEvent | null = null;
    for (const p of this.temple(workspaceId).players.values())
      if (p.id !== exceptId && p.out) p.out.next((msg ??= this.wire(event)));
  }

  private dto(p: Player): TemplePlayer {
    return {
      id: p.id,
      name: p.name,
      figure: p.figure,
      area: p.area,
      from: p.from,
      to: p.to,
      elapsed: Math.round(mono() - p.startedAt),
      seat: p.seat,
    };
  }

  /** `GET /api/temple/live/stream`: enters the temple (or takes over from another tab) and streams its events. */
  join(info: TempleJoinInfo, tab: string): Observable<MessageEvent> {
    return new Observable<MessageEvent>((out) => {
      const t = this.temple(info.workspaceId);
      const prev = t.players.get(info.userId);
      const cid = randomUUID();
      if (prev && !prev.bot) {
        // AC-11.6: the newer tab / device takes the place; the older one is told. The HV never leaves the others' view:
        // the player is taken over (new connection id first, so the old stream's teardown no longer owns it and never
        // schedules the removal of the new connection).
        if (prev.grace) clearTimeout(prev.grace);
        const old = prev.out;
        const sameTab = prev.tab === tab;
        Object.assign(prev, {
          name: info.name,
          figure: info.figure,
          cid,
          tab,
          out,
          grace: null,
          lastBeat: mono(),
        });
        if (old && old !== out) {
          if (!sameTab)
            old.next({ type: 'replaced', data: { type: 'replaced' } satisfies TempleEvent });
          old.complete();
        }
        if (!sameTab) {
          // another tab or device opens S32 in the court, just inside the gate (AC-4.1); the same page reconnecting
          // (a network blip) keeps its place and its cushion
          this.free(info.workspaceId, prev);
          Object.assign(prev, {
            area: 'court' as TempleArea,
            from: { x: TEMPLE_POINTS.gate.x, z: TEMPLE_POINTS.gate.z },
            to: { x: TEMPLE_POINTS.gate.x, z: TEMPLE_POINTS.gate.z },
            startedAt: mono(),
          });
          this.broadcast(info.workspaceId, prev.id, {
            type: 'move',
            id: prev.id,
            area: prev.area,
            from: prev.from,
            to: prev.to,
          });
        }
        this.log.log({ action: 'temple.rejoin', result: 'ok' });
      } else {
        const p: Player = {
          id: info.userId,
          name: info.name,
          figure: info.figure,
          area: 'court',
          from: { x: TEMPLE_POINTS.gate.x, z: TEMPLE_POINTS.gate.z },
          to: { x: TEMPLE_POINTS.gate.x, z: TEMPLE_POINTS.gate.z },
          startedAt: mono(),
          seat: null,
          cid,
          tab,
          out,
          lastBeat: mono(),
          grace: null,
          bot: false,
        };
        t.players.set(p.id, p);
        this.broadcast(info.workspaceId, p.id, { type: 'join', player: this.dto(p) });
        this.log.log({ action: 'temple.join', result: 'ok', present: t.players.size });
      }
      const me = t.players.get(info.userId);
      if (me)
        this.send(me, {
          type: 'hello',
          cid,
          me: me.id,
          players: [...t.players.values()].filter((o) => o.id !== me.id).map((o) => this.dto(o)),
          seats: [...t.seats],
        });
      const tick = setInterval(() => out.next({ type: 'tick', data: { type: 'tick' } }), TICK_MS);
      return () => {
        clearInterval(tick);
        const cur = this.temple(info.workspaceId).players.get(info.userId);
        if (!cur || cur.cid !== cid) return;
        cur.out = null;
        cur.grace = setTimeout(() => this.remove(info.workspaceId, cur, 'dropped'), GRACE_MS);
        cur.grace.unref();
      };
    });
  }

  /** The player of this device, or an error (another tab took over — AC-11.6; not in the temple). */
  private player(workspaceId: string, userId: string, cid: string): Player {
    const p = this.temple(workspaceId).players.get(userId);
    if (!p) throw new AppError(409, TEMPLE_ERROR_CODES.NOT_IN, TEMPLE_MESSAGES.notIn);
    if (p.cid !== cid)
      throw new AppError(409, TEMPLE_ERROR_CODES.REPLACED, TEMPLE_MESSAGES.replaced);
    return p;
  }

  beat(workspaceId: string, userId: string, cid: string): void {
    this.player(workspaceId, userId, cid).lastBeat = mono();
  }

  /** AC-11.4: left through the app — gone at once, the cushion free. */
  leave(workspaceId: string, userId: string, cid: string): void {
    const p = this.temple(workspaceId).players.get(userId);
    if (!p || p.cid !== cid) return;
    this.remove(workspaceId, p, 'left');
  }

  /** A locked or deleted HV (001) is removed (AC-11.4). */
  evict(workspaceId: string, userId: string, reason: 'locked' | 'deleted'): void {
    const p = this.temple(workspaceId).players.get(userId);
    if (p) this.remove(workspaceId, p, reason);
  }

  private free(workspaceId: string, p: Player): void {
    if (p.seat === null) return;
    const t = this.temple(workspaceId);
    if (t.seats[p.seat] === p.id) t.seats[p.seat] = null;
    p.seat = null;
    this.broadcast(workspaceId, p.id, { type: 'stand', id: p.id });
  }

  private remove(workspaceId: string, p: Player, reason: string): void {
    const t = this.temple(workspaceId);
    if (t.players.get(p.id) !== p) return;
    if (p.grace) clearTimeout(p.grace);
    if (p.seat !== null && t.seats[p.seat] === p.id) t.seats[p.seat] = null;
    t.players.delete(p.id);
    const out = p.out;
    p.out = null;
    out?.complete();
    this.broadcast(workspaceId, null, { type: 'leave', id: p.id });
    this.log.log({ action: 'temple.leave', result: reason, present: t.players.size });
  }

  private sweep(): void {
    const now = mono();
    for (const [ws, t] of this.temples)
      for (const p of [...t.players.values()])
        if (!p.bot && p.out && now - p.lastBeat > BEAT_TIMEOUT_MS) this.remove(ws, p, 'timeout');
  }

  /** Real HVs (no bots) per workspace — for the account check. */
  people(): Map<string, string[]> {
    const out = new Map<string, string[]>();
    for (const [ws, t] of this.temples) {
      const ids = [...t.players.values()].filter((p) => !p.bot).map((p) => p.id);
      if (ids.length) out.set(ws, ids);
    }
    return out;
  }

  /** A walk (or an area change) of this device: relayed to the others, who walk it on their own grid (AC-11.1). */
  move(
    workspaceId: string,
    userId: string,
    cid: string,
    area: TempleArea,
    from: RoomPoint,
    to: RoomPoint,
  ): void {
    const p = this.player(workspaceId, userId, cid);
    this.free(workspaceId, p);
    p.area = area;
    p.from = from;
    p.to = to;
    p.startedAt = mono();
    this.broadcast(workspaceId, p.id, { type: 'move', id: p.id, area, from, to });
  }

  /** AC-6.1, AC-6.6, AC-11.5: sit on a free cushion — taken → 409 with the §7 message. */
  sit(workspaceId: string, userId: string, cid: string, seat: number): void {
    const p = this.player(workspaceId, userId, cid);
    const t = this.temple(workspaceId);
    const holder = t.seats[seat];
    if (holder && holder !== p.id) {
      this.log.log({ action: 'temple.sit', result: 'taken' });
      throw new AppError(409, TEMPLE_ERROR_CODES.SEAT_TAKEN, TEMPLE_MESSAGES.seatTaken, { seat });
    }
    if (p.seat !== null && p.seat !== seat && t.seats[p.seat] === p.id) t.seats[p.seat] = null;
    t.seats[seat] = p.id;
    p.seat = seat;
    const c = CUSHIONS[seat];
    if (c) {
      p.area = 'hall';
      p.from = { x: c.x, z: c.z };
      p.to = { x: c.x, z: c.z };
      p.startedAt = mono();
    }
    this.broadcast(workspaceId, p.id, { type: 'sit', id: p.id, seat });
    this.log.log({ action: 'temple.sit', result: 'ok' });
  }

  /** AC-6.3: stand up next to the cushion. */
  stand(workspaceId: string, userId: string, cid: string): void {
    const p = this.player(workspaceId, userId, cid);
    const seat = p.seat;
    this.free(workspaceId, p);
    if (seat !== null) {
      const a = cushionApproach(seat);
      p.from = a;
      p.to = a;
      p.startedAt = mono();
    }
    this.log.log({ action: 'temple.stand', result: 'ok' });
  }

  /** AC-6.2, AC-11.1: a bow (3 for "Lạy Phật", 1 after a prayer or an offering) — no reason is relayed (AC-11.2). */
  bow(workspaceId: string, userId: string, cid: string, times: 1 | 3): void {
    const p = this.player(workspaceId, userId, cid);
    this.broadcast(workspaceId, p.id, { type: 'bow', id: p.id, times });
  }

  /* ---------- dev / test: bots (QA of AC-6.6, AC-6.7, AC-11.1) ---------- */

  addBots(workspaceId: string, count: number, seated: number): string[] {
    const t = this.temple(workspaceId);
    const ids: string[] = [];
    for (let i = 0; i < count; i++) {
      const id = `bot-${randomUUID().slice(0, 8)}`;
      const free = i < seated ? t.seats.findIndex((s) => s === null) : -1;
      const c = free >= 0 ? CUSHIONS[free] : null;
      const at = c
        ? { x: c.x, z: c.z }
        : { x: TEMPLE_POINTS.hallIn.x + ((i % 6) - 2.5) * 0.9, z: TEMPLE_POINTS.hallIn.z - 1 };
      const p: Player = {
        id,
        name: `Học viên thử ${i + 1}`,
        figure: null,
        area: 'hall',
        from: at,
        to: at,
        startedAt: mono(),
        seat: c ? free : null,
        cid: randomUUID(),
        tab: 'bot',
        out: null,
        lastBeat: mono(),
        grace: null,
        bot: true,
      };
      if (c) t.seats[free] = id;
      t.players.set(id, p);
      this.broadcast(workspaceId, id, { type: 'join', player: this.dto(p) });
      ids.push(id);
    }
    return ids;
  }

  removeBots(workspaceId: string): number {
    const bots = [...this.temple(workspaceId).players.values()].filter((p) => p.bot);
    for (const b of bots) this.remove(workspaceId, b, 'bot');
    return bots.length;
  }

  /** Dev / test: closes the HV's stream as a broken network would (AC-11.4). */
  drop(workspaceId: string, userId: string): boolean {
    const out = this.temple(workspaceId).players.get(userId)?.out;
    if (!out) return false;
    out.complete();
    return true;
  }
}
