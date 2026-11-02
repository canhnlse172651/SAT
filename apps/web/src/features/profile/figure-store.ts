import {
  type ChibiFigure,
  DEFAULT_FIGURE,
  type DrawableFigure,
  PROFILE_MESSAGES as M,
  figureEquals,
  myFigureSchema,
  ownedFigureItemsSchema,
} from '@sat/shared';
import { create } from 'zustand';
import { ApiError, apiRequest } from '../../lib/api-client';

type Status = 'idle' | 'loading' | 'ok' | 'error';

interface FigureState {
  status: Status;
  /** The saved figure; null = the HV uses the default figure. */
  saved: ChibiFigure | null;
  /** What the modal's preview shows (unsaved choices). */
  draft: DrawableFigure;
  busy: boolean;
  /** "Trang bị của tôi": ids of the items the HV owns (017), fresh at every opening (AC-16.12, AC-17.10). */
  items: { status: Status; ids: readonly string[] };
  load: () => Promise<void>;
  loadItems: () => Promise<void>;
  setDraft: (f: DrawableFigure) => void;
  /** AC-16.8 */
  discard: () => void;
  /** AC-17.1; resolves to an error message or null. */
  save: () => Promise<string | null>;
  /** AC-17.2; resolves to an error message or null. */
  reset: () => Promise<string | null>;
}

/** AC-17.4 (refused: invalid choice or an item not owned) vs AC-17.5 (network / server). */
const failure = (err: unknown): string =>
  err instanceof ApiError && err.status === 400 ? M.figureInvalid : M.figureSaveFailed;

/** 011 "Nhân vật của tôi" (REQ-16, REQ-17): one store for the S10 area and the modal, so a save shows at once. */
export const useFigureStore = create<FigureState>()((set, get) => ({
  status: 'idle',
  saved: null,
  draft: DEFAULT_FIGURE,
  busy: false,
  items: { status: 'idle', ids: [] },
  load: async () => {
    set({ status: 'loading' });
    try {
      const r = myFigureSchema.parse(await apiRequest<unknown>('/me/figure'));
      set({ status: 'ok', saved: r.figure, draft: r.figure ?? DEFAULT_FIGURE });
    } catch {
      set({ status: 'error' });
    }
  },
  loadItems: async () => {
    set((s) => ({ items: { status: 'loading', ids: s.items.ids } }));
    try {
      const r = ownedFigureItemsSchema.parse(await apiRequest<unknown>('/me/figure/items'));
      set({ items: { status: 'ok', ids: r.itemIds } });
    } catch {
      set({ items: { status: 'error', ids: [] } });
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
      // AC-17.5: the unsaved choices stay on the preview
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

/**
 * AC-16.7: the modal's figure differs from the saved one (or the default figure), colours hidden on the figure aside.
 * The S10 host uses it to guard closing and leaving (AC-17.6).
 */
export const useFigureDirty = (): boolean =>
  useFigureStore((s) => s.status === 'ok' && !figureEquals(s.draft, s.saved ?? DEFAULT_FIGURE));

/** NFR-9 performance marks (`fg:*`), read by QA. */
export const figureMark = (name: string): void => {
  if (typeof performance !== 'undefined' && typeof performance.mark === 'function')
    performance.mark(name);
};
