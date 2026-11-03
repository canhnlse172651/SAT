import { z } from 'zod';
import { walletSummarySchema } from './game.js';
import {
  CHIBI_BASIC,
  WEARABLE_SLOTS,
  chibiOptionLabel,
  isPurchasable,
  itemGender,
  type DrawableFigure,
  type ItemGender,
  type WearableSlot,
} from './chibi.js';

/**
 * 017 §7 / data-model §1: the Store catalogue (34 items since V26-33), fixed for every workspace; only prices are per workspace.
 * Order = catalogue order (tab order, then regular before premium "Cao cấp").
 */

export type StoreTier = 'regular' | 'premium';

export interface StoreItemDef {
  id: string;
  slot: WearableSlot;
  option: string;
  tier: StoreTier;
  defaultPrice: number;
  /** 017 AC-20.1 (V26-33): Nam, Nữ or Chung — from chibi.ts. */
  gender: ItemGender;
}

const item = (
  slot: WearableSlot,
  option: string,
  tier: StoreTier,
  defaultPrice: number,
): StoreItemDef => ({
  id: `${slot}:${option}`,
  slot,
  option,
  tier,
  defaultPrice,
  gender: itemGender(slot, option),
});

export const STORE_ITEMS: readonly StoreItemDef[] = [
  item('hat', 'cap', 'regular', 150),
  item('hat', 'beanie', 'regular', 150),
  item('hat', 'bow', 'regular', 150),
  item('hat', 'witch', 'regular', 300),
  item('hat', 'fedora', 'regular', 300),
  item('hat', 'crown', 'premium', 2000),
  item('hat', 'nonLa', 'premium', 2000),
  item('top', 'shirt', 'regular', 200),
  item('top', 'hoodie', 'regular', 250),
  item('top', 'sweater', 'regular', 250),
  item('top', 'jacket', 'regular', 300),
  item('top', 'vest', 'regular', 400),
  item('top', 'jersey', 'regular', 250),
  item('bottom', 'pants', 'regular', 200),
  item('bottom', 'overalls', 'regular', 250),
  item('bottom', 'skirt', 'regular', 200),
  item('bottom', 'flare', 'regular', 250),
  item('outfit', 'dollDress', 'premium', 4000),
  item('outfit', 'aoDai', 'premium', 5000),
  item('outfit', 'aoDaiNam', 'premium', 5000),
  item('accessory', 'glasses', 'regular', 150),
  item('accessory', 'backpack', 'regular', 250),
  item('accessory', 'cape', 'regular', 400),
  item('accessory', 'wand', 'regular', 500),
  item('accessory', 'wings', 'regular', 800),
  item('accessory', 'tie', 'regular', 200),
  item('accessory', 'flag', 'premium', 2500),
  item('accessory', 'sword', 'premium', 2500),
  item('accessory', 'diploma', 'premium', 5000),
  item('shoes', 'sandals', 'regular', 100),
  item('shoes', 'slippers', 'regular', 100),
  item('shoes', 'leather', 'regular', 200),
  item('shoes', 'boots', 'regular', 250),
  item('shoes', 'cleats', 'regular', 250),
];

/** 017 AC-18.1 (V26-33): the gender selector, in display order. */
export const STORE_GENDERS: readonly { id: ItemGender; label: string }[] = [
  { id: 'male', label: 'Nam' },
  { id: 'female', label: 'Nữ' },
  { id: 'unisex', label: 'Chung' },
];

export const genderLabel = (g: ItemGender): string =>
  STORE_GENDERS.find((x) => x.id === g)?.label ?? g;

const SLOT_LABELS: Record<WearableSlot, string> = {
  hat: 'Nón',
  top: 'Áo',
  bottom: 'Quần / Váy',
  outfit: 'Bộ trang phục',
  accessory: 'Phụ kiện',
  shoes: 'Giày dép',
};

export const STORE_TABS: readonly { slot: WearableSlot; label: string }[] = WEARABLE_SLOTS.map(
  (slot) => ({ slot, label: SLOT_LABELS[slot] }),
);

export const storeItem = (id: string): StoreItemDef | undefined =>
  STORE_ITEMS.find((i) => i.id === id);

/** Vietnamese display name (the chibi.ts label); the id itself for an unknown item. */
export function itemName(id: string): string {
  const found = storeItem(id);
  return found ? chibiOptionLabel(found.slot, found.option) : id;
}

/** Paid items a figure wears, in catalogue order; the free basic outfit and free parts are excluded. */
export function wornPurchasables(f: DrawableFigure): string[] {
  const worn = new Set<string>();
  for (const slot of WEARABLE_SLOTS) {
    const option = f[slot];
    if (option !== CHIBI_BASIC[slot] && isPurchasable(slot, option)) worn.add(`${slot}:${option}`);
  }
  return STORE_ITEMS.filter((i) => worn.has(i.id)).map((i) => i.id);
}

export const MIN_STORE_PRICE = 10;
export const MAX_STORE_PRICE = 100_000;

export const storePriceSchema = z.number().int().min(MIN_STORE_PRICE).max(MAX_STORE_PRICE);

export const STORE_MESSAGES = Object.freeze({
  notEnoughCoins: 'Bạn không đủ xu để mua món này.',
  alreadyOwned: 'Bạn đã sở hữu món này.',
  priceChanged: 'Món này không còn bán hoặc đã đổi giá. Vui lòng tải lại Cửa hàng.',
  purchaseFailed: 'Chưa mua được. Vui lòng thử lại.',
  loadFailed: 'Không tải được Cửa hàng. Vui lòng thử lại.',
  priceInvalid: 'Giá phải là số nguyên từ 10 đến 100.000 xu.',
});

export const STORE_ERROR_CODES = Object.freeze({
  INSUFFICIENT_COINS: 'INSUFFICIENT_COINS',
  ALREADY_OWNED: 'ALREADY_OWNED',
  PRICE_CHANGED: 'PRICE_CHANGED',
});
export type StoreErrorCode = (typeof STORE_ERROR_CODES)[keyof typeof STORE_ERROR_CODES];

/** S24 and the S10 wardrobe dialog, the one definition 011 and 017 share. */
export const STORE_PATH = '/tu-hoc/cua-hang';
export const WARDROBE_QUERY = 'hop=nhan-vat';
export const WARDROBE_PATH = `/hv/ho-so?${WARDROBE_QUERY}`;

// ---- DTOs (contracts/game-api.openapi.yaml) ----

const slotSchema = z.enum(WEARABLE_SLOTS);
const tierSchema = z.enum(['regular', 'premium']);

export const storeItemSchema = z.object({
  id: z.string(),
  slot: slotSchema,
  tier: tierSchema,
  price: storePriceSchema,
  owned: z.boolean(),
});
export type StoreItemDto = z.infer<typeof storeItemSchema>;

export const storeCatalogueSchema = z.object({
  balance: z.number().int().min(0),
  items: z.array(storeItemSchema).length(STORE_ITEMS.length),
  figure: z.string().nullable(),
});
export type StoreCatalogue = z.infer<typeof storeCatalogueSchema>;

export const purchaseRequestSchema = z
  .object({ itemId: z.string(), price: z.number().int(), requestId: z.uuid() })
  .strict();
export type PurchaseRequest = z.infer<typeof purchaseRequestSchema>;

export const purchaseOutcomeSchema = z.object({
  itemId: z.string(),
  price: z.number().int(),
  wallet: walletSummarySchema,
  replayed: z.boolean(),
});
export type PurchaseOutcome = z.infer<typeof purchaseOutcomeSchema>;

export const priceRowSchema = z.object({
  id: z.string(),
  slot: z.string(),
  tier: tierSchema,
  defaultPrice: z.number().int(),
  price: z.number().int(),
  custom: z.boolean(),
  version: z.number().int().min(0),
  updatedAt: z.iso.datetime().nullable(),
});
export type PriceRow = z.infer<typeof priceRowSchema>;

/** `GET /api/store/prices` (T28): the 28 items in catalogue order. */
export const priceListSchema = z.object({
  items: z.array(priceRowSchema).length(STORE_ITEMS.length),
});
