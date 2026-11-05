import { CITY_ERROR_CODES, type CityEvent, type CityPoint } from '@sat/shared';
import { ApiError, apiRequest } from '../../lib/api-client';
import { useCityStore } from './city-store';

/** Event names of `GET /api/city/stream` (ADR-0013). */
const EVENTS: CityEvent['type'][] = [
  'hello',
  'tick',
  'join',
  'leave',
  'move',
  'busy',
  'channel',
  'purged',
  'invite',
  'inviteClosed',
  'chatOpen',
  'chatMessage',
  'chatClosed',
  'replaced',
];

/** Heartbeat (AC-1.5): the server drops a player after 9 s without one. */
const BEAT_MS = 3000;
/** No event (the server ticks every second) for this long = the link is down (AC-9.1: banner within 3 s). */
const SILENCE_MS = 2500;
/** AC-9.2: retry at least every 5 s; AC-9.4: give up after 60 s. */
const RETRY_MS = 2000;
const GIVE_UP_MS = 60_000;

/** One id per page load: the same page reconnecting resumes its place; another tab takes over (AC-1.7). */
const TAB = Math.random().toString(36).slice(2) + Date.now().toString(36);

export interface CityConnection {
  /** Stop for good; `leave` tells the server at once (AC-1.4). */
  stop(leave: boolean): void;
  /** "Thử lại" after giving up (AC-9.4). */
  retry(): void;
  /** "Dùng ở đây" (AC-1.7). */
  takeover(): void;
  /** Tell the server about a walk of the HV's own chibi (or a stop). */
  walk(to: CityPoint | null): void;
}

export interface ConnectOptions {
  mode: '3d' | '2d';
  /** Where the HV's chibi stands now (sent on every (re)connect). */
  position: () => CityPoint | null;
}

/** Opens the city stream of S26 and keeps it alive (REQ-1, REQ-9). */
export function connectCity(options: ConnectOptions): CityConnection {
  const store = useCityStore.getState;
  let es: EventSource | null = null;
  let lastEvent = 0;
  let lostSince: number | null = null;
  let retryTimer: number | null = null;
  let stopped = false;
  let takeover = false;

  const open = () => {
    if (stopped) return;
    if (typeof EventSource === 'undefined') {
      // no streaming in this browser: the map and the games still work (AC-9.4 wording)
      store().setStatus('failed');
      return;
    }
    const params = new URLSearchParams({ tab: TAB, mode: options.mode });
    const at = options.position();
    if (at) {
      params.set('x', at.x.toFixed(2));
      params.set('z', at.z.toFixed(2));
    }
    if (takeover) params.set('takeover', '1');
    takeover = false;
    const source = new EventSource(`/api/city/stream?${params.toString()}`);
    es = source;
    lastEvent = Date.now();
    for (const type of EVENTS)
      source.addEventListener(type, (ev) => {
        if (es !== source) return;
        lastEvent = Date.now();
        let data: CityEvent;
        try {
          data = JSON.parse((ev as MessageEvent<string>).data) as CityEvent;
        } catch {
          return;
        }
        if (data.type === 'replaced') {
          close();
          store().handle(data);
          return;
        }
        store().handle(data);
        if (data.type === 'hello') {
          lostSince = null;
          void store().loadMe();
          void store().loadChannel();
        }
      });
    source.onerror = () => {
      if (es === source) lost();
    };
  };

  const close = () => {
    es?.close();
    es = null;
  };

  const lost = () => {
    if (stopped) return;
    close();
    const s = store();
    if (s.status === 'replaced') return;
    lostSince ??= Date.now();
    if (Date.now() - lostSince >= GIVE_UP_MS) {
      s.setStatus('failed');
      return;
    }
    if (s.status !== 'lost') s.setStatus('lost');
    if (retryTimer === null)
      retryTimer = window.setTimeout(() => {
        retryTimer = null;
        open();
      }, RETRY_MS);
  };

  const watch = window.setInterval(() => {
    if (!es || stopped) return;
    if (Date.now() - lastEvent > SILENCE_MS) lost();
  }, 500);

  const beat = window.setInterval(() => {
    const { cid, status } = store();
    if (stopped || !cid || status !== 'online') return;
    apiRequest('/city/beat', { method: 'POST', body: JSON.stringify({ cid }) }).catch(
      (err: unknown) => {
        if (err instanceof ApiError && err.code === CITY_ERROR_CODES.NOT_IN_CITY) lost();
      },
    );
  }, BEAT_MS);

  const leaveNow = () => {
    const { cid } = store();
    if (!cid) return;
    void fetch('/api/city/leave', {
      method: 'POST',
      keepalive: true,
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ cid }),
    }).catch(() => undefined);
  };
  // closing the tab or the browser leaves at once when it can (AC-1.5 is the fallback)
  const onPageHide = () => leaveNow();
  window.addEventListener('pagehide', onPageHide);

  open();

  return {
    stop(leave) {
      stopped = true;
      window.clearInterval(watch);
      window.clearInterval(beat);
      if (retryTimer !== null) window.clearTimeout(retryTimer);
      window.removeEventListener('pagehide', onPageHide);
      if (leave) leaveNow();
      close();
      store().setStatus('idle');
    },
    retry() {
      lostSince = null;
      store().setStatus('lost');
      open();
    },
    takeover() {
      takeover = true;
      lostSince = null;
      store().setStatus('connecting');
      open();
    },
    walk(to) {
      const { cid, status } = store();
      if (!cid || status !== 'online') return;
      void apiRequest('/city/move', {
        method: 'POST',
        body: JSON.stringify(to ? { cid, to } : { cid, stop: true }),
      }).catch(() => undefined);
    },
  };
}
