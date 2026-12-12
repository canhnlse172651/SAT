import {
  GAME_ERROR_CODES,
  TEMPLE_ERROR_CODES,
  type TemplePrayer,
  type TempleState,
  templeMyPrayersSchema,
  templeOfferingResponseSchema,
  templePrayerResponseSchema,
  templeStateSchema,
} from '@sat/shared';
import { create } from 'zustand';
import { ApiError, apiRequest } from '../../lib/api-client';
import { useMissionsStore } from '../missions/missions-store';
import { TEMPLE_TEXT } from './temple-text';

type Status = 'idle' | 'loading' | 'ok' | 'error';

export type PrayOutcome = { ok: true } | { ok: false; message: string };
export type OfferOutcome = { ok: true; amount: number } | { ok: false; message: string };

const uuid = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () =>
        Math.floor(Math.random() * 16).toString(16),
      );

interface TempleStore {
  status: Status;
  data: TempleState | null;
  /** One request id per prayer being written, kept for a resend of the same text (AC-7.6). */
  prayRetry: { text: string; requestId: string } | null;
  sending: boolean;
  /** One request id per confirmation, kept for a resend of the same amount (AC-10.2). */
  offerRetry: { amount: number; requestId: string } | null;
  offering: boolean;
  mine: TemplePrayer[];
  mineCursor: string | null;
  mineStatus: Status;
  load: (meta: { source: string }) => Promise<void>;
  pray: (text: string) => Promise<PrayOutcome>;
  offer: (amount: number) => Promise<OfferOutcome>;
  loadMine: (more?: boolean) => Promise<void>;
  reset: () => void;
}

const initial = {
  status: 'idle' as Status,
  data: null,
  prayRetry: null,
  sending: false,
  offerRetry: null,
  offering: false,
  mine: [],
  mineCursor: null,
  mineStatus: 'idle' as Status,
};

/** 024 S32 store (REQ-1, REQ-7 – REQ-10). */
export const useTempleStore = create<TempleStore>()((set, get) => ({
  ...initial,

  load: async (meta) => {
    set({ status: 'loading' });
    try {
      const q = new URLSearchParams({ source: meta.source });
      const data = templeStateSchema.parse(await apiRequest<unknown>(`/temple?${q.toString()}`));
      set({ status: 'ok', data });
    } catch {
      set({ status: 'error' });
    }
  },

  pray: async (text) => {
    if (get().sending) return { ok: false, message: '' };
    const trimmed = text.trim();
    const retry = get().prayRetry;
    const requestId = retry && retry.text === trimmed ? retry.requestId : uuid();
    set({ sending: true, prayRetry: { text: trimmed, requestId } });
    try {
      const out = templePrayerResponseSchema.parse(
        await apiRequest<unknown>('/temple/prayers', {
          method: 'POST',
          body: JSON.stringify({ requestId, text: trimmed }),
        }),
      );
      const data = get().data;
      set({
        sending: false,
        prayRetry: null,
        data: data ? { ...data, prayersToday: out.today } : data,
        // the list of "Lời cầu nguyện của tôi" is read again when opened
        mineStatus: 'idle',
      });
      void useMissionsStore.getState().check(); // 023 V26-89: "Cầu nguyện (và cúng dường) ở Chùa"
      return { ok: true };
    } catch (err) {
      set({ sending: false });
      if (err instanceof ApiError && err.code === TEMPLE_ERROR_CODES.PRAYER_LIMIT) {
        const data = get().data;
        set({ prayRetry: null, data: data ? { ...data, prayersToday: 10 } : data });
        return { ok: false, message: TEMPLE_TEXT.limit };
      }
      return { ok: false, message: TEMPLE_TEXT.sendFailed };
    }
  },

  offer: async (amount) => {
    if (get().offering) return { ok: false, message: '' };
    const retry = get().offerRetry;
    const requestId = retry && retry.amount === amount ? retry.requestId : uuid();
    set({ offering: true, offerRetry: { amount, requestId } });
    try {
      const out = templeOfferingResponseSchema.parse(
        await apiRequest<unknown>('/temple/offerings', {
          method: 'POST',
          body: JSON.stringify({ requestId, amount }),
        }),
      );
      const data = get().data;
      set({
        offering: false,
        offerRetry: null,
        data: data ? { ...data, balance: out.balance, offered: out.offered } : data,
      });
      void useMissionsStore.getState().check(); // 023 V26-89
      return { ok: true, amount };
    } catch (err) {
      set({ offering: false });
      if (err instanceof ApiError && err.code === GAME_ERROR_CODES.INSUFFICIENT_COINS) {
        // AC-10.1: the balance shown becomes the one the system has
        const balance = (err.details as { balance?: number } | undefined)?.balance;
        const data = get().data;
        if (data && typeof balance === 'number') set({ data: { ...data, balance } });
        set({ offerRetry: null });
        return { ok: false, message: TEMPLE_TEXT.insufficient(amount) };
      }
      return { ok: false, message: TEMPLE_TEXT.offerFailed };
    }
  },

  loadMine: async (more = false) => {
    const cursor = more ? get().mineCursor : null;
    set({ mineStatus: 'loading' });
    try {
      const q = cursor ? `?before=${encodeURIComponent(cursor)}` : '';
      const page = templeMyPrayersSchema.parse(await apiRequest<unknown>(`/temple/prayers${q}`));
      set({
        mineStatus: 'ok',
        mine: more ? [...get().mine, ...page.items] : page.items,
        mineCursor: page.nextCursor,
      });
    } catch {
      set({ mineStatus: 'error' });
    }
  },

  reset: () => set({ ...initial }),
}));
