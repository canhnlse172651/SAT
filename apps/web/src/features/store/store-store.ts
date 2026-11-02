import {
  GAME_ERROR_CODES,
  STORE_MESSAGES,
  type StoreCatalogue,
  purchaseOutcomeSchema,
  storeCatalogueSchema,
} from '@sat/shared';
import { create } from 'zustand';
import { ApiError, apiRequest } from '../../lib/api-client';

type Status = 'idle' | 'loading' | 'ok' | 'error';

/** What a purchase came to (AC-10.2, AC-10.5 – AC-10.9). */
export type PurchaseResult = { ok: true } | { ok: false; message: string; retry: boolean };

interface StoreState {
  status: Status;
  catalogue: StoreCatalogue | null;
  load: () => Promise<void>;
  /** One confirmed purchase; the same `requestId` on a retry (AC-10.8). */
  purchase: (itemId: string, price: number, requestId: string) => Promise<PurchaseResult>;
}

const details = (err: ApiError): Record<string, unknown> =>
  ((err as unknown as { details?: Record<string, unknown> }).details ?? {}) as Record<
    string,
    unknown
  >;

/** 017 S24 "Cửa hàng" (REQ-9 – REQ-11, REQ-16): the catalogue at the workspace's prices and buying. */
export const useStoreStore = create<StoreState>()((set, get) => ({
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
  purchase: async (itemId, price, requestId) => {
    const patch = (fn: (c: StoreCatalogue) => StoreCatalogue) => {
      const c = get().catalogue;
      if (c) set({ catalogue: fn(c) });
    };
    try {
      const out = purchaseOutcomeSchema.parse(
        await apiRequest<unknown>('/store/purchases', {
          method: 'POST',
          body: JSON.stringify({ itemId, price, requestId }),
        }),
      );
      // AC-10.2, AC-8.3: the new balance and "Đã sở hữu" at once
      patch((c) => ({
        ...c,
        balance: out.wallet.balance,
        items: c.items.map((i) => (i.id === itemId ? { ...i, owned: true } : i)),
      }));
      return { ok: true };
    } catch (err) {
      if (!(err instanceof ApiError) || err.status === 0 || err.status >= 500)
        return { ok: false, message: STORE_MESSAGES.purchaseFailed, retry: true }; // AC-10.9
      const d = details(err);
      if (err.code === GAME_ERROR_CODES.INSUFFICIENT_COINS) {
        if (typeof d['balance'] === 'number')
          patch((c) => ({ ...c, balance: d['balance'] as number }));
        return { ok: false, message: STORE_MESSAGES.notEnoughCoins, retry: false };
      }
      if (err.code === GAME_ERROR_CODES.ALREADY_OWNED) {
        patch((c) => ({
          ...c,
          items: c.items.map((i) => (i.id === itemId ? { ...i, owned: true } : i)),
        }));
        return { ok: false, message: STORE_MESSAGES.alreadyOwned, retry: false };
      }
      if (err.code === GAME_ERROR_CODES.PRICE_CHANGED) {
        const now = d['price'];
        if (typeof now === 'number')
          patch((c) => ({
            ...c,
            items: c.items.map((i) => (i.id === itemId ? { ...i, price: now } : i)),
          }));
        return { ok: false, message: STORE_MESSAGES.priceChanged, retry: false };
      }
      return { ok: false, message: STORE_MESSAGES.purchaseFailed, retry: true };
    }
  },
}));

export const STORE_TEXT = {
  loadFailed: STORE_MESSAGES.loadFailed,
  owned: 'Đã sở hữu',
  premium: 'Cao cấp',
  earnMore: 'Chơi trò chơi để nhận thêm xu.',
} as const;
