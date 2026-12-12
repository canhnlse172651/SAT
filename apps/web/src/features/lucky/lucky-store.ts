import {
  GAME_ERROR_CODES,
  LUCKY_ERROR_CODES,
  LUCKY_RULES,
  type LuckyHistory,
  type LuckyState,
  addDays,
  drawInstant,
  luckyBuyResponseSchema,
  luckyHistorySchema,
  luckyStateSchema,
} from '@sat/shared';
import { create } from 'zustand';
import { ApiError, apiRequest } from '../../lib/api-client';
import { useMissionsStore } from '../missions/missions-store';
import { LUCKY_TEXT } from './lucky-text';

type Status = 'idle' | 'loading' | 'ok' | 'error';
export type LuckyMessageKind = 'info' | 'success' | 'error';

interface LuckyStore {
  status: Status;
  data: LuckyState | null;
  /** Server time − device time at the last load: the countdown never trusts the device clock (AC-6.2). */
  offsetMs: number;
  selected: number[];
  /** The line under the selection bar (REQ-5, REQ-7, REQ-8), also announced (AC-16.2). */
  message: { text: string; kind: LuckyMessageKind; at: number } | null;
  buying: boolean;
  /** The request id of the last confirmation that may not have arrived: resent with the same numbers (AC-8.5). */
  retry: { key: string; requestId: string } | null;
  historyStatus: Status;
  history: LuckyHistory['draws'];
  /** When a draw that was being held got its result while S28 was open (announced, AC-16.2). */
  resultShown: number | null;
  load: (opts?: { quiet?: boolean }) => Promise<void>;
  toggle: (n: number) => void;
  say: (text: string, kind?: LuckyMessageKind) => void;
  buy: () => Promise<boolean>;
  rollover: () => void;
  markSeen: (day: string) => Promise<void>;
  markRules: () => Promise<void>;
  loadHistory: () => Promise<void>;
  reset: () => void;
}

const initial = {
  status: 'idle' as Status,
  data: null,
  offsetMs: 0,
  selected: [],
  message: null,
  buying: false,
  retry: null,
  historyStatus: 'idle' as Status,
  history: [],
  resultShown: null,
};

/** How many numbers may still be chosen for the open draw (AC-4.4): 10 − tickets held. */
export function roomLeft(data: LuckyState | null): number {
  return LUCKY_RULES.maxTickets - (data?.open.tickets.length ?? 0);
}

/** 021 S28 store (REQ-4 – REQ-9, REQ-12, REQ-14). */
export const useLuckyStore = create<LuckyStore>()((set, get) => ({
  ...initial,

  load: async (opts = {}) => {
    if (!opts.quiet) set({ status: 'loading' });
    try {
      const data = luckyStateSchema.parse(await apiRequest<unknown>('/lucky'));
      const offsetMs = new Date(data.now).getTime() - Date.now();
      // numbers bought meanwhile (another device) leave the selection (AC-8.2)
      const selected = get().selected.filter((n) => !data.open.tickets.includes(n));
      const was = get().data?.latest;
      const shown =
        was?.status === 'drawing' && data.latest.status === 'done' ? Date.now() : get().resultShown;
      set({ status: 'ok', data, offsetMs, selected, resultShown: shown });
    } catch (err) {
      if (!opts.quiet) set({ status: 'error' });
      else if (!(err instanceof ApiError)) return;
    }
  },

  say: (text, kind = 'info') => set({ message: { text, kind, at: Date.now() } }),

  toggle: (n) => {
    const { selected, data, say } = get();
    if (!data) return;
    if (data.open.tickets.includes(n)) return; // AC-5.4
    if (selected.includes(n)) {
      set({ selected: selected.filter((s) => s !== n) }); // AC-5.2
      return;
    }
    const m = roomLeft(data);
    if (selected.length >= m) {
      if (m > 0) say(LUCKY_TEXT.limit, 'error'); // AC-5.3; with m = 0 nothing is selectable (AC-5.5)
      return;
    }
    set({ selected: [...selected, n].sort((a, b) => a - b) }); // AC-5.1
  },

  buy: async () => {
    const { data, selected, retry, say } = get();
    if (!data || selected.length === 0 || get().buying) return false;
    const day = data.open.day;
    const key = `${day}:${selected.join(',')}`;
    const requestId = retry?.key === key ? retry.requestId : crypto.randomUUID();
    set({ buying: true, retry: { key, requestId } });
    try {
      const res = luckyBuyResponseSchema.parse(
        await apiRequest<unknown>('/lucky/tickets', {
          method: 'POST',
          body: JSON.stringify({ day, numbers: selected, requestId }),
        }),
      );
      const now = get().data;
      if (now)
        set({
          data: { ...now, balance: res.balance, open: { ...now.open, tickets: res.tickets } },
          selected: [],
          // a line about the closed draw would read as if it were about the new one
          message: null,
        });
      set({ retry: null });
      say(LUCKY_TEXT.done(res.numbers.length, res.day), 'success'); // AC-7.3
      void useMissionsStore.getState().check(); // 023 V26-89: "Mua số may mắn"
      return true;
    } catch (err) {
      const now = get().data;
      if (!(err instanceof ApiError) || err.status >= 500 || err.status === 0) {
        say(LUCKY_TEXT.failed, 'error'); // AC-8.6: what was recorded shows on the next load
        void get().load({ quiet: true });
        return false;
      }
      set({ retry: null });
      const details = (err.details ?? {}) as {
        balance?: number;
        tickets?: number[];
        numbers?: number[];
        remaining?: number;
        closedDay?: string;
        openDay?: string;
      };
      const patch = (open: Partial<LuckyState['open']>, balance?: number) => {
        if (now)
          set({
            data: {
              ...now,
              balance: balance ?? now.balance,
              open: { ...now.open, ...open },
            },
          });
      };
      if (err.code === GAME_ERROR_CODES.INSUFFICIENT_COINS) {
        patch({}, details.balance);
        say(LUCKY_TEXT.insufficient, 'error'); // AC-8.1
      } else if (err.code === LUCKY_ERROR_CODES.ALREADY_BOUGHT) {
        const tickets = details.tickets ?? [];
        patch({ tickets }, details.balance);
        set({ selected: get().selected.filter((n) => !tickets.includes(n)) });
        say(LUCKY_TEXT.alreadyBought, 'error'); // AC-8.2
      } else if (err.code === LUCKY_ERROR_CODES.LIMIT) {
        patch({ tickets: details.tickets ?? now?.open.tickets ?? [] }, details.balance);
        say(LUCKY_TEXT.limitLeft(details.remaining ?? 0), 'error'); // AC-8.3
      } else if (err.code === LUCKY_ERROR_CODES.DRAW_CLOSED) {
        get().rollover();
        say(
          LUCKY_TEXT.closed(details.closedDay ?? day, details.openDay ?? addDays(day, 1)),
          'error',
        ); // AC-8.4
        void get().load({ quiet: true });
      } else {
        say(LUCKY_TEXT.failed, 'error');
        void get().load({ quiet: true });
      }
      return false;
    } finally {
      set({ buying: false });
    }
  },

  /** The countdown reached 0 (AC-6.3): the next day's draw opens, the closed draw's tickets wait for their result. */
  rollover: () => {
    const { data } = get();
    if (!data) return;
    const closed = data.open;
    const next = addDays(closed.day, 1);
    set({
      data: {
        ...data,
        open: { day: next, drawAt: drawInstant(next).toISOString(), tickets: [] },
        latest: {
          status: 'drawing',
          day: closed.day,
          drawAt: closed.drawAt,
          numbers: closed.tickets,
        },
      },
    });
  },

  markSeen: async (day) => {
    const { data } = get();
    if (data?.unseen?.day === day) set({ data: { ...data, unseen: null } });
    try {
      await apiRequest(`/lucky/results/${day}/seen`, { method: 'POST' });
    } catch {
      // the box may show once more on another device; nothing else depends on it
    }
  },

  markRules: async () => {
    const { data } = get();
    if (data) set({ data: { ...data, rulesSeen: true } });
    try {
      await apiRequest('/lucky/rules-seen', { method: 'POST' });
    } catch {
      // shown again on the next opening at worst
    }
  },

  loadHistory: async () => {
    set({ historyStatus: 'loading' });
    try {
      const res = luckyHistorySchema.parse(await apiRequest<unknown>('/lucky/history'));
      set({ historyStatus: 'ok', history: res.draws });
    } catch {
      set({ historyStatus: 'error' });
    }
  },

  reset: () => set({ ...initial }),
}));
