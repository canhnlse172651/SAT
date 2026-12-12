import type { NavigateFunction } from 'react-router';
import { SCREENS } from '../../app/screens';

/** S26 "Giải trí" (019). */
export const VILLAGE_PATH = SCREENS.find((s) => s.id === 'S26')?.path ?? '/giai-tri';

/**
 * 019 REQ-17 / 011 AC-16.18 (V26-105): "Đến Cửa hàng" of "Nhân vật của tôi" opens S26 and walks the chibi to the
 * "Cửa hàng" door. The request lives in memory only, tied to the navigation by a token: a page reload, the browser's
 * Back / Forward to that entry or any other way into S26 finds no matching request and never walks (AC-18.4).
 */
let pending: string | null = null;

/** History state of the S26 entry opened by "Đến Cửa hàng". */
export interface StoreWalkState {
  storeWalk: string;
}

export function openVillageToStore(navigate: NavigateFunction): void {
  pending = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  void navigate(VILLAGE_PATH, { state: { storeWalk: pending } satisfies StoreWalkState });
}

/** Whether this S26 entry still has its walk to make (read only — `doneStoreWalk` ends it). */
export function wantsStoreWalk(state: unknown): boolean {
  const token = (state as Partial<StoreWalkState> | null)?.storeWalk;
  return typeof token === 'string' && token === pending;
}

/** The walk has started (or was replaced by the HV's own target, AC-18.1): never again for this entry. */
export function doneStoreWalk(): void {
  pending = null;
}
