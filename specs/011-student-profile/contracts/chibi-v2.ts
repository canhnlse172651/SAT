/**
 * 011 — public surface of `packages/shared/src/chibi.ts` v2 (V26-25 / V26-28), consumed by 017 (store.ts, Store try-on,
 * game), 008 (S09 stage) and 006 (S08 cheer). Machine-readable contract for the foundation task; the implementation and
 * its tests live in packages/shared. Data and rules: ../data-model.md §2 – §3, ADR-0011.
 *
 * Compatibility promises (ADR-0011):
 *  - option lists and code fields are APPEND-ONLY; ids are frozen once released;
 *  - decodeFigure() reads v1 (10 chars) and v2 (13 chars) codes forever;
 *  - every name exported in v1 stays exported (CHIBI_COLORS, CHIBI_SLOTS, figureSchema, ChibiFigure, DrawableFigure,
 *    DEFAULT_FIGURE, STARTER_FIGURES, figureRejection, encodeFigure, decodeFigure, figureEquals, describeFigure,
 *    drawableOf) — some with widened types.
 */
import type { z } from 'zod';

export type ChibiColor = 'black' | 'brown' | 'yellow' | 'red' | 'pink' | 'blue' | 'green' | 'white';
export type ChibiSkin = 'rosy' | 'light' | 'golden' | 'tan' | 'brown' | 'dark';

/** Slots with option lists (code order). `skin` is a separate list (CHIBI_SKINS) but also a group of the figure. */
export type ChibiSlot = 'base' | 'hair' | 'hat' | 'top' | 'bottom' | 'outfit' | 'accessory' | 'shoes';
/** Groups that a save can be refused for (NFR-11 log, details.group). */
export type ChibiGroup = ChibiSlot | 'skin';
/** The slots of "Trang bị của tôi" and of the Store, in AC-16.12 / 017 AC-9.1 order. */
export type WearableSlot = 'hat' | 'top' | 'bottom' | 'outfit' | 'accessory' | 'shoes';

export type ChibiBase = 'male' | 'female';
export type ChibiHair = 'spiky' | 'side' | 'bob' | 'long' | 'twin' | 'bun';
export type ChibiHat = 'none' | 'cap' | 'beanie' | 'bow' | 'crown' | 'witch' | 'nonLa';
export type ChibiTop = 'tee' | 'shirt' | 'hoodie' | 'sweater' | 'jacket';
export type ChibiBottom = 'shorts' | 'pants' | 'overalls' | 'skirt' | 'flare';
export type ChibiOutfit = 'none' | 'dollDress' | 'aoDai';
export type ChibiAccessory =
  | 'none' | 'wings' | 'wand' | 'cape' | 'backpack' | 'glasses' | 'flag' | 'sword' | 'diploma';
export type ChibiShoes = 'sneakers' | 'leather' | 'boots' | 'sandals' | 'slippers';

/** A saved figure (all 13 fields; outfit ≠ none ⇒ top = tee, bottom = shorts). */
export interface ChibiFigure {
  base: ChibiBase;
  skin: ChibiSkin;
  hair: ChibiHair;
  hairColor: ChibiColor;
  hat: ChibiHat;
  top: ChibiTop;
  topColor: ChibiColor;
  bottom: ChibiBottom;
  bottomColor: ChibiColor;
  outfit: ChibiOutfit;
  outfitColor: ChibiColor;
  accessory: ChibiAccessory;
  shoes: ChibiShoes;
}
/** What can be drawn: a saved figure or the default figure (neutral body). */
export type DrawableFigure = Omit<ChibiFigure, 'base'> & { base: ChibiBase | 'neutral' };

export interface ChibiOption<Id extends string = string> {
  id: Id;
  label: string;
}

export interface ChibiCatalogueV2 {
  CHIBI_COLORS: readonly ChibiOption<ChibiColor>[]; // 8, code order = display order
  CHIBI_SKINS: readonly ChibiOption<ChibiSkin>[]; // 6, code order = display order (AC-16.5)
  /** label, colorLabel (hair "Màu tóc", top "Màu áo", bottom "Màu quần / váy", outfit "Màu bộ trang phục"), options in CODE order. */
  CHIBI_SLOTS: Record<ChibiSlot, { label: string; colorLabel?: string; options: readonly ChibiOption[] }>;
  WEARABLE_SLOTS: readonly WearableSlot[];
  /** Free basic outfit per wearable slot (§7): hat none, top tee, bottom shorts, outfit none, accessory none, shoes sneakers. */
  CHIBI_BASIC: Readonly<Record<WearableSlot, string>>;
  /** Colour an outfit gets when first worn; the stored value while no outfit is worn ('red'). */
  OUTFIT_DEFAULT_COLOR: ChibiColor;
  DEFAULT_FIGURE: DrawableFigure;
  STARTER_FIGURES: Readonly<Record<ChibiBase, ChibiFigure>>;
  FIGURE_CODE_LENGTHS: readonly [10, 13];
}

export interface ChibiFunctionsV2 {
  /** Zod schema of ChibiFigure (strict + outfit rule). */
  figureSchema: z.ZodType<ChibiFigure>;
  /** First refused group of a save body, or null when the body is a valid figure (AC-17.4, NFR-11). */
  figureRejection(input: unknown): { group: ChibiGroup; reason: 'invalid' | 'outfitConflict' } | null;
  /** `option !== CHIBI_BASIC[slot]` — purchasable in 017's Store. */
  isPurchasable(slot: WearableSlot, option: string): boolean;
  optionLabel(slot: ChibiSlot, option: string): string;
  skinLabel(skin: ChibiSkin): string;
  colorLabel(color: ChibiColor): string;

  /** outfit none ⇒ outfitColor = OUTFIT_DEFAULT_COLOR. */
  normalizeFigure<F extends DrawableFigure>(f: F): F;
  /** AC-16.13, AC-16.20, AC-16.21; 017 AC-9.3 try-on. Returns a new normal-form figure. */
  wear<F extends DrawableFigure>(f: F, slot: WearableSlot, option: string): F;
  /** AC-16.14: the slot back to its basic outfit. */
  takeOff<F extends DrawableFigure>(f: F, slot: WearableSlot): F;
  /** The option is worn and is not the basic outfit ("Đang mặc"). */
  isWorn(f: DrawableFigure, slot: WearableSlot, option: string): boolean;
  toggleWorn<F extends DrawableFigure>(f: F, slot: WearableSlot, option: string): F;

  /** Always 13 characters, normal form. */
  encodeFigure(f: ChibiFigure): string;
  /** 13 (v2) or 10 (v1 → skin light, outfit none) characters; anything else / invalid → null. */
  decodeFigure(code: string): ChibiFigure | null;
  isLegacyFigureCode(code: string): boolean;
  /** Equality of normal forms (AC-16.7). */
  figureEquals(a: DrawableFigure, b: DrawableFigure): boolean;
  /** NFR-10 text alternative (data-model §2.5). */
  describeFigure(f: DrawableFigure): string;
  /** null / unreadable code → DEFAULT_FIGURE (008 AC-7.8). */
  drawableOf(code: string | null | undefined): DrawableFigure;
}

/**
 * Consumed from 017's `packages/shared/src/store.ts` (owned by 017, not redefined here):
 *   STORE_ITEMS (28, catalogue order, `{ id: `${WearableSlot}:${option}`, slot, option, tier, defaultPrice }`),
 *   storeItem(id), itemName(id), wornPurchasables(figure: DrawableFigure): StoreItemId[].
 *
 * Web (011-owned, apps/web/src/features/chibi):
 *   buildFigure(palette, ramp, figure: DrawableFigure, { pose, medal?, phase?, lowDetail? })  — draws skin, outfit and
 *     every v2 item; handheld accessories (wand, flag, sword, diploma) are not drawn in the 'champion' and 'clap' poses.
 *   readChibiPalette(el) — adds `skins: Record<ChibiSkin, Color>` from the `--skin-*` tokens.
 *   <ItemArt itemId={StoreItemId} size?={number} />  — inline SVG picture of one purchasable item, aria-hidden (the tile
 *     carries the name); used by 011's "Trang bị của tôi", 017's S24 and T28.
 *   mountPreview(host, figure, { animate, interactive }) — `interactive: false` = no drag (S10 area); handle gains
 *     `setRunning(on: boolean)`.
 */
export {};
