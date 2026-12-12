import { type TempleAdminList, templeAdminListSchema, templeReadResponseSchema } from '@sat/shared';
import { create } from 'zustand';
import { apiRequest } from '../../lib/api-client';

type Status = 'idle' | 'loading' | 'ok' | 'error';

export interface PrayerFilters {
  q: string;
  student: string;
  /** Vietnam days 'YYYY-MM-DD' or ''. */
  from: string;
  to: string;
}

export const NO_FILTERS: PrayerFilters = { q: '', student: '', from: '', to: '' };

interface PrayersStore {
  status: Status;
  data: TempleAdminList | null;
  page: number;
  filters: PrayerFilters;
  /** Ids whose read state is being saved. */
  saving: string[];
  markError: string | null;
  load: (page?: number, filters?: PrayerFilters) => Promise<void>;
  setRead: (id: string, read: boolean) => Promise<boolean>;
  reset: () => void;
}

/** 024 T29 store (REQ-12, REQ-13). */
export const usePrayersStore = create<PrayersStore>()((set, get) => ({
  status: 'idle',
  data: null,
  page: 1,
  filters: NO_FILTERS,
  saving: [],
  markError: null,

  load: async (page = get().page, filters = get().filters) => {
    set({ status: get().data ? get().status : 'loading', page, filters });
    if (!get().data) set({ status: 'loading' });
    const q = new URLSearchParams({ page: String(page) });
    if (filters.q.trim()) q.set('q', filters.q.trim());
    if (filters.student) q.set('student', filters.student);
    if (filters.from) q.set('from', filters.from);
    if (filters.to) q.set('to', filters.to);
    try {
      const data = templeAdminListSchema.parse(
        await apiRequest<unknown>(`/temple-prayers?${q.toString()}`),
      );
      // a later request may have started meanwhile: keep only the latest
      if (get().page !== page || get().filters !== filters) return;
      set({ status: 'ok', data });
    } catch {
      if (get().page !== page || get().filters !== filters) return;
      set({ status: 'error', data: null });
    }
  },

  setRead: async (id, read) => {
    set({ saving: [...get().saving, id], markError: null });
    try {
      const out = templeReadResponseSchema.parse(
        await apiRequest<unknown>(`/temple-prayers/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ read }),
        }),
      );
      const data = get().data;
      if (data)
        set({
          data: {
            ...data,
            unread: out.unread,
            items: data.items.map((r) => (r.id === id ? { ...r, read: out.read } : r)),
          },
        });
      return true;
    } catch {
      set({ markError: id });
      return false;
    } finally {
      set({ saving: get().saving.filter((x) => x !== id) });
    }
  },

  reset: () =>
    set({ status: 'idle', data: null, page: 1, filters: NO_FILTERS, saving: [], markError: null }),
}));
