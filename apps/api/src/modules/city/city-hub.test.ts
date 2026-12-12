import { Logger, type MessageEvent } from '@nestjs/common';
import { SPAWN, type CityEvent } from '@sat/shared';
import type { Subscription } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CityHub } from './city-hub.js';

/**
 * QA fixes of 020 (runs/2026-12-03-0716): TC-004 / TC-039 (a stream dropped while the page changes), TC-070 (current
 * Họ tên on (re)join), TC-081 (ids on every hub log line).
 */
const WS = 'ws-1';

interface Device {
  events: CityEvent[];
  /** The raw SSE messages, as Nest writes them. */
  raw: MessageEvent[];
  sub: Subscription;
  cid: () => string;
}

let hub: CityHub;

beforeEach(() => {
  vi.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
  hub = new CityHub({ now: () => new Date('2026-12-04T03:00:00Z') });
});
afterEach(() => {
  hub.onModuleDestroy();
  vi.restoreAllMocks();
});

function open(userId: string, name: string, tab = `tab-${userId}`, sessionId?: string): Device {
  const events: CityEvent[] = [];
  const raw: MessageEvent[] = [];
  const sub = hub
    .join({ workspaceId: WS, userId, name, figure: null, sessionId }, { tab })
    .subscribe((m: MessageEvent) => {
      raw.push(m);
      // the wire format: the event's JSON text, written as it is by Nest
      events.push(JSON.parse(m.data as string) as CityEvent);
    });
  const cid = () => {
    const hello = [...events].reverse().find((e) => e.type === 'hello');
    if (hello?.type !== 'hello') throw new Error('no hello');
    return hello.cid;
  };
  return { events, raw, sub, cid };
}

const types = (d: Device) => d.events.filter((e) => e.type !== 'tick').map((e) => e.type);

describe('020 presence when a page changes (TC-004, TC-039)', () => {
  it('a stream closed before its device used it leaves at once (no 9 s ghost)', () => {
    const a = open('a', 'An');
    hub.beat(WS, 'a', a.cid());
    const b = open('b', 'Bích');
    // the page changed while the stream opened: closed before the device ever used its cid
    b.sub.unsubscribe();
    expect(hub.isIn(WS, 'b')).toBe(false);
    expect(a.events.some((e) => e.type === 'leave' && e.id === 'b')).toBe(true);
  });

  it('a used stream that drops keeps the player for the grace (AC-9.5)', () => {
    const b = open('b', 'Bích');
    hub.beat(WS, 'b', b.cid());
    b.sub.unsubscribe();
    expect(hub.isIn(WS, 'b')).toBe(true);
  });

  it("the old stream's leave still removes the player when a newer stream of the same page took its place", () => {
    const a = open('a', 'An');
    const b1 = open('b', 'Bích');
    hub.beat(WS, 'a', a.cid());
    const old = b1.cid();
    hub.beat(WS, 'b', old);
    hub.invite(WS, 'a', a.cid(), 'b', false);
    // the page opens its next stream before the old leave reaches the server
    const b2 = open('b', 'Bích');
    hub.leave(WS, 'b', old);
    expect(hub.isIn(WS, 'b')).toBe(false);
    // AC-6.6: the inviter is told "cancelled", not "expired"
    const closed = a.events.find((e) => e.type === 'inviteClosed');
    expect(closed).toMatchObject({ type: 'inviteClosed', reason: 'cancelled' });
    expect(types(b2)).toContain('hello');
  });

  it('a stale leave is ignored once the newer stream is in use', () => {
    const b1 = open('b', 'Bích');
    const old = b1.cid();
    hub.beat(WS, 'b', old);
    const b2 = open('b', 'Bích');
    hub.beat(WS, 'b', b2.cid());
    hub.leave(WS, 'b', old);
    expect(hub.isIn(WS, 'b')).toBe(true);
  });

  it('leaving with a pending invitation cancels it for the inviter (AC-6.6)', () => {
    const a = open('a', 'An');
    const b = open('b', 'Bích');
    hub.beat(WS, 'a', a.cid());
    hub.beat(WS, 'b', b.cid());
    hub.invite(WS, 'a', a.cid(), 'b', false);
    hub.leave(WS, 'b', b.cid());
    expect(a.events.find((e) => e.type === 'inviteClosed')).toMatchObject({ reason: 'cancelled' });
  });
});

describe('020 current Họ tên (AC-10.7, TC-070)', () => {
  it('the next viewer to enter sees the new name', () => {
    const b = open('b', 'Lê Bích');
    hub.beat(WS, 'b', b.cid());
    hub.rename(WS, new Map([['b', 'Lê Thị Bích Ngọc']]));
    const a = open('a', 'An');
    const hello = a.events.find((e) => e.type === 'hello');
    expect(hello?.type === 'hello' && hello.players.map((p) => p.name)).toEqual([
      'Lê Thị Bích Ngọc',
    ]);
  });
});

describe('020 log lines carry the HV and the workspace (NFR-7, TC-081)', () => {
  it('leave (dropped / locked), invitation cancelled and chat end lines name userId and workspaceId', () => {
    const lines: Record<string, unknown>[] = [];
    vi.spyOn(Logger.prototype, 'log').mockImplementation((msg: unknown) => {
      lines.push(msg as Record<string, unknown>);
    });
    const a = open('a', 'An');
    const b = open('b', 'Bích');
    const c = open('c', 'Cường');
    const d = open('d', 'Dũng');
    hub.beat(WS, 'a', a.cid());
    hub.beat(WS, 'b', b.cid());
    const inv = hub.invite(WS, 'a', a.cid(), 'b', false);
    hub.accept(WS, 'b', b.cid(), inv.inviteId);
    hub.invite(WS, 'c', c.cid(), 'd', false);
    // d's stream closes before d used it (dropped) → c's invitation is cancelled; a is locked → the chat ends
    d.sub.unsubscribe();
    hub.evict(WS, 'a', 'locked');
    const city = lines.filter((l) => String(l.action).startsWith('city.'));
    expect(city.map((l) => `${String(l.action)}:${String(l.result)}`)).toEqual(
      expect.arrayContaining([
        'city.leave:locked',
        'city.leave:dropped',
        'city.invite:cancelled',
        'city.chat:end',
      ]),
    );
    for (const l of city) {
      expect(l.workspaceId, JSON.stringify(l)).toBe(WS);
      expect(l.userId, JSON.stringify(l)).toBeTruthy();
    }
  });
});

describe('020 a signed-out HV leaves the city at once (AC-1.4, TC-004 step 3)', () => {
  it('logout of the session the stream uses removes the player without the grace', () => {
    const a = open('a', 'An');
    hub.beat(WS, 'a', a.cid());
    const b = open('b', 'Bích', 'tab-b', 's-b');
    hub.beat(WS, 'b', b.cid());
    hub.sessionEnded({ sessionId: 's-other', reason: 'logout' });
    expect(hub.isIn(WS, 'b')).toBe(true);
    hub.sessionEnded({ sessionId: 's-b', reason: 'logout' });
    expect(hub.isIn(WS, 'b')).toBe(false);
    expect(a.events.some((e) => e.type === 'leave' && e.id === 'b')).toBe(true);
  });

  it('every session of the user ended (lock, password reset) removes the player; the kept session stays', () => {
    const b = open('b', 'Bích', 'tab-b', 's-b');
    hub.beat(WS, 'b', b.cid());
    hub.sessionEnded({ userId: 'b', exceptSessionId: 's-b', reason: 'password_changed' });
    expect(hub.isIn(WS, 'b')).toBe(true);
    hub.sessionEnded({ userId: 'b', reason: 'locked' });
    expect(hub.isIn(WS, 'b')).toBe(false);
  });
});

describe('020 blocking closes invitations as AC-8.6 says (V26-97 Q3, TC-055)', () => {
  it('the blocked inviter gets a quiet close (no "Lời mời đã bị hủy.")', () => {
    const a = open('a', 'An');
    hub.beat(WS, 'a', a.cid());
    const c = open('c', 'Cúc');
    hub.beat(WS, 'c', c.cid());
    hub.invite(WS, 'c', c.cid(), 'a', false);
    hub.endWith(WS, 'a', 'c');
    const closed = c.events.find((e) => e.type === 'inviteClosed');
    expect(closed).toMatchObject({ type: 'inviteClosed', reason: 'cancelled', quiet: true });
    expect(a.events.some((e) => e.type === 'inviteClosed')).toBe(false);
  });

  it('a blocked invitee still sees "Lời mời đã bị hủy." as when the inviter cancels', () => {
    const a = open('a', 'An');
    hub.beat(WS, 'a', a.cid());
    const d = open('d', 'Dũng');
    hub.beat(WS, 'd', d.cid());
    hub.invite(WS, 'a', a.cid(), 'd', false);
    hub.endWith(WS, 'a', 'd');
    const closed = d.events.find((e) => e.type === 'inviteClosed');
    expect(closed).toMatchObject({ type: 'inviteClosed', reason: 'cancelled' });
    expect(closed && 'quiet' in closed ? closed.quiet : undefined).toBeUndefined();
  });
});

describe('020 server load with many walkers (perf plan P3-6)', () => {
  const moves = (d: Device, id: string) =>
    d.events.filter((e) => e.type === 'move' && e.id === id) as Extract<
      CityEvent,
      { type: 'move' }
    >[];

  it('a broadcast is serialised once: every recipient gets the same JSON text, with the event name', () => {
    const a = open('a', 'An');
    const b = open('b', 'Bích');
    const c = open('c', 'Cường');
    hub.beat(WS, 'a', a.cid());
    hub.beat(WS, 'b', b.cid());
    hub.beat(WS, 'c', c.cid());
    hub.move(WS, 'a', a.cid(), { x: SPAWN.x + 2, z: SPAWN.z });
    const toB = b.raw.at(-1);
    const toC = c.raw.at(-1);
    expect(toB?.type).toBe('move');
    expect(typeof toB?.data).toBe('string');
    expect(toB?.data).toBe(toC?.data);
    expect(JSON.parse(toB?.data as string)).toMatchObject({ type: 'move', id: 'a' });
  });

  it('walks of one HV are limited to 5 / s; a burst keeps only its latest target (latest wins)', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    try {
      const a = open('a', 'An');
      const b = open('b', 'Bích');
      hub.beat(WS, 'a', a.cid());
      hub.beat(WS, 'b', b.cid());
      const target = (dx: number) => ({ x: SPAWN.x + dx, z: SPAWN.z });
      hub.move(WS, 'a', a.cid(), target(1));
      hub.move(WS, 'a', a.cid(), target(2));
      hub.move(WS, 'a', a.cid(), target(3));
      hub.move(WS, 'a', a.cid(), target(4));
      // the first walk goes out at once, the burst after it waits for the gap
      expect(moves(b, 'a').map((m) => m.walk.path.at(-1)?.x)).toEqual([target(1).x]);
      vi.advanceTimersByTime(200);
      expect(moves(b, 'a').map((m) => m.walk.path.at(-1)?.x)).toEqual([target(1).x, target(4).x]);
      // a stop inside the next gap wins over the walk before it
      hub.move(WS, 'a', a.cid(), target(5));
      hub.move(WS, 'a', a.cid(), null);
      vi.advanceTimersByTime(200);
      expect(moves(b, 'a')).toHaveLength(3);
      expect(moves(b, 'a').at(-1)?.walk.path).toHaveLength(1);
      // a lone walk after a quiet moment goes out at once
      vi.advanceTimersByTime(1000);
      hub.move(WS, 'a', a.cid(), target(6));
      expect(moves(b, 'a')).toHaveLength(4);
    } finally {
      vi.useRealTimers();
    }
  });

  it('a walk still waiting when the HV leaves is dropped', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    try {
      const a = open('a', 'An');
      const b = open('b', 'Bích');
      hub.beat(WS, 'a', a.cid());
      hub.beat(WS, 'b', b.cid());
      hub.move(WS, 'a', a.cid(), { x: SPAWN.x + 1, z: SPAWN.z });
      hub.move(WS, 'a', a.cid(), { x: SPAWN.x + 2, z: SPAWN.z });
      hub.leave(WS, 'a', a.cid());
      vi.advanceTimersByTime(500);
      expect(moves(b, 'a')).toHaveLength(1);
    } finally {
      vi.useRealTimers();
    }
  });
});
