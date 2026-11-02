import { type StoreCatalogue, storeCatalogueSchema } from '@sat/shared';
import { create } from 'zustand';
import { apiRequest } from '../../lib/api-client';

type Status = 'idle' | 'loading' | 'ok' | 'error';

interface StoreState {
  status: Status;
  catalogue: StoreCatalogue | null;
  load: () => Promise<void>;
}

/** 017 S24 "Cửa hàng" (REQ-9 – REQ-11, REQ-16): the catalogue at the workspace's prices. */
export const useStoreStore = create<StoreState>()((set) => ({
  status: 'idle',
  catalogue: null,
  load: async () => {
    set({ status: 'loading' });
    try {
      set({
        status: 'ok',
        catalogue: storeCatalogueSchema.parse(await apiRequest<unknown>('/store')),
      });
    } catch {
      set({ status: 'error' });
    }
  },
}));

export const STORE_TEXT = {
  loadFailed: 'Không tải được Cửa hàng. Vui lòng thử lại.',
  owned: 'Đã sở hữu',
  premium: 'Cao cấp',
} as const;
