import { convCompleteResponseSchema, convProgressSchema } from '@sat/shared';
import { create } from 'zustand';
import { apiRequest } from '../../lib/api-client';
import { useMissionsStore } from '../missions/missions-store';
import { logEvent } from './events';

type Status = 'idle' | 'loading' | 'ok' | 'error';
export type SaveState = 'idle' | 'saving' | 'saved' | 'retrying';

const RETRY_MS = 3000;

interface ProgressStore {
  status: Status;
  /** Best run (fewest mistakes) of every completed situation of the HV (AC-10.1). */
  best: Record<string, number>;
  save: SaveState;
  load: (opts?: { quiet?: boolean }) => Promise<void>;
  /** The run reached its last line: record it, retrying every 3 s until it is stored (AC-10.5). */
  complete: (situationId: string, mistakes: number) => void;
  /** Leaving S30 stops the retries (a run left before it was stored is not recorded — spec §8). */
  stopRetry: () => void;
}

let retryTimer: number | null = null;

/** 022 progress of the HV (REQ-10): S26 labels "{x}/3", S29 status and best run, S30 "Lần tốt nhất". */
export const useProgressStore = create<ProgressStore>()((set, get) => ({
  status: 'idle',
  best: {},
  save: 'idle',

  load: async (opts = {}) => {
    if (!opts.quiet) set({ status: 'loading' });
    try {
      const res = convProgressSchema.parse(await apiRequest<unknown>('/conversation/progress'));
      set({ status: 'ok', best: Object.fromEntries(res.situations.map((s) => [s.id, s.best])) });
    } catch {
      if (!opts.quiet) set({ status: 'error' });
    }
  },

  complete: (situationId, mistakes) => {
    // the review shows the best run with this one at once (AC-9.1)
    const before = get().best[situationId];
    set({
      best: {
        ...get().best,
        [situationId]: before === undefined ? mistakes : Math.min(before, mistakes),
      },
      save: 'saving',
    });
    let attempts = 0;
    const attempt = async () => {
      attempts += 1;
      try {
        const res = convCompleteResponseSchema.parse(
          await apiRequest<unknown>(`/conversation/progress/${situationId}`, {
            method: 'POST',
            body: JSON.stringify({ mistakes }),
          }),
        );
        retryTimer = null;
        set({ best: { ...get().best, [res.id]: res.best }, save: 'saved' });
        void useMissionsStore.getState().check(); // 023 AC-12.1
      } catch {
        set({ save: 'retrying' });
        if (attempts === 1 || attempts % 10 === 0)
          void logEvent({ type: 'saveRetry', situationId, attempts });
        retryTimer = window.setTimeout(() => void attempt(), RETRY_MS);
      }
    };
    get().stopRetry();
    void attempt();
  },

  stopRetry: () => {
    if (retryTimer !== null) window.clearTimeout(retryTimer);
    retryTimer = null;
    if (get().save === 'retrying' || get().save === 'saving') set({ save: 'idle' });
  },
}));

/** "{x}/3" of a topic: its completed situations. */
export function doneCount(best: Record<string, number>, topicId: string): number {
  return [1, 2, 3].filter((k) => best[`${topicId}-${k}`] !== undefined).length;
}
