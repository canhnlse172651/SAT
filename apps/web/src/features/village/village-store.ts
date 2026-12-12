import { create } from 'zustand';
import { importWithRetry } from '../../lib/load-with-retry';
import { useGameStore } from '../game/game-store';
import { useQuizStore } from '../quiz/quiz-store';
import type { ItemId, VillageItem } from './village-items';

/** The loading screen has to stay at least this long (AC-7.1) … */
export const MIN_LOADING_MS = 600;
/** … and gives up after this long (AC-7.2). */
export const LOADING_LIMIT_MS = 15_000;

type Loading = { item: VillageItem; failed: boolean } | null;

interface VillageState {
  /** Building last opened from S26: it gets the focus when the HV comes back (AC-8.5, NFR-6). */
  lastItem: ItemId | null;
  setLastItem: (id: ItemId | null) => void;
  /** The loading screen of a game being opened (AC-7.1 – AC-7.3). */
  loading: Loading;
  /** Opens the lobby data of a game; resolves true when the lobby may open, false when the HV went back meanwhile. */
  prepare: (item: VillageItem) => Promise<boolean>;
  cancel: () => void;
}

let attempt = 0;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** 019 S26: the building to focus on return and the loading screen of a game. Balance and rounds come from 017 / 018. */
export const useVillageStore = create<VillageState>()((set) => ({
  lastItem: null,
  setLastItem: (lastItem) => set({ lastItem }),
  loading: null,
  cancel: () => {
    attempt++;
    set({ loading: null });
  },
  prepare: async (item) => {
    const mine = ++attempt;
    set({ loading: { item, failed: false }, lastItem: item.id });
    const started = performance.now();
    const work = Promise.all([
      // V26-99 P3-2: the lobby's chunk retried on a weak network (a stale chunk after a release reloads once)
      importWithRetry(() => import('./LobbyPage')),
      (async () => {
        await useGameStore.getState().load();
        if (useGameStore.getState().status !== 'ok') throw new Error('lobby');
      })(),
      item.id === 'quiz' ? useQuizStore.getState().loadPlaying() : Promise.resolve(),
    ]);
    let timer = 0;
    const limit = new Promise<never>((_, reject) => {
      timer = window.setTimeout(() => reject(new Error('timeout')), LOADING_LIMIT_MS);
    });
    try {
      await Promise.race([work, limit]);
      const rest = MIN_LOADING_MS - (performance.now() - started);
      if (rest > 0) await sleep(rest);
      return mine === attempt;
    } catch {
      if (mine === attempt) set({ loading: { item, failed: true } });
      return false;
    } finally {
      window.clearTimeout(timer);
    }
  },
}));
