import {
  type ChibiFigure,
  DEFAULT_FIGURE,
  type DrawableFigure,
  PROFILE_MESSAGES as M,
  myFigureSchema,
} from '@sat/shared';
import { create } from 'zustand';
import { ApiError, apiRequest } from '../../lib/api-client';

type Status = 'idle' | 'loading' | 'ok' | 'error';

interface FigureState {
  status: Status;
  /** The saved figure; null = the HV uses the default figure. */
  saved: ChibiFigure | null;
  /** What the preview shows (unsaved choices). */
  draft: DrawableFigure;
  busy: boolean;
  load: () => Promise<void>;
  setDraft: (f: DrawableFigure) => void;
  /** AC-16.8 */
  discard: () => void;
  /** AC-17.1; resolves to an error message or null. */
  save: () => Promise<string | null>;
  /** AC-17.2; resolves to an error message or null. */
  reset: () => Promise<string | null>;
}

const failure = (err: unknown): string =>
  err instanceof ApiError && err.status === 400 ? M.figureInvalid : M.figureSaveFailed;

/** 011 "Nhân vật của tôi" (REQ-16, REQ-17). */
export const useFigureStore = create<FigureState>()((set, get) => ({
  status: 'idle',
  saved: null,
  draft: DEFAULT_FIGURE,
  busy: false,
  load: async () => {
    set({ status: 'loading' });
    try {
      const r = myFigureSchema.parse(await apiRequest<unknown>('/me/figure'));
      set({ status: 'ok', saved: r.figure, draft: r.figure ?? DEFAULT_FIGURE });
    } catch {
      set({ status: 'error' });
    }
  },
  setDraft: (draft) => set({ draft }),
  discard: () => set({ draft: get().saved ?? DEFAULT_FIGURE }),
  save: async () => {
    const draft = get().draft;
    set({ busy: true });
    try {
      const r = myFigureSchema.parse(
        await apiRequest<unknown>('/me/figure', { method: 'PUT', body: JSON.stringify(draft) }),
      );
      set({ busy: false, saved: r.figure, draft: r.figure ?? DEFAULT_FIGURE });
      return null;
    } catch (err) {
      set({ busy: false });
      return failure(err);
    }
  },
  reset: async () => {
    set({ busy: true });
    try {
      await apiRequest<unknown>('/me/figure', { method: 'DELETE' });
      set({ busy: false, saved: null, draft: DEFAULT_FIGURE });
      return null;
    } catch (err) {
      set({ busy: false });
      return failure(err);
    }
  },
}));
