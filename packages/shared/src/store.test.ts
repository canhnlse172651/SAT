import { describe, expect, it } from 'vitest';
import {
  CHIBI_BASIC,
  CHIBI_SLOTS,
  DEFAULT_FIGURE,
  STARTER_FIGURES,
  WEARABLE_SLOTS,
  decodeFigure,
  isPurchasable,
  type DrawableFigure,
} from './chibi.js';
import {
  STORE_GENDERS,
  genderLabel,
  MAX_STORE_PRICE,
  MIN_STORE_PRICE,
  STORE_ERROR_CODES,
  STORE_ITEMS,
  STORE_MESSAGES,
  STORE_PATH,
  STORE_TABS,
  WARDROBE_PATH,
  WARDROBE_QUERY,
  itemName,
  storeItem,
  storePriceSchema,
  wornPurchasables,
} from './store.js';

/** The catalogue of spec §7 / data-model §1: id -> [tier, default xu], in catalogue order. */
const EXPECTED: ReadonlyArray<readonly [string, 'regular' | 'premium', number]> = [
  ['hat:cap', 'regular', 150],
  ['hat:beanie', 'regular', 150],
  ['hat:bow', 'regular', 150],
  ['hat:witch', 'regular', 300],
  ['hat:fedora', 'regular', 300],
  ['hat:crown', 'premium', 2000],
  ['hat:nonLa', 'premium', 2000],
  ['top:shirt', 'regular', 200],
  ['top:hoodie', 'regular', 250],
  ['top:sweater', 'regular', 250],
  ['top:jacket', 'regular', 300],
  ['top:vest', 'regular', 400],
  ['top:jersey', 'regular', 250],
  ['bottom:pants', 'regular', 200],
  ['bottom:overalls', 'regular', 250],
  ['bottom:skirt', 'regular', 200],
  ['bottom:flare', 'regular', 250],
  ['outfit:dollDress', 'premium', 4000],
  ['outfit:aoDai', 'premium', 5000],
  ['outfit:aoDaiNam', 'premium', 5000],
  ['accessory:glasses', 'regular', 150],
  ['accessory:backpack', 'regular', 250],
  ['accessory:cape', 'regular', 400],
  ['accessory:wand', 'regular', 500],
  ['accessory:wings', 'regular', 800],
  ['accessory:tie', 'regular', 200],
  ['accessory:flag', 'premium', 2500],
  ['accessory:sword', 'premium', 2500],
  ['accessory:diploma', 'premium', 5000],
  ['shoes:sandals', 'regular', 100],
  ['shoes:slippers', 'regular', 100],
  ['shoes:leather', 'regular', 200],
  ['shoes:boots', 'regular', 250],
  ['shoes:cleats', 'regular', 250],
];

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const figure = (patch: Partial<DrawableFigure>): DrawableFigure => ({
  ...DEFAULT_FIGURE,
  ...patch,
});

describe('STORE_ITEMS catalogue', () => {
  it('[017:AC-20.2] lists the 34 items of the Store in catalogue order with ids <slot>:<option>', () => {
    expect(STORE_ITEMS).toHaveLength(34);
    expect(STORE_ITEMS.map((i) => i.id)).toEqual(EXPECTED.map((e) => e[0]));
    for (const item of STORE_ITEMS) expect(item.id).toBe(`${item.slot}:${item.option}`);
  });

  it('[017:AC-20.2] marks 26 items regular and 8 premium ("Cao cấp") with the tiers of §7', () => {
    expect(STORE_ITEMS.filter((i) => i.tier === 'regular')).toHaveLength(26);
    expect(STORE_ITEMS.filter((i) => i.tier === 'premium')).toHaveLength(8);
    for (const [id, tier] of EXPECTED) expect(storeItem(id)?.tier).toBe(tier);
  });

  it('[017:AC-14.2] has the default prices of §7 (regular 6.800 xu, premium 28.000 xu)', () => {
    for (const [id, , price] of EXPECTED) expect(storeItem(id)?.defaultPrice).toBe(price);
    expect(sum(STORE_ITEMS.filter((i) => i.tier === 'regular').map((i) => i.defaultPrice))).toBe(
      6800,
    );
    expect(sum(STORE_ITEMS.filter((i) => i.tier === 'premium').map((i) => i.defaultPrice))).toBe(
      28000,
    );
  });

  it('[017:AC-14.5] keeps every default price an integer inside 10 - 100.000', () => {
    for (const i of STORE_ITEMS) {
      expect(Number.isInteger(i.defaultPrice)).toBe(true);
      expect(i.defaultPrice).toBeGreaterThanOrEqual(MIN_STORE_PRICE);
      expect(i.defaultPrice).toBeLessThanOrEqual(MAX_STORE_PRICE);
    }
  });

  it('[017:AC-9.6] puts premium items after the regular ones inside every tab', () => {
    for (const slot of WEARABLE_SLOTS) {
      const tiers = STORE_ITEMS.filter((i) => i.slot === slot).map((i) => i.tier);
      const firstPremium = tiers.indexOf('premium');
      if (firstPremium >= 0) {
        expect(tiers.slice(firstPremium).every((t) => t === 'premium')).toBe(true);
      }
    }
  });

  it('[017:AC-9.2] groups items by slot in WEARABLE_SLOTS order (tab order = catalogue order)', () => {
    const slotsInOrder = STORE_ITEMS.map((i) => i.slot).filter((s, n, a) => a.indexOf(s) === n);
    expect(slotsInOrder).toEqual(
      WEARABLE_SLOTS.filter((s) => STORE_ITEMS.some((i) => i.slot === s)),
    );
  });

  it('[017:AC-9.2] looks an item up by id and names it with the chibi.ts label', () => {
    expect(storeItem('hat:crown')?.slot).toBe('hat');
    expect(storeItem('hat:none')).toBeUndefined();
    expect(storeItem('nope')).toBeUndefined();
    expect(itemName('hat:crown')).toBe('Vương miện');
    expect(itemName('outfit:aoDai')).toBe('Áo dài Việt Nam');
    expect(itemName('accessory:diploma')).toBe('Tấm bằng "HSK9"');
  });
});

describe('STORE_TABS', () => {
  it('[017:AC-9.1] shows Nón · Áo · Quần / Váy · Bộ trang phục · Phụ kiện · Giày dép in WEARABLE_SLOTS order', () => {
    expect(STORE_TABS.map((t) => t.slot)).toEqual([...WEARABLE_SLOTS]);
    expect(STORE_TABS.map((t) => t.label)).toEqual([
      'Nón',
      'Áo',
      'Quần / Váy',
      'Bộ trang phục',
      'Phụ kiện',
      'Giày dép',
    ]);
  });

  it('[017:AC-9.1] opens on the first tab "Nón"', () => {
    expect(STORE_TABS[0]?.slot).toBe('hat');
    expect(STORE_TABS[0]?.label).toBe('Nón');
  });
});

describe('sync guard with chibi.ts v2', () => {
  const purchasableInChibi = WEARABLE_SLOTS.flatMap((slot) =>
    CHIBI_SLOTS[slot].options
      .filter((o) => isPurchasable(slot, o.id))
      .map((o) => `${slot}:${o.id}`),
  );

  it('[017:AC-9.2] every STORE_ITEMS id is a purchasable (non-basic) option of chibi.ts', () => {
    for (const item of STORE_ITEMS) {
      const options: readonly { id: string }[] = CHIBI_SLOTS[item.slot].options;
      expect(
        options.some((o) => o.id === item.option),
        item.id,
      ).toBe(true);
      expect(isPurchasable(item.slot, item.option), item.id).toBe(true);
      expect(item.option, item.id).not.toBe(CHIBI_BASIC[item.slot]);
    }
  });

  it('[017:AC-9.2] every purchasable option of chibi.ts has a Store entry (no unpriced item)', () => {
    const stored = new Set(STORE_ITEMS.map((i) => i.id));
    for (const id of purchasableInChibi) expect(stored.has(id), id).toBe(true);
    expect([...stored].sort()).toEqual([...purchasableInChibi].sort());
  });

  it('[017:AC-9.2] never lists the free basic outfit, base, skin or hair in the Store', () => {
    for (const slot of WEARABLE_SLOTS) {
      expect(STORE_ITEMS.some((i) => i.id === `${slot}:${CHIBI_BASIC[slot]}`)).toBe(false);
    }
    expect(STORE_ITEMS.some((i) => ['base', 'hair', 'skin'].includes(i.slot))).toBe(false);
  });
});

describe('wornPurchasables', () => {
  it('[017:AC-10.7] is empty for the default figure and for the basic outfit', () => {
    expect(wornPurchasables(DEFAULT_FIGURE)).toEqual([]);
    expect(
      wornPurchasables(figure({ skin: 'tan', hair: 'long', hairColor: 'red', topColor: 'pink' })),
    ).toEqual([]);
  });

  it('[017:AC-10.7] excludes free parts of every starter figure but lists paid options in catalogue order', () => {
    for (const f of Object.values(STARTER_FIGURES)) {
      for (const id of wornPurchasables(f)) expect(storeItem(id)).toBeDefined();
    }
    const worn = wornPurchasables(
      figure({ shoes: 'boots', hat: 'crown', accessory: 'wings', top: 'hoodie', bottom: 'pants' }),
    );
    expect(worn).toEqual([
      'hat:crown',
      'top:hoodie',
      'bottom:pants',
      'accessory:wings',
      'shoes:boots',
    ]);
  });

  it('[017:AC-10.7] counts an outfit as one item and nothing for the basic top and bottom', () => {
    const worn = wornPurchasables(figure({ outfit: 'aoDai', top: 'tee', bottom: 'shorts' }));
    expect(worn).toEqual(['outfit:aoDai']);
  });

  it('[017:AC-10.7] lists the paid items of a legacy v1 figure (10-character code)', () => {
    const legacy = decodeFigure('1513043014');
    expect(legacy).not.toBeNull();
    expect(legacy?.outfit).toBe('none');
    expect(wornPurchasables(legacy as DrawableFigure)).toEqual([
      'hat:bow',
      'bottom:skirt',
      'accessory:wings',
      'shoes:slippers',
    ]);
  });
});

describe('storePriceSchema', () => {
  it('[017:AC-14.4] accepts integers from 10 to 100.000 inclusive', () => {
    expect(MIN_STORE_PRICE).toBe(10);
    expect(MAX_STORE_PRICE).toBe(100_000);
    for (const p of [10, 11, 150, 99_999, 100_000])
      expect(storePriceSchema.safeParse(p).success).toBe(true);
  });

  it('[017:AC-14.5] rejects empty, non-integer, below 10, above 100.000 and non-numeric prices', () => {
    for (const p of [9, 0, -5, 100_001, 12.5, Number.NaN, Infinity, '', '150', null, undefined]) {
      expect(storePriceSchema.safeParse(p).success, String(p)).toBe(false);
    }
  });
});

describe('STORE_MESSAGES and error codes', () => {
  it('[017:AC-10.5] words the refusals exactly as the spec', () => {
    expect(STORE_MESSAGES.notEnoughCoins).toBe('Bạn không đủ xu để mua món này.');
    expect(STORE_MESSAGES.alreadyOwned).toBe('Bạn đã sở hữu món này.');
    expect(STORE_MESSAGES.priceChanged).toBe(
      'Món này không còn bán hoặc đã đổi giá. Vui lòng tải lại Cửa hàng.',
    );
    expect(STORE_MESSAGES.purchaseFailed).toBe('Chưa mua được. Vui lòng thử lại.');
  });

  it('[017:AC-9.5] words the catalogue load failure and T28 validation as the spec', () => {
    expect(STORE_MESSAGES.loadFailed).toBe('Không tải được Cửa hàng. Vui lòng thử lại.');
    expect(STORE_MESSAGES.priceInvalid).toBe('Giá phải là số nguyên từ 10 đến 100.000 xu.');
  });

  it('[017:AC-10.7] declares the purchase error codes with stable string values', () => {
    expect(STORE_ERROR_CODES.INSUFFICIENT_COINS).toBe('INSUFFICIENT_COINS');
    expect(STORE_ERROR_CODES.ALREADY_OWNED).toBe('ALREADY_OWNED');
    expect(STORE_ERROR_CODES.PRICE_CHANGED).toBe('PRICE_CHANGED');
  });
});

describe('link constants', () => {
  it('[017:AC-10.3] pins S24 to /tu-hoc/cua-hang', () => {
    expect(STORE_PATH).toBe('/tu-hoc/cua-hang');
  });

  it('[017:AC-10.3] pins the wardrobe query and path to S10 with the dialog open', () => {
    expect(WARDROBE_QUERY).toBe('hop=nhan-vat');
    expect(WARDROBE_PATH).toBe('/hv/ho-so?hop=nhan-vat');
    expect(WARDROBE_PATH.endsWith(`?${WARDROBE_QUERY}`)).toBe(true);
  });
});

describe('V26-33 genders and new items (017 AC-20.1, AC-20.2)', () => {
  it('[017:AC-20.1] gives every item exactly one gender: 6 Nữ, 6 Nam, 22 Chung', () => {
    const count = (g: string) => STORE_ITEMS.filter((i) => i.gender === g).length;
    expect([count('female'), count('male'), count('unisex')]).toEqual([6, 6, 22]);
  });

  it('[017:AC-20.2] sells 26 regular and 8 premium items at the §7 default prices', () => {
    const sum = (tier: string) =>
      STORE_ITEMS.filter((i) => i.tier === tier).reduce((n, i) => n + i.defaultPrice, 0);
    expect(STORE_ITEMS.filter((i) => i.tier === 'regular')).toHaveLength(26);
    expect(STORE_ITEMS.filter((i) => i.tier === 'premium')).toHaveLength(8);
    expect([sum('regular'), sum('premium')]).toEqual([6800, 28000]);
    const price = (id: string) => STORE_ITEMS.find((i) => i.id === id)?.defaultPrice;
    expect(
      [
        'hat:fedora',
        'top:vest',
        'top:jersey',
        'accessory:tie',
        'shoes:cleats',
        'outfit:aoDaiNam',
      ].map(price),
    ).toEqual([300, 400, 250, 200, 250, 5000]);
    expect(itemName('outfit:aoDaiNam')).toBe('Áo dài khăn đóng');
    expect(itemName('shoes:cleats')).toBe('Giày đá bóng');
  });

  it('[017:AC-18.1] names the genders "Nam", "Nữ", "Chung"', () => {
    expect(STORE_GENDERS.map((g) => g.label)).toEqual(['Nam', 'Nữ', 'Chung']);
    expect(genderLabel('unisex')).toBe('Chung');
  });
});
