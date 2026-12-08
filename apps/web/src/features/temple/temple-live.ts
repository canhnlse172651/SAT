import {
  TEMPLE_ERROR_CODES,
  TEMPLE_RULES,
  type RoomPoint,
  type TempleEvent,
  type TemplePlayer,
} from '@sat/shared';
import { create } from 'zustand';
import { ApiError, apiRequest } from '../../lib/api-client';
import { browserOffline, HEALTHY_MS, pageHidden, retryDelay } from '../city/reconnect';

/** Event names of `GET /api/temple/live/stream`. */
const EVENTS: TempleEvent['type'][] = [
  'hello',
  'tick',
  'join',
  'move',
  'sit',
  'stand',
  'bow',
  'leave',
  'replaced',
];

/** Heartbeat: the server drops an HV after 9 s without one (AC-11.4). */
const BEAT_MS = 3000;
/** The server ticks every 5 s: this long without any event = the link is down. */
const SILENCE_MS = 12_000;
/** Retries: `retryDelay` (jittered backoff, ≤ 5 s apart — inside the server's 5 s grace for the first ones, AC-11.8). */

/** One id per page load: a reload resumes; another tab or device takes over (AC-11.6). */
const TAB = Math.random().toString(36).slice(2) + Date.now().toString(36);

/** The hall connection of this page — one stream per page (perf plan P3-5). */
let current: { dispose(): void } | null = null;

export type LiveStatus = 'idle' | 'connecting' | 'online' | 'lost' | 'replaced';

/** A bow another HV made, to replay on their chibi (AC-11.1). */
export interface BowEvent {
  id: string;
  times: 1 | 3;
  at: number;
}

interface LiveStore {
  status: LiveStatus;
  cid: string | null;
  me: string | null;
  players: Record<string, TemplePlayer & { at: number }>;
  /** Who sits on each cushion (AC-5.1, AC-6.6). */
  seats: (string | null)[];
  bows: BowEvent[];
  handle: (e: TempleEvent) => void;
  setStatus: (s: LiveStatus) => void;
}

const emptySeats = (): (string | null)[] =>
  Array.from({ length: TEMPLE_RULES.cushions }, () => null);

/** 024 REQ-11: the other HVs in the temple, as the stream reports them. */
export const useTempleLive = create<LiveStore>()((set, get) => ({
  status: 'idle',
  cid: null,
  me: null,
  players: {},
  seats: emptySeats(),
  bows: [],
  setStatus: (status) =>
    set(status === 'idle' ? { status, cid: null, players: {}, seats: emptySeats() } : { status }),
  handle: (e) => {
    const now = Date.now();
    const s = get();
    switch (e.type) {
      case 'hello':
        set({
          status: 'online',
          cid: e.cid,
          me: e.me,
          players: Object.fromEntries(e.players.map((p) => [p.id, { ...p, at: now - p.elapsed }])),
          seats: e.seats,
        });
        return;
      case 'join': {
        // a player may arrive already seated (the dev / test bots of `POST /api/dev/temple/bots` — QA 024 TC-024,
        // TC-025): their cushion is taken at once, as `hello` reports it for those already there
        const seat = e.player.seat;
        const seats = s.seats.map((x) => (x === e.player.id ? null : x));
        if (seat !== null && seat >= 0 && seat < seats.length) seats[seat] = e.player.id;
        set({
          seats,
          players: { ...s.players, [e.player.id]: { ...e.player, at: now - e.player.elapsed } },
        });
        return;
      }
      case 'move': {
        const p = s.players[e.id];
        if (!p) return;
        const seats = s.seats.map((x) => (x === e.id ? null : x));
        set({
          seats,
          players: {
            ...s.players,
            [e.id]: { ...p, from: e.from, to: e.to, seat: null, at: now },
          },
        });
        return;
      }
      case 'sit': {
        const seats = s.seats.map((x) => (x === e.id ? null : x));
        seats[e.seat] = e.id;
        const p = s.players[e.id];
        set({
          seats,
          players: p ? { ...s.players, [e.id]: { ...p, seat: e.seat, at: now } } : s.players,
        });
        return;
      }
      case 'stand': {
        const p = s.players[e.id];
        set({
          seats: s.seats.map((x) => (x === e.id ? null : x)),
          players: p ? { ...s.players, [e.id]: { ...p, seat: null } } : s.players,
        });
        return;
      }
      case 'bow':
        set({
          bows: [
            ...s.bows.filter((b) => now - b.at < 15_000),
            { id: e.id, times: e.times, at: now },
          ],
        });
        return;
      case 'leave': {
        const rest = { ...s.players };
        delete rest[e.id];
        set({ players: rest, seats: s.seats.map((x) => (x === e.id ? null : x)) });
        return;
      }
      case 'replaced':
        set({ status: 'replaced', cid: null, players: {}, seats: emptySeats() });
        return;
      default:
        return;
    }
  },
}));

export interface TempleConnection {
  stop(leave: boolean): void;
  /** "Dùng ở đây" (AC-11.6). */
  takeover(): void;
  move(from: RoomPoint, to: RoomPoint): void;
  /** Sit on a cushion: false when it is taken (AC-6.6, AC-11.5); true when free or not connected. */
  sit(seat: number): Promise<boolean>;
  stand(): void;
  bow(times: 1 | 3): void;
}

/**
 * Opens the live hall of S32 and keeps it alive (REQ-11). Reconnecting as the 020 city (perf plan P3-5): jittered backoff,
 * paused while offline or hidden, at once when the network returns or the page shows again; a hidden page stays in the
 * hall while the browser keeps its connection (AC-11.4 applies when it is cut), as 020 §8 "Thẻ S26 chạy nền".
 */
export function connectTemple(): TempleConnection {
  current?.dispose();
  const store = useTempleLive.getState;
  let es: EventSource | null = null;
  let lastEvent = 0;
  let retryTimer: number | null = null;
  let attempts = 0;
  let healthySince: number | null = null;
  let stopped = false;

  const clearRetry = () => {
    if (retryTimer !== null) window.clearTimeout(retryTimer);
    retryTimer = null;
  };

  const open = () => {
    if (stopped || typeof EventSource === 'undefined') return;
    clearRetry();
    close();
    if (store().status !== 'online') store().setStatus('connecting');
    const source = new EventSource(`/api/temple/live/stream?tab=${encodeURIComponent(TAB)}`);
    es = source;
    lastEvent = Date.now();
    for (const type of EVENTS)
      source.addEventListener(type, (ev) => {
        if (es !== source) return;
        lastEvent = Date.now();
        let data: TempleEvent;
        try {
          data = JSON.parse((ev as MessageEvent<string>).data) as TempleEvent;
        } catch {
          return;
        }
        if (data.type === 'replaced') close();
        if (data.type === 'hello') healthySince = Date.now();
        store().handle(data);
      });
    source.onerror = () => {
      if (es === source) lost();
    };
  };

  const close = () => {
    es?.close();
    es = null;
  };

  const schedule = () => {
    if (stopped || retryTimer !== null || pageHidden() || browserOffline()) return;
    retryTimer = window.setTimeout(() => {
      retryTimer = null;
      open();
    }, retryDelay(attempts++));
  };

  const lost = () => {
    if (stopped) return;
    close();
    if (store().status === 'replaced') return;
    if (healthySince !== null && Date.now() - healthySince >= HEALTHY_MS) attempts = 0;
    healthySince = null;
    store().setStatus('lost');
    schedule();
  };

  /** The network returned or the page shows again: a dead or silent stream reconnects at once. */
  const resume = () => {
    const { status } = store();
    if (stopped || status === 'replaced' || status === 'idle') return;
    if (es && Date.now() - lastEvent <= SILENCE_MS) {
      void post('beat', {});
      return;
    }
    attempts = 0;
    open();
  };

  let lastWatch = Date.now();
  const watch = window.setInterval(() => {
    const now = Date.now();
    // the page was frozen (a phone's background, a long pause): back at once rather than after a backoff step
    const frozen = now - lastWatch > 3000;
    lastWatch = now;
    if (stopped || pageHidden()) return;
    if (frozen) resume();
    else if (es && now - lastEvent > SILENCE_MS) lost();
  }, 1000);

  /**
   * A command of the HV (`beat` only while online). A walk, a cushion, standing up or a bow is still sent while the link is
   * down: the server re-checks the account on every request, so a locked or deleted HV (AC-11.4) gets its 401 at once and
   * `apiRequest` sends them to A01 — the stream itself cannot tell (EventSource hides the status).
   */
  const post = (path: string, body: Record<string, unknown>) => {
    const { cid, status } = store();
    if (
      !cid ||
      (path === 'beat' ? status !== 'online' : status === 'replaced' || status === 'idle')
    )
      return Promise.resolve();
    return apiRequest(`/temple/live/${path}`, {
      method: 'POST',
      body: JSON.stringify({ cid, ...body }),
    }).catch((err: unknown) => {
      if (err instanceof ApiError && err.code === TEMPLE_ERROR_CODES.SEAT_TAKEN) throw err;
      if (err instanceof ApiError && err.code === TEMPLE_ERROR_CODES.NOT_IN) lost();
    });
  };

  const beat = window.setInterval(() => {
    void post('beat', {});
  }, BEAT_MS);

  const leaveNow = () => {
    const { cid } = store();
    if (!cid) return;
    void fetch('/api/temple/live/leave', {
      method: 'POST',
      keepalive: true,
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ cid }),
    }).catch(() => undefined);
  };
  const onPageHide = () => leaveNow();
  const onPageShow = (e: PageTransitionEvent) => {
    if (e.persisted) resume();
  };
  const onVisibility = () => {
    if (pageHidden()) clearRetry();
    else resume();
  };
  const onOffline = () => {
    clearRetry();
    if (es) lost();
  };
  window.addEventListener('pagehide', onPageHide);
  window.addEventListener('pageshow', onPageShow);
  window.addEventListener('online', resume);
  window.addEventListener('offline', onOffline);
  document.addEventListener('visibilitychange', onVisibility);
  document.addEventListener('resume', onVisibility);

  /** Ends this page's stream and timers (no leave, no status change). */
  const dispose = () => {
    stopped = true;
    window.clearInterval(watch);
    window.clearInterval(beat);
    clearRetry();
    window.removeEventListener('pagehide', onPageHide);
    window.removeEventListener('pageshow', onPageShow);
    window.removeEventListener('online', resume);
    window.removeEventListener('offline', onOffline);
    document.removeEventListener('visibilitychange', onVisibility);
    document.removeEventListener('resume', onVisibility);
    close();
  };
  const self = { dispose };
  current = self;

  open();

  return {
    stop(leave) {
      if (stopped) return;
      dispose();
      if (current === self) current = null;
      if (leave) leaveNow();
      store().setStatus('idle');
    },
    takeover() {
      if (stopped) return;
      attempts = 0;
      store().setStatus('connecting');
      open();
    },
    move(from, to) {
      void post('move', { from, to });
    },
    async sit(seat) {
      try {
        await post('sit', { seat });
        return true;
      } catch {
        return false;
      }
    },
    stand() {
      void post('stand', {});
    },
    bow(times) {
      void post('bow', { times });
    },
  };
}
