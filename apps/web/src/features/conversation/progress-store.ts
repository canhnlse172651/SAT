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
  /** Leaving S30 stops the retries (a branch left before it was stored is not recorded — spec §8). */
  stopRetry: () => void;
}

/** Saves in flight by `<situation>:<n>` and their retry timers (V26-58: one per finished branch). */
const pending = new Map<string, 'saving' | 'retrying'>();
const timers = new Map<string, number>();
let seq = 0;

/** The worst state of the saves in flight; `done` when none is left. */
function saveState(done: SaveState = 'saved'): SaveState {
  const states = [...pending.values()];
  if (states.includes('retrying')) return 'retrying';
  if (states.includes('saving')) return 'saving';
  return done;
}

/** 022 progress of the HV (REQ-10): S26 labels "{x}/3", S30 "Đã hoàn thành {x}/3", done marks and "Lần tốt nhất". */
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
    });
    // V26-58: several branches of one visit may be saving at once, each with its own retry loop (AC-10.5)
    seq += 1;
    const key = `${situationId}:${seq}`;
    pending.set(key, 'saving');
    set({ save: saveState() });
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
        timers.delete(key);
        if (!pending.has(key)) return; // left S30 meanwhile
        pending.delete(key);
        set({
          best: { ...get().best, [res.id]: Math.min(res.best, get().best[res.id] ?? res.best) },
          save: saveState('saved'),
        });
        void useMissionsStore.getState().check(); // 023 AC-12.1
      } catch {
        if (!pending.has(key)) return;
        pending.set(key, 'retrying');
        set({ save: saveState() });
        if (attempts === 1 || attempts % 10 === 0)
          void logEvent({ type: 'saveRetry', situationId, attempts });
        timers.set(
          key,
          window.setTimeout(() => void attempt(), RETRY_MS),
        );
      }
    };
    void attempt();
  },

  stopRetry: () => {
    for (const t of timers.values()) window.clearTimeout(t);
    timers.clear();
    pending.clear();
    if (get().save === 'retrying' || get().save === 'saving') set({ save: 'idle' });
  },
}));

/** "{x}/3" of a topic: its completed situations. */
export function doneCount(best: Record<string, number>, topicId: string): number {
  return [1, 2, 3].filter((k) => best[`${topicId}-${k}`] !== undefined).length;
}
