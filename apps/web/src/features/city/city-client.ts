import { CITY_ERROR_CODES, type CityEvent, type CityPoint } from '@sat/shared';
import { ApiError, apiRequest } from '../../lib/api-client';
import { useCityStore } from './city-store';
import { browserOffline, HEALTHY_MS, pageHidden, retryDelay } from './reconnect';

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
/**
 * No event (the server ticks every second) for this long = the link is down. AC-9.1 wants the banner within 3 s of the
 * loss, so the silence plus one watchdog step stays ≤ 3 s (the perf plan's 4 – 5 s would break AC-9.1).
 */
const SILENCE_MS = 2750;
const WATCH_MS = 250;
/** A watchdog step this late means the page was frozen meanwhile. */
const FROZEN_MS = 2000;
/** AC-9.4: give up after 60 s. Retries: `retryDelay` (≤ 5 s apart, AC-9.2). */
const GIVE_UP_MS = 60_000;

/** One id per page load: the same page reconnecting resumes its place; another tab takes over (AC-1.7). */
const TAB = Math.random().toString(36).slice(2) + Date.now().toString(36);

/** The connection of this page — one stream per page, whoever asks (perf plan P3-5). */
let current: { dispose(): void } | null = null;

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
  /** Where the HV's chibi stands now (sent on every (re)connect). */
  position: () => CityPoint | null;
}

/**
 * Opens the city stream of S26 and keeps it alive (REQ-1, REQ-9).
 *
 * Reconnecting (perf plan P3-5): retries back off with jitter (`retryDelay`, ≤ 5 s apart — AC-9.2), restart from 1 s
 * after a healthy minute, pause while the browser is offline or the page is hidden, and run at once when the network
 * comes back or the page shows again. A hidden page is not a leave (spec 020 §8 "Thẻ S26 chạy nền": the HV stays in the
 * city while the connection lasts): its stream and heartbeats go on as long as the browser keeps them; when the browser
 * cuts them the server's 9 s rule applies (AC-1.5), and the page reconnects when it shows again (REQ-9).
 */
export function connectCity(options: ConnectOptions): CityConnection {
  current?.dispose();
  const store = useCityStore.getState;
  let es: EventSource | null = null;
  let lastEvent = 0;
  let lostSince: number | null = null;
  let healthySince: number | null = null;
  let attempts = 0;
  let retryTimer: number | null = null;
  let stopped = false;
  let takeover = false;

  const clearRetry = () => {
    if (retryTimer !== null) window.clearTimeout(retryTimer);
    retryTimer = null;
  };

  const open = () => {
    if (stopped) return;
    clearRetry();
    close();
    if (typeof EventSource === 'undefined') {
      // no streaming in this browser: the map and the games still work (AC-9.4 wording)
      store().setStatus('failed');
      return;
    }
    const params = new URLSearchParams({ tab: TAB });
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
          healthySince = Date.now();
          // tells the server at once that this stream reached the page (it then keeps the place through a short drop,
          // AC-9.5; a stream that never got here is dropped at once — QA TC-004)
          sendBeat();
          void store().loadMe();
          void store().loadChannel();
        }
      });
    source.onerror = () => {
      if (es !== source) return;
      // an EventSource never shows the status of a refused stream: ask the session once per failure, so an ended session
      // (401) goes to A01 through the app's handler like every other request (spec 020 AC-1.9 — QA TC-106 2026-12-08)
      if (!stopped) apiRequest('/session').catch(() => undefined);
      lost();
    };
  };

  const close = () => {
    es?.close();
    es = null;
  };

  /** Next retry after the backoff — not while the page is hidden or the browser offline (they resume it at once). */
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
    const s = store();
    if (s.status === 'replaced' || s.status === 'failed') return;
    const now = Date.now();
    if (healthySince !== null && now - healthySince >= HEALTHY_MS) attempts = 0;
    healthySince = null;
    lostSince ??= now;
    if (now - lostSince >= GIVE_UP_MS) {
      clearRetry();
      s.setStatus('failed');
      return;
    }
    if (s.status !== 'lost') s.setStatus('lost');
    schedule();
  };

  /** Back now: the network returned or the page shows again — a dead or silent stream reconnects at once. */
  const resume = () => {
    if (stopped) return;
    const { status } = store();
    if (status === 'replaced' || status === 'failed' || status === 'idle') return;
    if (es && Date.now() - lastEvent <= SILENCE_MS) {
      // the stream lived through it: the server may be near its 9 s heartbeat limit after a throttled background
      sendBeat();
      return;
    }
    // the HV (or the network) is back: the 60 s of AC-9.4 and the backoff count from now
    lostSince = null;
    attempts = 0;
    if (status === 'online') store().setStatus('lost');
    open();
  };

  let lastWatch = Date.now();
  const watch = window.setInterval(() => {
    const now = Date.now();
    // the page was frozen (a phone's background, a long pause): back at once rather than after a backoff step
    const frozen = now - lastWatch > FROZEN_MS;
    lastWatch = now;
    if (stopped || pageHidden()) return;
    if (frozen) resume();
    else if (es && now - lastEvent > SILENCE_MS) lost();
    else if (
      !es &&
      lostSince !== null &&
      Date.now() - lostSince >= GIVE_UP_MS &&
      store().status === 'lost'
    )
      lost();
  }, WATCH_MS);

  function sendBeat() {
    const { cid, status } = store();
    if (stopped || !cid || status !== 'online') return;
    apiRequest('/city/beat', { method: 'POST', body: JSON.stringify({ cid }) }).catch(
      (err: unknown) => {
        if (err instanceof ApiError && err.code === CITY_ERROR_CODES.NOT_IN_CITY) lost();
      },
    );
  }
  const beat = window.setInterval(sendBeat, BEAT_MS);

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
  // a page restored from the back-forward cache left at `pagehide`: it joins again
  const onPageShow = (e: PageTransitionEvent) => {
    if (e.persisted) resume();
  };
  const onVisibility = () => {
    if (pageHidden()) clearRetry();
    else resume();
  };
  const onOnline = () => resume();
  const onOffline = () => {
    clearRetry();
    // the browser knows the network is gone: the banner shows at once (AC-9.1), retries wait for `online`
    if (es || store().status === 'online') lost();
  };
  window.addEventListener('pagehide', onPageHide);
  window.addEventListener('pageshow', onPageShow);
  window.addEventListener('online', onOnline);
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
    window.removeEventListener('online', onOnline);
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
    retry() {
      if (stopped) return;
      lostSince = null;
      attempts = 0;
      store().setStatus('lost');
      open();
    },
    takeover() {
      if (stopped) return;
      takeover = true;
      lostSince = null;
      attempts = 0;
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
