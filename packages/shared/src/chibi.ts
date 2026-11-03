import { z } from 'zod';

/**
 * 011 §7 "Danh mục nhân vật" (V26-19): the chibi figure catalogue shared by S10 "Nhân vật của tôi" and the S09 stage of 008.
 * Fixed for every workspace and both bases; ids are stable (they are stored and sent as compact codes).
 */

/** The 8-colour palette of "Tóc", "Áo" and "Quần / Váy" (AC-16.5), in display order. */
export const CHIBI_COLORS = [
  { id: 'black', label: 'Đen' },
  { id: 'brown', label: 'Nâu' },
  { id: 'yellow', label: 'Vàng' },
  { id: 'red', label: 'Đỏ' },
  { id: 'pink', label: 'Hồng' },
  { id: 'blue', label: 'Xanh dương' },
  { id: 'green', label: 'Xanh lá' },
  { id: 'white', label: 'Trắng' },
] as const;
export type ChibiColor = (typeof CHIBI_COLORS)[number]['id'];

/** The 6 skin tones of "Màu da" (AC-16.5), code order = display order. */
export const CHIBI_SKINS = [
  { id: 'rosy', label: 'Trắng hồng' },
  { id: 'light', label: 'Sáng' },
  { id: 'golden', label: 'Vàng nhạt' },
  { id: 'tan', label: 'Bánh mật' },
  { id: 'brown', label: 'Nâu' },
  { id: 'dark', label: 'Nâu đậm' },
] as const;
export type ChibiSkin = (typeof CHIBI_SKINS)[number]['id'];

const opts = <const T extends readonly { id: string; label: string }[]>(o: T) => o;

/** The groups of AC-16.1 in display order; `colorLabel` marks the groups with a palette. */
export const CHIBI_SLOTS = {
  base: {
    label: 'Nhân vật gốc',
    options: opts([
      { id: 'male', label: 'Nam' },
      { id: 'female', label: 'Nữ' },
    ]),
  },
  hair: {
    label: 'Tóc',
    colorLabel: 'Màu tóc',
    options: opts([
      { id: 'spiky', label: 'Tóc ngắn dựng' },
      { id: 'side', label: 'Tóc ngắn rẽ ngôi' },
      { id: 'bob', label: 'Tóc bob' },
      { id: 'long', label: 'Tóc dài' },
      { id: 'twin', label: 'Tóc buộc hai bên' },
      { id: 'bun', label: 'Tóc búi' },
    ]),
  },
  hat: {
    label: 'Nón',
    options: opts([
      { id: 'none', label: 'Không' },
      { id: 'cap', label: 'Mũ lưỡi trai' },
      { id: 'beanie', label: 'Mũ len' },
      { id: 'bow', label: 'Nơ cài tóc' },
      { id: 'crown', label: 'Vương miện' },
      { id: 'witch', label: 'Mũ phù thủy' },
      { id: 'nonLa', label: 'Nón lá' },
      { id: 'fedora', label: 'Mũ phớt' },
    ]),
  },
  top: {
    label: 'Áo',
    colorLabel: 'Màu áo',
    options: opts([
      { id: 'tee', label: 'Áo phông' },
      { id: 'shirt', label: 'Áo sơ mi' },
      { id: 'hoodie', label: 'Áo hoodie' },
      { id: 'sweater', label: 'Áo len' },
      { id: 'jacket', label: 'Áo khoác' },
      { id: 'vest', label: 'Áo vest' },
      { id: 'jersey', label: 'Áo đấu bóng đá' },
    ]),
  },
  bottom: {
    label: 'Quần / Váy',
    colorLabel: 'Màu quần / váy',
    options: opts([
      { id: 'shorts', label: 'Quần short' },
      { id: 'pants', label: 'Quần dài' },
      { id: 'overalls', label: 'Quần yếm' },
      { id: 'skirt', label: 'Váy ngắn' },
      { id: 'flare', label: 'Váy xòe' },
    ]),
  },
  outfit: {
    label: 'Bộ trang phục',
    colorLabel: 'Màu bộ trang phục',
    options: opts([
      { id: 'none', label: 'Không' },
      { id: 'dollDress', label: 'Đầm búp bê xòe' },
      { id: 'aoDai', label: 'Áo dài Việt Nam' },
      { id: 'aoDaiNam', label: 'Áo dài khăn đóng' },
    ]),
  },
  accessory: {
    label: 'Phụ kiện',
    options: opts([
      { id: 'none', label: 'Không' },
      { id: 'wings', label: 'Đôi cánh' },
      { id: 'wand', label: 'Gậy phép thuật' },
      { id: 'cape', label: 'Áo choàng' },
      { id: 'backpack', label: 'Ba lô' },
      { id: 'glasses', label: 'Kính tròn' },
      { id: 'flag', label: 'Cờ Việt Nam' },
      { id: 'sword', label: 'Thanh kiếm' },
      { id: 'diploma', label: 'Tấm bằng "HSK9"' },
      { id: 'tie', label: 'Cà vạt' },
    ]),
  },
  shoes: {
    label: 'Giày dép',
    options: opts([
      { id: 'sneakers', label: 'Giày thể thao' },
      { id: 'leather', label: 'Giày da' },
      { id: 'boots', label: 'Bốt' },
      { id: 'sandals', label: 'Dép xăng-đan' },
      { id: 'slippers', label: 'Dép lê' },
      { id: 'cleats', label: 'Giày đá bóng' },
    ]),
  },
} as const satisfies Record<
  string,
  { label: string; colorLabel?: string; options: readonly { id: string; label: string }[] }
>;

type Slots = typeof CHIBI_SLOTS;
export type ChibiSlot = keyof Slots;
type OptionId<K extends ChibiSlot> = Slots[K]['options'][number]['id'];
export type ChibiBase = OptionId<'base'>;
export type ChibiHair = OptionId<'hair'>;
export type ChibiHat = OptionId<'hat'>;
export type ChibiTop = OptionId<'top'>;
export type ChibiBottom = OptionId<'bottom'>;
export type ChibiOutfit = OptionId<'outfit'>;
export type ChibiAccessory = OptionId<'accessory'>;
export type ChibiShoes = OptionId<'shoes'>;

const ids = <K extends ChibiSlot>(k: K) =>
  CHIBI_SLOTS[k].options.map((o) => o.id) as unknown as [OptionId<K>, ...OptionId<K>[]];
const colorIds = CHIBI_COLORS.map((c) => c.id) as unknown as [ChibiColor, ...ChibiColor[]];
const skinIds = CHIBI_SKINS.map((c) => c.id) as unknown as [ChibiSkin, ...ChibiSkin[]];

/** The slots of "Trang bị của tôi" and of the Store, in AC-16.12 order. */
export const WEARABLE_SLOTS = ['hat', 'top', 'bottom', 'outfit', 'accessory', 'shoes'] as const;
export type WearableSlot = (typeof WEARABLE_SLOTS)[number];
/** The group of a save that can be refused (NFR-11). */
export type ChibiGroup = ChibiSlot | 'skin';

/** The free basic outfit of every wearable slot (§7); every other option is purchasable (017). */
export const CHIBI_BASIC = {
  hat: 'none',
  top: 'tee',
  bottom: 'shorts',
  outfit: 'none',
  accessory: 'none',
  shoes: 'sneakers',
} as const satisfies Record<WearableSlot, string>;

/** `outfitColor` of the default figure, the starter sets and decoded v1 codes. Not a normal form. */
export const OUTFIT_DEFAULT_COLOR: ChibiColor = 'red';

/**
 * V26-33 (AC-19.3): garment colours are no longer chosen; a save stores these constants in the three code fields, which
 * stay only so that every code keeps decoding (ADR-0011).
 */
const GARMENT_COLORS = {
  topColor: 'green',
  bottomColor: 'black',
  outfitColor: OUTFIT_DEFAULT_COLOR,
} as const satisfies Record<string, ChibiColor>;

/** AC-16.23: the fixed original colour of every top, bottom and outfit, as sold in the Store (017). */
export const ITEM_COLORS: Readonly<Record<string, ChibiColor>> = {
  'top:tee': 'white',
  'top:shirt': 'blue',
  'top:hoodie': 'green',
  'top:sweater': 'yellow',
  'top:jacket': 'brown',
  'top:vest': 'black',
  'top:jersey': 'red',
  'bottom:shorts': 'blue',
  'bottom:pants': 'black',
  'bottom:overalls': 'blue',
  'bottom:skirt': 'pink',
  'bottom:flare': 'red',
  'outfit:dollDress': 'pink',
  'outfit:aoDai': 'red',
  'outfit:aoDaiNam': 'blue',
};

/** Who an item is for (017 §7, V26-33): "Nam", "Nữ" or "Chung". */
export type ItemGender = 'male' | 'female' | 'unisex';

/** The gendered items; every other option — the free basic outfit included — is "Chung". */
const ITEM_GENDERS: Readonly<Record<string, Exclude<ItemGender, 'unisex'>>> = {
  'hat:bow': 'female',
  'hat:crown': 'female',
  'bottom:skirt': 'female',
  'bottom:flare': 'female',
  'outfit:dollDress': 'female',
  'outfit:aoDai': 'female',
  'hat:fedora': 'male',
  'top:vest': 'male',
  'top:jersey': 'male',
  'outfit:aoDaiNam': 'male',
  'accessory:tie': 'male',
  'shoes:cleats': 'male',
};

export const itemGender = (slot: WearableSlot, option: string): ItemGender =>
  ITEM_GENDERS[`${slot}:${option}`] ?? 'unisex';

/** AC-16.25: an item can be worn by a base of its own gender, a "Chung" item by both. */
export const fitsBase = (base: ChibiBase, slot: WearableSlot, option: string): boolean => {
  const g = itemGender(slot, option);
  return g === 'unisex' || g === base;
};

const baseFigureSchema = z
  .object({
    base: z.enum(ids('base')),
    skin: z.enum(skinIds),
    hair: z.enum(ids('hair')),
    hairColor: z.enum(colorIds),
    hat: z.enum(ids('hat')),
    top: z.enum(ids('top')),
    topColor: z.enum(colorIds),
    bottom: z.enum(ids('bottom')),
    bottomColor: z.enum(colorIds),
    outfit: z.enum(ids('outfit')),
    outfitColor: z.enum(colorIds),
    accessory: z.enum(ids('accessory')),
    shoes: z.enum(ids('shoes')),
  })
  .strict();

type FigureShape = z.infer<typeof baseFigureSchema>;
/** An outfit replaces top and bottom: with one worn they hold their basic option (AC-17.4). */
const outfitRuleHolds = (f: Pick<FigureShape, 'outfit' | 'top' | 'bottom'>): boolean =>
  f.outfit === 'none' || (f.top === CHIBI_BASIC.top && f.bottom === CHIBI_BASIC.bottom);

/** A saved figure: base, skin and one choice per group, with the four colours (AC-17.1, AC-17.4). */
export const figureSchema = baseFigureSchema.refine(outfitRuleHolds, {
  path: ['outfit'],
  message: 'outfitConflict',
});
export type ChibiFigure = z.infer<typeof figureSchema>;

/** What can be drawn: a saved figure, or the default figure with its neutral body (§7). */
export type DrawableFigure = Omit<ChibiFigure, 'base'> & { base: ChibiBase | 'neutral' };

/** §7 "Nhân vật mặc định (chưa lưu)". Never selectable as a base; only "Đặt lại mặc định" returns to it. */
export const DEFAULT_FIGURE: DrawableFigure = {
  base: 'neutral',
  skin: 'light',
  hair: 'bob',
  hairColor: 'black',
  hat: 'none',
  top: 'tee',
  bottom: 'shorts',
  outfit: 'none',
  ...GARMENT_COLORS,
  accessory: 'none',
  shoes: 'sneakers',
};

/** §7 starter sets applied when leaving the default figure (AC-16.3). */
export const STARTER_FIGURES: Record<ChibiBase, ChibiFigure> = {
  male: {
    base: 'male',
    skin: 'light',
    hair: 'spiky',
    hairColor: 'black',
    hat: 'none',
    top: 'tee',
    bottom: 'shorts',
    outfit: 'none',
    ...GARMENT_COLORS,
    accessory: 'none',
    shoes: 'sneakers',
  },
  female: {
    base: 'female',
    skin: 'light',
    hair: 'long',
    hairColor: 'black',
    hat: 'none',
    top: 'tee',
    bottom: 'shorts',
    outfit: 'none',
    ...GARMENT_COLORS,
    accessory: 'none',
    shoes: 'sneakers',
  },
};

/** Field → group, for naming the rejected group in logs (NFR-11). */
const GROUP_OF: Record<string, ChibiGroup> = {
  base: 'base',
  skin: 'skin',
  hair: 'hair',
  hairColor: 'hair',
  hat: 'hat',
  hatColor: 'hat',
  top: 'top',
  topColor: 'top',
  bottom: 'bottom',
  bottomColor: 'bottom',
  outfit: 'outfit',
  outfitColor: 'outfit',
  accessory: 'accessory',
  accessoryColor: 'accessory',
  shoes: 'shoes',
  shoesColor: 'shoes',
};

export interface FigureRejection {
  group: ChibiGroup;
  reason: 'invalid' | 'outfitConflict' | 'genderMismatch';
}

/** The first group a save request gets wrong (unknown option, missing group, colour where none is allowed), or null. */
export function figureRejection(input: unknown): FigureRejection | null {
  const r = baseFigureSchema.safeParse(input);
  if (!r.success) {
    for (const issue of r.error.issues) {
      const keys =
        issue.code === 'unrecognized_keys' ? (issue as { keys: string[] }).keys : [issue.path[0]];
      for (const k of keys) {
        const group = GROUP_OF[String(k)];
        if (group) return { group, reason: 'invalid' };
      }
    }
    return { group: 'base', reason: 'invalid' };
  }
  if (!outfitRuleHolds(r.data)) return { group: 'outfit', reason: 'outfitConflict' };
  // AC-17.4 (V26-33): no item of the other gender
  const f = r.data;
  const slot = WEARABLE_SLOTS.find((k) => !fitsBase(f.base, k, f[k]));
  return slot ? { group: slot, reason: 'genderMismatch' } : null;
}

/** AC-19.3: the garment colours as the fixed constants; everything else unchanged. */
export const withoutGarmentColors = <F extends DrawableFigure>(f: F): F => ({
  ...f,
  ...GARMENT_COLORS,
});

/** `option` is not the free basic outfit: it is sold in the Store (017). */
export const isPurchasable = (slot: WearableSlot, option: string): boolean =>
  option !== CHIBI_BASIC[slot];

const labelOf = (k: ChibiSlot, id: string): string =>
  (CHIBI_SLOTS[k].options as readonly { id: string; label: string }[]).find((o) => o.id === id)
    ?.label ?? id;
export const chibiOptionLabel = (slot: ChibiSlot, option: string): string => labelOf(slot, option);
export const skinLabel = (skin: ChibiSkin): string =>
  CHIBI_SKINS.find((s) => s.id === skin)?.label ?? skin;
export const colorLabel = (color: ChibiColor): string =>
  CHIBI_COLORS.find((c) => c.id === color)?.label ?? color;

/* ---------- wearing rules (AC-16.13, AC-16.14, AC-16.20, AC-16.21): pure, never change a colour ---------- */

/** Put `option` on. An outfit takes top and bottom to basic; a top / bottom under an outfit removes it. */
export function wear<F extends DrawableFigure>(f: F, slot: WearableSlot, option: string): F {
  const set = (changes: Record<string, string>): F => ({ ...f, ...changes });
  if (option === CHIBI_BASIC[slot]) return takeOff(f, slot);
  if (slot === 'outfit') {
    return set({ outfit: option, top: CHIBI_BASIC.top, bottom: CHIBI_BASIC.bottom });
  }
  if ((slot === 'top' || slot === 'bottom') && f.outfit !== 'none') {
    return set({
      outfit: CHIBI_BASIC.outfit,
      top: CHIBI_BASIC.top,
      bottom: CHIBI_BASIC.bottom,
      [slot]: option,
    });
  }
  return set({ [slot]: option });
}

/** The slot back to its basic outfit; taking an outfit off leaves top and bottom at their basic option too. */
export function takeOff<F extends DrawableFigure>(f: F, slot: WearableSlot): F {
  if (slot === 'outfit') {
    return { ...f, outfit: CHIBI_BASIC.outfit, top: CHIBI_BASIC.top, bottom: CHIBI_BASIC.bottom };
  }
  return { ...f, [slot]: CHIBI_BASIC[slot] };
}

/** The option is worn and is not the basic outfit ("Đang mặc"). */
export const isWorn = (f: DrawableFigure, slot: WearableSlot, option: string): boolean =>
  option !== CHIBI_BASIC[slot] && f[slot] === option;

/**
 * AC-16.26, AC-19.4: items of the other gender taken off (slot back to its basic outfit), with the ids removed in
 * `WEARABLE_SLOTS` order. The default figure (neutral body) is left as it is.
 */
export function fitToBase<F extends DrawableFigure>(f: F): { figure: F; removed: string[] } {
  if (f.base === 'neutral') return { figure: f, removed: [] };
  const base = f.base;
  let figure = f;
  const removed: string[] = [];
  for (const slot of WEARABLE_SLOTS) {
    const option = figure[slot];
    if (!fitsBase(base, slot, option)) {
      removed.push(`${slot}:${option}`);
      figure = takeOff(figure, slot);
    }
  }
  return { figure, removed };
}

export const toggleWorn = <F extends DrawableFigure>(
  f: F,
  slot: WearableSlot,
  option: string,
): F => (isWorn(f, slot, option) ? takeOff(f, slot) : wear(f, slot, option));

/* ---------- compact code: one base-36 digit per field, in this append-only order (008 NFR-9, ADR-0011) ---------- */

const FIELDS = [
  ['base', ids('base')],
  ['hair', ids('hair')],
  ['hairColor', colorIds],
  ['hat', ids('hat')],
  ['top', ids('top')],
  ['topColor', colorIds],
  ['bottom', ids('bottom')],
  ['bottomColor', colorIds],
  ['accessory', ids('accessory')],
  ['shoes', ids('shoes')],
  ['skin', skinIds],
  ['outfit', ids('outfit')],
  ['outfitColor', colorIds],
] as const;

/** Code lengths: v1 (legacy) and v2. */
export const FIGURE_CODE_LENGTHS = [10, 13] as const;
const V1_LENGTH = 10;

/** e.g. "1513043014" + "105": 13 characters; the figure as given, hidden colours included. */
export function encodeFigure(f: ChibiFigure): string {
  return FIELDS.map(([key, list]) => (list as readonly string[]).indexOf(f[key]).toString(36)).join(
    '',
  );
}

/** Exactly 10 characters of [0-9a-z] (the shape of a v1 code; it may still decode to null). */
export const isLegacyFigureCode = (code: string): boolean =>
  typeof code === 'string' && /^[0-9a-z]{10}$/.test(code);

/** The figure of a v2 or legacy v1 code (skin light, no outfit), or null when it is not one of `encodeFigure`'s. */
export function decodeFigure(code: string): ChibiFigure | null {
  if (typeof code !== 'string' || (code.length !== V1_LENGTH && code.length !== FIELDS.length)) {
    return null;
  }
  const out: Record<string, string> = {
    skin: 'light',
    outfit: CHIBI_BASIC.outfit,
    outfitColor: OUTFIT_DEFAULT_COLOR,
  };
  for (let i = 0; i < code.length; i += 1) {
    const field = FIELDS[i];
    if (!field) return null;
    const [key, list] = field;
    const n = parseInt(code.charAt(i), 36);
    const value = Number.isNaN(n) ? undefined : (list as readonly string[])[n];
    if (value === undefined) return null;
    out[key] = value;
  }
  const r = figureSchema.safeParse(out);
  return r.success ? r.data : null;
}

/** Same choice everywhere; garment colours are never drawn, so never a difference (AC-16.7, AC-19.3). */
export function figureEquals(a: DrawableFigure, b: DrawableFigure): boolean {
  return FIELDS.every(([key]) => key in GARMENT_COLORS || a[key] === b[key]);
}

const colorOf = (id: string): string => CHIBI_COLORS.find((c) => c.id === id)?.label ?? id;

/**
 * The text alternative of a drawn figure (NFR-10), e.g. "Nhân vật: Nữ, Màu da: Bánh mật, Tóc búi màu Nâu, Nón: Vương miện,
 * Áo: Áo phông, Quần / Váy: Quần short, Phụ kiện: Đôi cánh, Giày dép: Giày thể thao". Items have no colour (AC-16.23).
 */
export function describeFigure(f: DrawableFigure): string {
  const base = f.base === 'neutral' ? 'Mặc định' : labelOf('base', f.base);
  const clothes =
    f.outfit === 'none'
      ? [`Áo: ${labelOf('top', f.top)}`, `Quần / Váy: ${labelOf('bottom', f.bottom)}`]
      : [`Bộ trang phục: ${labelOf('outfit', f.outfit)}`];
  return [
    `Nhân vật: ${base}`,
    `Màu da: ${skinLabel(f.skin)}`,
    `${labelOf('hair', f.hair)} màu ${colorOf(f.hairColor)}`,
    `Nón: ${labelOf('hat', f.hat)}`,
    ...clothes,
    `Phụ kiện: ${labelOf('accessory', f.accessory)}`,
    `Giày dép: ${labelOf('shoes', f.shoes)}`,
  ].join(', ');
}

/**
 * The figure to draw for a code from the API: null (no saved figure) or an unreadable code → the default (008 AC-7.8); an
 * older figure wearing an item of the other gender is drawn without it (AC-19.4).
 */
export const drawableOf = (code: string | null | undefined): DrawableFigure => {
  const figure = code ? decodeFigure(code) : null;
  return figure ? fitToBase(figure).figure : DEFAULT_FIGURE;
};
