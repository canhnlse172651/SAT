import { convCompleteResponseSchema, convProgressSchema, convTopic } from '@sat/shared';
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
  /** Situations completed today (Vietnam day): S29 and the map label show today's status, 0 again at 00:00. */
  today: Record<string, true>;
  save: SaveState;
  load: (opts?: { quiet?: boolean }) => Promise<void>;
  /** The run reached its last line: record it, retrying every 3 s until it is stored (AC-10.5). */
  complete: (situationId: string, mistakes: number) => void;
  /** Leaving S30 stops the retries (a run left before it was stored is not recorded — spec §8). */
  stopRetry: () => void;
}

let retryTimer: number | null = null;

/** 022 progress of the HV (REQ-10): S26 labels "Hôm nay {x}/{n}", S29 today's status and best run, "Lần tốt nhất". */
export const useProgressStore = create<ProgressStore>()((set, get) => ({
  status: 'idle',
  best: {},
  today: {},
  save: 'idle',

  load: async (opts = {}) => {
    if (!opts.quiet) set({ status: 'loading' });
    try {
      const res = convProgressSchema.parse(await apiRequest<unknown>('/conversation/progress'));
      set({
        status: 'ok',
        best: Object.fromEntries(res.situations.map((s) => [s.id, s.best])),
        today: Object.fromEntries(
          res.situations.filter((s) => s.today).map((s) => [s.id, true as const]),
        ),
      });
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
      today: { ...get().today, [situationId]: true },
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

/** "{x}" of "Hôm nay {x}/{n}": the topic's situations completed today. */
export function todayCount(today: Record<string, true>, topicId: string): number {
  return convTopic(topicId)?.situations.filter((s) => today[s.id]).length ?? 0;
}
