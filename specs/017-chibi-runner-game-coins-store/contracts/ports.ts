/**
 * 017 — interfaces between modules (machine-readable contract; the implementations live in apps/api/src/modules/game).
 * Modules talk only through exported Nest providers (structure.md). Types reference @sat/shared (HskBand, figure types).
 */
import type { HskBand } from '@sat/shared';

/* ------------------------------------------------------------------------------------------------------------------
 * 1. Consumed by 017, provided by 016 (Kho tự học). Token: SELF_STUDY_VOCABULARY (exported by 017's game module file
 *    `vocabulary.port.ts`; 016 binds its reader to it, like 006 binds 003's CLASS_EXAMS).
 *    Until 016 exists: production binds EmptyVocabulary (every level < 10 → AC-2.5), dev/test bind DevVocabulary
 *    (`dev_self_study_vocab`, filled by POST /api/dev/game/vocabulary).
 * ------------------------------------------------------------------------------------------------------------------ */

/** One published vocabulary entry as the game needs it (017 AC-3.1). */
export interface GameWord {
  /** Stable id of the entry (016 AC-3.10). */
  id: string;
  /** Simplified Hanzi. */
  hanzi: string;
  /** Tone-marked pinyin. */
  pinyin: string;
  /** The FIRST Vietnamese meaning, in the entry's order. */
  meaning: string;
  /** Pronunciation audio the HV's browser can fetch (e.g. `/api/files/<id>`), or null when the entry has none. */
  audioUrl: string | null;
}

export interface SelfStudyVocabulary {
  /** Number of entries in status "Đã xuất bản" per level of the workspace's library (missing level = 0). AC-2.2, AC-2.5. */
  publishedCounts(workspaceId: string): Promise<Map<HskBand, number>>;
  /**
   * Up to `n` distinct published entries of `level`, uniformly at random (MongoDB `$sample` or equivalent), latest
   * published content. Fewer when the level has fewer. Must stay fast for n ≤ 160 on a 6,000-entry level (NFR-10).
   */
  sample(workspaceId: string, level: HskBand, n: number): Promise<GameWord[]>;
}

export const SELF_STUDY_VOCABULARY = Symbol('SELF_STUDY_VOCABULARY');

/* ------------------------------------------------------------------------------------------------------------------
 * 2. Provided by 017, consumed by 011 (hộp "Nhân vật của tôi", ownership check on save, conversion gifts).
 *    Class `OwnedItems`, exported by the global `GameWalletModule` (apps/api/src/modules/game/wallet.module.ts),
 *    which imports nothing from 011 — so 011's ProfileModule can inject it without a module cycle.
 * ------------------------------------------------------------------------------------------------------------------ */

export type StoreItemId = string; // `<slot>:<option>`, one of STORE_ITEMS in @sat/shared store.ts

export interface OwnedItem {
  itemId: StoreItemId;
  source: 'purchase' | 'conversion';
  /** ISO-8601 UTC. */
  at: string;
}

export interface OwnedItemsApi {
  /** Every item the HV owns, in STORE_ITEMS (catalogue) order. 011 AC-16.12, 017 AC-11.2. Empty when no wallet yet. */
  list(workspaceId: string, userId: string): Promise<OwnedItem[]>;
  /** Owned item ids as a set, for 011 AC-17.4 (`wornPurchasables(figure) ⊆ owned` or the whole save is refused). */
  ownedIds(workspaceId: string, userId: string): Promise<Set<StoreItemId>>;
  /**
   * 011 AC-19.1: record `itemIds` as owned with source "Quà chuyển đổi", no xu change, no ledger row. Idempotent —
   * ids already owned are skipped. Unknown ids throw (programming error). Returns the ids newly granted (for 011 NFR-11).
   */
  grantConversion(
    workspaceId: string,
    userId: string,
    itemIds: readonly StoreItemId[],
  ): Promise<StoreItemId[]>;
}

/* ------------------------------------------------------------------------------------------------------------------
 * 3. Provided by 017, consumed by 003's ClassStudentLinks.onStudentDeleted (001's STUDENT_LINKS chain), next to 011's
 *    ProfilePurge. Class `GamePurge`, exported by the same global `GameWalletModule`.
 * ------------------------------------------------------------------------------------------------------------------ */

export interface GamePurgeApi {
  /** 017 AC-11.5: delete the HV's wallet (with owned items), coin transactions and runs. Idempotent. */
  purge(workspaceId: string, userId: string): Promise<void>;
}

/* ------------------------------------------------------------------------------------------------------------------
 * 4. Web-level contract between 017 and 011 (no code shared beyond @sat/shared):
 *    - 017 "Mặc ngay" / "Mặc trong Nhân vật của tôi" (AC-10.3) navigates to  `/hv/ho-so?hop=nhan-vat`;
 *      011 opens the "Nhân vật của tôi" modal when that query is present (011 AC-16.19) and removes it from the URL.
 *    - 011 "Đến Cửa hàng" (011 AC-16.18) navigates to S24 `/tu-hoc/cua-hang`.
 *    - Both draw item pictures with 011's `ItemArt` (apps/web/src/features/chibi/ItemArt.tsx) and the figure with
 *      `features/chibi` (figure.ts / preview-scene.ts); 017 adds the `run` pose and ChibiStage.tsx.
 * ------------------------------------------------------------------------------------------------------------------ */
export const WARDROBE_PATH = '/hv/ho-so?hop=nhan-vat';
export const STORE_PATH = '/tu-hoc/cua-hang';
