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
  accessory: {
    label: 'Phụ kiện',
    options: opts([
      { id: 'none', label: 'Không' },
      { id: 'wings', label: 'Đôi cánh' },
      { id: 'wand', label: 'Gậy phép thuật' },
      { id: 'cape', label: 'Áo choàng' },
      { id: 'backpack', label: 'Ba lô' },
      { id: 'glasses', label: 'Kính tròn' },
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
    ]),
  },
} as const;

type Slots = typeof CHIBI_SLOTS;
export type ChibiSlot = keyof Slots;
type OptionId<K extends ChibiSlot> = Slots[K]['options'][number]['id'];
export type ChibiBase = OptionId<'base'>;
export type ChibiHair = OptionId<'hair'>;
export type ChibiHat = OptionId<'hat'>;
export type ChibiTop = OptionId<'top'>;
export type ChibiBottom = OptionId<'bottom'>;
export type ChibiAccessory = OptionId<'accessory'>;
export type ChibiShoes = OptionId<'shoes'>;

const ids = <K extends ChibiSlot>(k: K) =>
  CHIBI_SLOTS[k].options.map((o) => o.id) as unknown as [OptionId<K>, ...OptionId<K>[]];
const colorIds = CHIBI_COLORS.map((c) => c.id) as unknown as [ChibiColor, ...ChibiColor[]];

/** A saved figure: a base (Nam / Nữ) plus one choice per group and the three colours (AC-17.1, AC-17.4). */
export const figureSchema = z
  .object({
    base: z.enum(ids('base')),
    hair: z.enum(ids('hair')),
    hairColor: z.enum(colorIds),
    hat: z.enum(ids('hat')),
    top: z.enum(ids('top')),
    topColor: z.enum(colorIds),
    bottom: z.enum(ids('bottom')),
    bottomColor: z.enum(colorIds),
    accessory: z.enum(ids('accessory')),
    shoes: z.enum(ids('shoes')),
  })
  .strict();
export type ChibiFigure = z.infer<typeof figureSchema>;

/** What can be drawn: a saved figure, or the default figure with its neutral body (§7). */
export type DrawableFigure = Omit<ChibiFigure, 'base'> & { base: ChibiBase | 'neutral' };

/** §7 "Nhân vật mặc định (chưa lưu)". Never selectable as a base; only "Đặt lại mặc định" returns to it. */
export const DEFAULT_FIGURE: DrawableFigure = {
  base: 'neutral',
  hair: 'bob',
  hairColor: 'black',
  hat: 'none',
  top: 'tee',
  topColor: 'green',
  bottom: 'shorts',
  bottomColor: 'black',
  accessory: 'none',
  shoes: 'sneakers',
};

/** §7 starter sets applied when leaving the default figure (AC-16.3). */
export const STARTER_FIGURES: Record<ChibiBase, ChibiFigure> = {
  male: {
    base: 'male',
    hair: 'spiky',
    hairColor: 'black',
    hat: 'none',
    top: 'tee',
    topColor: 'blue',
    bottom: 'shorts',
    bottomColor: 'black',
    accessory: 'none',
    shoes: 'sneakers',
  },
  female: {
    base: 'female',
    hair: 'long',
    hairColor: 'black',
    hat: 'bow',
    top: 'tee',
    topColor: 'pink',
    bottom: 'skirt',
    bottomColor: 'red',
    accessory: 'none',
    shoes: 'sneakers',
  },
};

/** Field → group, for naming the rejected group in logs (NFR-11). */
const GROUP_OF: Record<string, ChibiSlot> = {
  base: 'base',
  hair: 'hair',
  hairColor: 'hair',
  hat: 'hat',
  hatColor: 'hat',
  top: 'top',
  topColor: 'top',
  bottom: 'bottom',
  bottomColor: 'bottom',
  accessory: 'accessory',
  accessoryColor: 'accessory',
  shoes: 'shoes',
  shoesColor: 'shoes',
};

/** The first group a save request gets wrong (unknown option, missing group, colour where none is allowed), or null. */
export function figureRejection(input: unknown): ChibiSlot | null {
  const r = figureSchema.safeParse(input);
  if (r.success) return null;
  for (const issue of r.error.issues) {
    const keys =
      issue.code === 'unrecognized_keys' ? (issue as { keys: string[] }).keys : [issue.path[0]];
    for (const k of keys) {
      const g = GROUP_OF[String(k)];
      if (g) return g;
    }
  }
  return 'base';
}

/* ---------- compact code: one base-36 digit per field, in this order (008 NFR-9) ---------- */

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
] as const;

/** e.g. "1513043014": 10 characters; stored and sent instead of the object. */
export function encodeFigure(f: ChibiFigure): string {
  return FIELDS.map(([key, list]) => (list as readonly string[]).indexOf(f[key]).toString(36)).join(
    '',
  );
}

/** The figure of a code, or null when the code is not one of `encodeFigure`'s. */
export function decodeFigure(code: string): ChibiFigure | null {
  if (typeof code !== 'string' || code.length !== FIELDS.length) return null;
  const out: Record<string, string> = {};
  for (let i = 0; i < FIELDS.length; i += 1) {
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

/** Same base and same choice in every group (AC-16.7). */
export function figureEquals(a: DrawableFigure, b: DrawableFigure): boolean {
  return FIELDS.every(([key]) => a[key] === b[key]);
}

const labelOf = <K extends ChibiSlot>(k: K, id: string): string =>
  CHIBI_SLOTS[k].options.find((o) => o.id === id)?.label ?? id;
const colorOf = (id: string): string => CHIBI_COLORS.find((c) => c.id === id)?.label ?? id;

/**
 * The text alternative of a drawn figure (NFR-10), e.g. "Nhân vật: Nữ, Tóc búi màu Nâu, Nón: Vương miện, Áo phông màu Hồng,
 * Váy ngắn màu Đỏ, Phụ kiện: Đôi cánh, Giày dép: Giày thể thao".
 */
export function describeFigure(f: DrawableFigure): string {
  const base = f.base === 'neutral' ? 'Mặc định' : labelOf('base', f.base);
  return [
    `Nhân vật: ${base}`,
    `${labelOf('hair', f.hair)} màu ${colorOf(f.hairColor)}`,
    `Nón: ${labelOf('hat', f.hat)}`,
    `${labelOf('top', f.top)} màu ${colorOf(f.topColor)}`,
    `${labelOf('bottom', f.bottom)} màu ${colorOf(f.bottomColor)}`,
    `Phụ kiện: ${labelOf('accessory', f.accessory)}`,
    `Giày dép: ${labelOf('shoes', f.shoes)}`,
  ].join(', ');
}

/** The figure to draw for a code from the API: null (no saved figure) or an unreadable code → the default (008 AC-7.8). */
export const drawableOf = (code: string | null | undefined): DrawableFigure =>
  (code ? decodeFigure(code) : null) ?? DEFAULT_FIGURE;
