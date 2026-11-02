import {
  type PriceRow,
  STORE_MESSAGES,
  formatNumber,
  formatVnTime,
  itemName,
  priceListSchema,
  priceRowSchema,
} from '@sat/shared';
import { create } from 'zustand';
import { ApiError, apiRequest } from '../../lib/api-client';
import { useToastStore } from '../toast/toast-store';

type Status = 'idle' | 'loading' | 'ok' | 'error';

/** Per-row outcome under the input: the AC-14.5 message or the AC-14.6 conflict (with "Tải lại"). */
export interface RowNote {
  kind: 'invalid' | 'conflict' | 'failed';
  message: string;
}

interface PricesState {
  status: Status;
  rows: PriceRow[];
  /** What the GV typed, per item, while it differs from nothing saved yet (AC-14.3). */
  drafts: Record<string, string>;
  notes: Record<string, RowNote>;
  saving: Record<string, boolean>;
  load: () => Promise<void>;
  setDraft: (itemId: string, value: string) => void;
  save: (itemId: string) => Promise<void>;
  restore: (itemId: string) => Promise<boolean>;
  /** "Tải lại" after a conflict: the newest prices; the row shows the saved price again (AC-14.6). */
  reload: (itemId: string) => Promise<void>;
  /** "Rời trang" drops what was not saved (AC-15.4). */
  discard: () => void;
}

export const PRICES_TEXT = {
  intro: 'Giá áp dụng cho các lần mua sau khi lưu. Học viên đã mua giữ nguyên món đã mua.',
  unsaved: 'Chưa lưu',
  leave: 'Có giá chưa lưu. Rời trang mà không lưu?',
  loadError: 'Không tải được giá Cửa hàng. Vui lòng thử lại.',
  saveFailed: 'Chưa lưu được giá. Vui lòng thử lại.',
  saved: (name: string, p: number) => `Đã lưu giá ${name}: ${formatNumber(p)} xu.`,
  restoreAsk: (name: string, p: number) =>
    `Khôi phục giá mặc định ${formatNumber(p)} xu cho ${name}?`,
  restored: (name: string) => `Đã khôi phục giá mặc định cho ${name}.`,
  conflict: (at: string) =>
    `Giá của món này vừa được cập nhật lúc ${at} ở một cửa sổ khác. Tải lại để xem giá mới nhất trước khi lưu.`,
} as const;

/** AC-14.5: a whole number of xu from 10 to 100.000 (digits only; "1.000" style is not accepted). */
export function parsePrice(text: string): number | null {
  const t = text.trim();
  if (!/^\d{1,6}$/.test(t)) return null;
  const n = Number(t);
  return n >= 10 && n <= 100_000 ? n : null;
}

/** AC-14.3: the row differs from its saved price. */
export const isDirty = (row: PriceRow, draft: string | undefined): boolean =>
  draft !== undefined && draft.trim() !== String(row.price);

const without = <T>(rec: Record<string, T>, key: string): Record<string, T> => {
  const next = { ...rec };
  delete next[key];
  return next;
};

/** 017 T28 "Giá Cửa hàng" (REQ-14, REQ-15): the workspace's 28 prices, saved and restored one row at a time. */
export const usePricesStore = create<PricesState>()((set, get) => {
  const replace = (row: PriceRow) =>
    set((s) => ({ rows: s.rows.map((r) => (r.id === row.id ? row : r)) }));
  const fail = (itemId: string, err: unknown) => {
    if (err instanceof ApiError && err.status === 409) {
      const at = (err.details as { updatedAt?: unknown } | undefined)?.updatedAt;
      const when = typeof at === 'string' ? formatVnTime(new Date(at)) : '';
      set((s) => ({
        notes: { ...s.notes, [itemId]: { kind: 'conflict', message: PRICES_TEXT.conflict(when) } },
      }));
    } else if (err instanceof ApiError && err.status === 400) {
      set((s) => ({
        notes: { ...s.notes, [itemId]: { kind: 'invalid', message: STORE_MESSAGES.priceInvalid } },
      }));
    } else {
      set((s) => ({
        notes: { ...s.notes, [itemId]: { kind: 'failed', message: PRICES_TEXT.saveFailed } },
      }));
    }
  };

  return {
    status: 'idle',
    rows: [],
    drafts: {},
    notes: {},
    saving: {},
    load: async () => {
      set({ status: 'loading' });
      try {
        const { items } = priceListSchema.parse(await apiRequest<unknown>('/store/prices'));
        set({ status: 'ok', rows: items });
      } catch {
        set({ status: 'error' });
      }
    },
    setDraft: (itemId, value) =>
      set((s) => ({ drafts: { ...s.drafts, [itemId]: value }, notes: without(s.notes, itemId) })),
    save: async (itemId) => {
      const row = get().rows.find((r) => r.id === itemId);
      const draft = get().drafts[itemId];
      if (!row || draft === undefined) return;
      const price = parsePrice(draft);
      if (price === null) {
        // AC-14.5: nothing is sent, the typed value stays
        set((s) => ({
          notes: {
            ...s.notes,
            [itemId]: { kind: 'invalid', message: STORE_MESSAGES.priceInvalid },
          },
        }));
        return;
      }
      set((s) => ({ saving: { ...s.saving, [itemId]: true } }));
      try {
        const saved = priceRowSchema.parse(
          await apiRequest<unknown>(`/store/prices/${encodeURIComponent(itemId)}`, {
            method: 'PUT',
            body: JSON.stringify({ price, expectedVersion: row.version }),
          }),
        );
        replace(saved);
        set((s) => ({ drafts: without(s.drafts, itemId), notes: without(s.notes, itemId) }));
        useToastStore.getState().push(PRICES_TEXT.saved(itemName(itemId), saved.price), 'success');
      } catch (err) {
        fail(itemId, err);
      } finally {
        set((s) => ({ saving: without(s.saving, itemId) }));
      }
    },
    restore: async (itemId) => {
      const row = get().rows.find((r) => r.id === itemId);
      if (!row) return false;
      set((s) => ({ saving: { ...s.saving, [itemId]: true } }));
      try {
        const saved = priceRowSchema.parse(
          await apiRequest<unknown>(`/store/prices/${encodeURIComponent(itemId)}/restore`, {
            method: 'POST',
            body: JSON.stringify({ expectedVersion: row.version }),
          }),
        );
        replace(saved);
        set((s) => ({ drafts: without(s.drafts, itemId), notes: without(s.notes, itemId) }));
        useToastStore.getState().push(PRICES_TEXT.restored(itemName(itemId)), 'success');
        return true;
      } catch (err) {
        fail(itemId, err);
        return false;
      } finally {
        set((s) => ({ saving: without(s.saving, itemId) }));
      }
    },
    reload: async (itemId) => {
      set((s) => ({ drafts: without(s.drafts, itemId), notes: without(s.notes, itemId) }));
      try {
        const { items } = priceListSchema.parse(await apiRequest<unknown>('/store/prices'));
        set({ rows: items });
      } catch {
        set((s) => ({
          notes: { ...s.notes, [itemId]: { kind: 'failed', message: PRICES_TEXT.loadError } },
        }));
      }
    },
    discard: () => set({ drafts: {}, notes: {} }),
  };
});
