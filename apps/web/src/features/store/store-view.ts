import {
  type DrawableFigure,
  type ItemGender,
  type StoreItemDto,
  type WearableSlot,
  fitToBase,
  formatNumber,
  genderLabel,
  itemName,
  storeItem,
  wear,
} from '@sat/shared';
import { STORE_TEXT } from './store-store';

/** AC-18.2: the gender S24 opens with — the saved figure's base, "Chung" for the default figure. */
export const presetGender = (f: DrawableFigure): ItemGender =>
  f.base === 'neutral' ? 'unisex' : f.base;

/** The catalogue gender of an item (AC-20.1); "Chung" for an id the catalogue does not know. */
export const genderOf = (id: string): ItemGender => storeItem(id)?.gender ?? 'unisex';

/**
 * AC-18.3, AC-18.4: the items of `slot` on the shelves for `gender` — "Nam" = Nam + Chung, "Nữ" = Nữ + Chung, "Chung" =
 * Chung only — regular items before "Cao cấp" ones, each in catalogue order.
 */
export function shelfItems(
  items: readonly StoreItemDto[],
  gender: ItemGender,
  slot: WearableSlot,
): StoreItemDto[] {
  const shown = items.filter((i) => {
    if (i.slot !== slot) return false;
    const g = genderOf(i.id);
    return g === 'unisex' || g === gender;
  });
  return [
    ...shown.filter((i) => i.tier !== 'premium'),
    ...shown.filter((i) => i.tier === 'premium'),
  ];
}

/**
 * AC-19.1, AC-19.3: the saved figure (or the default one) trying on only `itemId`, by 011's wearing rules. An item of the
 * other gender (or a gendered item on the default figure) switches the base to the item's gender for the try-on, keeps
 * skin, hair and hair colour, and drops the other gender's items first.
 */
export function tryOn(saved: DrawableFigure, itemId: string | null): DrawableFigure {
  const def = itemId ? storeItem(itemId) : undefined;
  if (!def) return saved;
  const based =
    def.gender !== 'unisex' && saved.base !== def.gender
      ? fitToBase({ ...saved, base: def.gender }).figure
      : saved;
  return wear(based, def.slot, def.option);
}

/** "{p} xu" or "Đã sở hữu" — the text floating above an item (AC-18.4). */
export const priceText = (item: StoreItemDto): string =>
  item.owned ? STORE_TEXT.owned : `${formatNumber(item.price)} xu`;

/** AC-21.1: the accessible name of a shelf item — name, price or "Đã sở hữu", gender, "Cao cấp". */
export const shelfLabel = (item: StoreItemDto): string =>
  [
    itemName(item.id),
    priceText(item),
    genderLabel(genderOf(item.id)),
    ...(item.tier === 'premium' ? [STORE_TEXT.premium] : []),
  ].join(', ');
