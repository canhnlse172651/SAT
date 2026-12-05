import { convProgressSchema, convTopic } from '@sat/shared';
import { create } from 'zustand';
import { apiRequest } from '../../lib/api-client';

type Status = 'idle' | 'loading' | 'ok' | 'error';

interface ProgressStore {
  status: Status;
  /** Best run (fewest mistakes) of every completed situation of the HV (AC-10.1). */
  best: Record<string, number>;
  /** Situations completed today (Vietnam day): the map label shows today's status, 0 again at 00:00. */
  today: Record<string, true>;
  load: (opts?: { quiet?: boolean }) => Promise<void>;
}

/** 022 progress of the HV (REQ-10): the S26 labels "Hôm nay {x}/{n}". */
export const useProgressStore = create<ProgressStore>()((set) => ({
  status: 'idle',
  best: {},
  today: {},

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
}));

/** "{x}" of "Hôm nay {x}/{n}": the topic's situations completed today. */
export function todayCount(today: Record<string, true>, topicId: string): number {
  return convTopic(topicId)?.situations.filter((s) => today[s.id]).length ?? 0;
}
