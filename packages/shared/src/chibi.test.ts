import { describe, expect, it } from 'vitest';
import {
  ITEM_COLORS,
  fitToBase,
  fitsBase,
  itemGender,
  withoutGarmentColors,
  CHIBI_BASIC,
  CHIBI_COLORS,
  CHIBI_SKINS,
  CHIBI_SLOTS,
  DEFAULT_FIGURE,
  OUTFIT_DEFAULT_COLOR,
  STARTER_FIGURES,
  WEARABLE_SLOTS,
  type ChibiFigure,
  type DrawableFigure,
  type WearableSlot,
  decodeFigure,
  describeFigure,
  drawableOf,
  encodeFigure,
  figureEquals,
  figureRejection,
  figureSchema,
  isLegacyFigureCode,
  isPurchasable,
  isWorn,
  takeOff,
  toggleWorn,
  wear,
} from './chibi.js';

const crowned: ChibiFigure = {
  base: 'female',
  skin: 'tan',
  hair: 'bun',
  hairColor: 'brown',
  hat: 'crown',
  top: 'tee',
  topColor: 'pink',
  bottom: 'shorts',
  bottomColor: 'black',
  outfit: 'none',
  outfitColor: 'red',
  accessory: 'wings',
  shoes: 'sneakers',
};

const inAoDai: ChibiFigure = {
  ...crowned,
  outfit: 'aoDai',
  outfitColor: 'yellow',
  topColor: 'blue',
  bottomColor: 'green',
};

const ids = (slot: keyof typeof CHIBI_SLOTS): string[] =>
  (CHIBI_SLOTS[slot]?.options ?? []).map((o) => o.id as string);
const labels = (slot: keyof typeof CHIBI_SLOTS): string[] =>
  (CHIBI_SLOTS[slot]?.options ?? []).map((o) => o.label as string);
const colorIds: string[] = CHIBI_COLORS.map((c) => c.id);
const skinIds: string[] = (CHIBI_SKINS ?? []).map((s) => s.id);

/* v1 option lists (the 10-character code, ADR-0011): every one must stay the prefix of its v2 list. */
const V1: Record<string, string[]> = {
  base: ['male', 'female'],
  hair: ['spiky', 'side', 'bob', 'long', 'twin', 'bun'],
  hat: ['none', 'cap', 'beanie', 'bow', 'crown', 'witch'],
  top: ['tee', 'shirt', 'hoodie', 'sweater', 'jacket'],
  bottom: ['shorts', 'pants', 'overalls', 'skirt', 'flare'],
  accessory: ['none', 'wings', 'wand', 'cape', 'backpack', 'glasses'],
  shoes: ['sneakers', 'leather', 'boots', 'sandals', 'slippers'],
};
const V1_ORDER = [
  'base',
  'hair',
  'hairColor',
  'hat',
  'top',
  'topColor',
  'bottom',
  'bottomColor',
  'accessory',
  'shoes',
] as const;

/** Deterministic PRNG (mulberry32) so property-style loops are reproducible. */
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T>(r: () => number, list: readonly T[]): T =>
  list[Math.floor(r() * list.length)] as T;

function randomFigure(r: () => number): ChibiFigure {
  const outfit = r() < 0.5 ? 'none' : pick(r, ids('outfit').slice(1));
  return {
    base: pick(r, ids('base')),
    skin: pick(r, skinIds),
    hair: pick(r, ids('hair')),
    hairColor: pick(r, colorIds),
    hat: pick(r, ids('hat')),
    top: outfit === 'none' ? pick(r, ids('top')) : 'tee',
    topColor: pick(r, colorIds),
    bottom: outfit === 'none' ? pick(r, ids('bottom')) : 'shorts',
    bottomColor: pick(r, colorIds),
    outfit,
    outfitColor: pick(r, colorIds),
    accessory: pick(r, ids('accessory')),
    shoes: pick(r, ids('shoes')),
  } as ChibiFigure;
}

const COLOR_KEYS = ['hairColor', 'topColor', 'bottomColor', 'outfitColor'] as const;
const sampleFigures = (n: number, seed = 2611): ChibiFigure[] => {
  const r = rng(seed);
  return Array.from({ length: n }, () => randomFigure(r));
};
const allWearables = (): [WearableSlot, string][] =>
  WEARABLE_SLOTS.flatMap((s) => ids(s).map((o) => [s, o] as [WearableSlot, string]));

describe('011 §7 catalogue v2 (AC-16.1, AC-16.5)', () => {
  it('[011:AC-16.1] has the groups with the spec labels, "Bộ trang phục" included', () => {
    const label = (k: keyof typeof CHIBI_SLOTS) => CHIBI_SLOTS[k].label;
    expect(label('base')).toBe('Nhân vật gốc');
    expect(label('hair')).toBe('Tóc');
    expect(label('hat')).toBe('Nón');
    expect(label('top')).toBe('Áo');
    expect(label('bottom')).toBe('Quần / Váy');
    expect(label('outfit')).toBe('Bộ trang phục');
    expect(label('accessory')).toBe('Phụ kiện');
    expect(label('shoes')).toBe('Giày dép');
    expect(Object.keys(CHIBI_SLOTS).sort()).toEqual(
      ['accessory', 'base', 'bottom', 'hair', 'hat', 'outfit', 'shoes', 'top'].sort(),
    );
  });

  it('[011:AC-16.1] lists exactly the options of the catalogue, in code order', () => {
    expect(labels('base')).toEqual(['Nam', 'Nữ']);
    expect(labels('hair')).toEqual([
      'Tóc ngắn dựng',
      'Tóc ngắn rẽ ngôi',
      'Tóc bob',
      'Tóc dài',
      'Tóc buộc hai bên',
      'Tóc búi',
    ]);
    expect(labels('hat')).toEqual([
      'Không',
      'Mũ lưỡi trai',
      'Mũ len',
      'Nơ cài tóc',
      'Vương miện',
      'Mũ phù thủy',
      'Nón lá',
      'Mũ phớt',
    ]);
    expect(labels('top')).toEqual([
      'Áo phông',
      'Áo sơ mi',
      'Áo hoodie',
      'Áo len',
      'Áo khoác',
      'Áo vest',
      'Áo đấu bóng đá',
    ]);
    expect(labels('bottom')).toEqual(['Quần short', 'Quần dài', 'Quần yếm', 'Váy ngắn', 'Váy xòe']);
    expect(labels('outfit')).toEqual([
      'Không',
      'Đầm búp bê xòe',
      'Áo dài Việt Nam',
      'Áo dài khăn đóng',
    ]);
    expect(labels('accessory')).toEqual([
      'Không',
      'Đôi cánh',
      'Gậy phép thuật',
      'Áo choàng',
      'Ba lô',
      'Kính tròn',
      'Cờ Việt Nam',
      'Thanh kiếm',
      'Tấm bằng "HSK9"',
      'Cà vạt',
    ]);
    expect(labels('shoes')).toEqual([
      'Giày thể thao',
      'Giày da',
      'Bốt',
      'Dép xăng-đan',
      'Dép lê',
      'Giày đá bóng',
    ]);
  });

  it('[011:AC-16.5] has 6 skin tones with frozen ids and Vietnamese labels, in display order', () => {
    expect(skinIds).toEqual(['rosy', 'light', 'golden', 'tan', 'brown', 'dark']);
    expect(CHIBI_SKINS.map((s) => s.label)).toEqual([
      'Trắng hồng',
      'Sáng',
      'Vàng nhạt',
      'Bánh mật',
      'Nâu',
      'Nâu đậm',
    ]);
  });

  it('[011:AC-16.5] has 8 colours, palettes only for hair, top, bottom and outfit, each named with its group', () => {
    expect(CHIBI_COLORS.map((c) => c.label)).toEqual([
      'Đen',
      'Nâu',
      'Vàng',
      'Đỏ',
      'Hồng',
      'Xanh dương',
      'Xanh lá',
      'Trắng',
    ]);
    expect(colorIds).toEqual(['black', 'brown', 'yellow', 'red', 'pink', 'blue', 'green', 'white']);
    const colored = Object.entries(CHIBI_SLOTS)
      .filter(([, s]) => 'colorLabel' in s)
      .map(([k]) => k)
      .sort();
    expect(colored).toEqual(['bottom', 'hair', 'outfit', 'top']);
    const colorLabel = (k: 'hair' | 'top' | 'bottom' | 'outfit') =>
      (CHIBI_SLOTS[k] as { colorLabel: string }).colorLabel;
    expect(colorLabel('hair')).toBe('Màu tóc');
    expect(colorLabel('top')).toBe('Màu áo');
    expect(colorLabel('bottom')).toBe('Màu quần / váy');
    expect(colorLabel('outfit')).toBe('Màu bộ trang phục');
  });

  it('[011:AC-16.12] pins the append-only indexes: every v1 list is the prefix of its v2 list', () => {
    for (const [slot, v1] of Object.entries(V1)) {
      expect(ids(slot as keyof typeof CHIBI_SLOTS).slice(0, v1.length)).toEqual(v1);
    }
    expect(ids('hat')[6]).toBe('nonLa');
    expect(ids('accessory')[6]).toBe('flag');
    expect(ids('accessory')[7]).toBe('sword');
    expect(ids('accessory')[8]).toBe('diploma');
    expect(ids('outfit')).toEqual(['none', 'dollDress', 'aoDai', 'aoDaiNam']);
  });

  it('[011:AC-16.12] has the wearable slots in AC-16.12 order and the basic outfit of §7', () => {
    expect(WEARABLE_SLOTS).toEqual(['hat', 'top', 'bottom', 'outfit', 'accessory', 'shoes']);
    expect(CHIBI_BASIC).toEqual({
      hat: 'none',
      top: 'tee',
      bottom: 'shorts',
      outfit: 'none',
      accessory: 'none',
      shoes: 'sneakers',
    });
    expect(OUTFIT_DEFAULT_COLOR).toBe('red');
  });

  it('[011:AC-16.24] has 34 purchasable options whose ids `<slot>:<option>` are the 017 Store ids', () => {
    const purchasable = allWearables()
      .filter(([s, o]) => isPurchasable(s, o))
      .map(([s, o]) => `${s}:${o}`);
    expect(purchasable).toHaveLength(34);
    expect([...purchasable].sort()).toEqual(
      [
        'hat:cap',
        'hat:beanie',
        'hat:bow',
        'hat:witch',
        'hat:crown',
        'hat:nonLa',
        'top:shirt',
        'top:hoodie',
        'top:sweater',
        'top:jacket',
        'bottom:pants',
        'bottom:overalls',
        'bottom:skirt',
        'bottom:flare',
        'outfit:dollDress',
        'outfit:aoDai',
        'accessory:glasses',
        'accessory:backpack',
        'accessory:cape',
        'accessory:wand',
        'accessory:wings',
        'accessory:flag',
        'accessory:sword',
        'accessory:diploma',
        'shoes:sandals',
        'shoes:slippers',
        'shoes:leather',
        'shoes:boots',
        'hat:fedora',
        'top:vest',
        'top:jersey',
        'outfit:aoDaiNam',
        'accessory:tie',
        'shoes:cleats',
      ].sort(),
    );
    for (const s of WEARABLE_SLOTS) expect(isPurchasable(s, CHIBI_BASIC[s])).toBe(false);
  });

  it('[011:AC-16.3] defines the default figure with skin "Sáng" and no outfit', () => {
    expect(DEFAULT_FIGURE).toEqual({
      base: 'neutral',
      skin: 'light',
      hair: 'bob',
      hairColor: 'black',
      hat: 'none',
      top: 'tee',
      topColor: 'green',
      bottom: 'shorts',
      bottomColor: 'black',
      outfit: 'none',
      outfitColor: 'red',
      accessory: 'none',
      shoes: 'sneakers',
    });
  });

  it('[011:AC-16.3] defines the starter sets: the female starter has no bow and no skirt', () => {
    expect(STARTER_FIGURES.male).toEqual({
      base: 'male',
      skin: 'light',
      hair: 'spiky',
      hairColor: 'black',
      hat: 'none',
      top: 'tee',
      topColor: 'green',
      bottom: 'shorts',
      bottomColor: 'black',
      outfit: 'none',
      outfitColor: 'red',
      accessory: 'none',
      shoes: 'sneakers',
    });
    expect(STARTER_FIGURES.female).toEqual({
      base: 'female',
      skin: 'light',
      hair: 'long',
      hairColor: 'black',
      hat: 'none',
      top: 'tee',
      topColor: 'green',
      bottom: 'shorts',
      bottomColor: 'black',
      outfit: 'none',
      outfitColor: 'red',
      accessory: 'none',
      shoes: 'sneakers',
    });
  });
});

describe('011 AC-17.4 validation (figureSchema v2)', () => {
  it('[011:AC-17.4] accepts every option of every group and the starter sets', () => {
    expect(figureSchema.safeParse(crowned).success).toBe(true);
    expect(figureSchema.safeParse(inAoDai).success).toBe(true);
    expect(figureSchema.safeParse(STARTER_FIGURES.male).success).toBe(true);
    expect(figureSchema.safeParse(STARTER_FIGURES.female).success).toBe(true);
    for (const skin of skinIds) {
      expect(figureSchema.safeParse({ ...crowned, skin }).success, skin).toBe(true);
    }
    for (const slot of [
      'base',
      'hair',
      'hat',
      'top',
      'bottom',
      'outfit',
      'accessory',
      'shoes',
    ] as const) {
      for (const id of ids(slot)) {
        const f =
          slot === 'outfit' && id !== 'none'
            ? { ...crowned, outfit: id }
            : { ...crowned, [slot]: id };
        expect(figureSchema.safeParse(f).success, `${slot}:${id}`).toBe(true);
      }
    }
    for (const c of colorIds) {
      for (const key of COLOR_KEYS) {
        expect(figureSchema.safeParse({ ...crowned, [key]: c }).success, `${key}:${c}`).toBe(true);
      }
    }
  });

  it('[011:AC-17.4] accepts every seeded figure that follows the outfit rule', () => {
    for (const f of sampleFigures(200)) expect(figureSchema.safeParse(f).success).toBe(true);
  });

  const { skin: _skin, ...withoutSkin } = crowned;
  void _skin;
  it.each([
    ['an unknown hat', { ...crowned, hat: 'cowboy' }, 'hat', 'invalid'],
    ['an unknown colour', { ...crowned, hairColor: 'purple' }, 'hair', 'invalid'],
    ['an unknown outfit colour', { ...crowned, outfitColor: 'purple' }, 'outfit', 'invalid'],
    ['a colour for a group without palette', { ...crowned, hatColor: 'red' }, 'hat', 'invalid'],
    ['a missing group', { ...crowned, shoes: undefined }, 'shoes', 'invalid'],
    ['a missing skin', withoutSkin, 'skin', 'invalid'],
    ['an unknown skin', { ...crowned, skin: 'purple' }, 'skin', 'invalid'],
    ['an unknown outfit', { ...crowned, outfit: 'tuxedo' }, 'outfit', 'invalid'],
    ['an unknown base', { ...crowned, base: 'other' }, 'base', 'invalid'],
    ['the default (neutral) body', { ...crowned, base: 'neutral' }, 'base', 'invalid'],
    [
      'an outfit over a non-basic top',
      { ...crowned, outfit: 'aoDai', top: 'shirt' },
      'outfit',
      'outfitConflict',
    ],
    [
      'an outfit over a non-basic bottom',
      { ...crowned, outfit: 'dollDress', bottom: 'pants' },
      'outfit',
      'outfitConflict',
    ],
  ])('[011:AC-17.4] rejects %s and names { group, reason }', (_, input, group, reason) => {
    expect(figureSchema.safeParse(input).success).toBe(false);
    expect(figureRejection(input)).toEqual({ group, reason });
  });

  it('[011:AC-17.4] names no group for a valid figure, outfit worn or not', () => {
    expect(figureRejection(crowned)).toBeNull();
    expect(figureRejection(inAoDai)).toBeNull();
  });
});

describe('011 wearing rules (AC-16.13, AC-16.14, AC-16.20, AC-16.21)', () => {
  const figures = sampleFigures(120);
  const plain: ChibiFigure = { ...crowned, accessory: 'none', hat: 'none' };

  it('[011:AC-16.13] wearing a plain item replaces the item of the same group and nothing else', () => {
    expect(wear(plain, 'hat', 'witch')).toEqual({ ...plain, hat: 'witch' });
    expect(wear(plain, 'shoes', 'boots').shoes).toBe('boots');
    expect(wear(plain, 'top', 'hoodie')).toEqual({ ...plain, top: 'hoodie' });
    expect(wear(plain, 'bottom', 'flare')).toEqual({ ...plain, bottom: 'flare' });
    expect(plain.hat).toBe('none'); // input is not mutated
  });

  it('[011:AC-16.20] wearing an outfit replaces top and bottom with the basic ones, keeping every colour', () => {
    const start: ChibiFigure = { ...crowned, top: 'jacket', bottom: 'pants' };
    const w = wear(start, 'outfit', 'aoDai');
    expect(w.outfit).toBe('aoDai');
    expect(w.top).toBe('tee');
    expect(w.bottom).toBe('shorts');
    expect(w.outfitColor).toBe(start.outfitColor); // worn in the current outfit colour
    for (const k of COLOR_KEYS) expect(w[k]).toBe(start[k]);
    expect(wear(start, 'outfit', 'dollDress').outfit).toBe('dollDress');
  });

  it('[011:AC-16.21] wearing a top under an outfit removes the outfit and resets the bottom', () => {
    const w = wear(inAoDai, 'top', 'hoodie');
    expect(w.outfit).toBe('none');
    expect(w.top).toBe('hoodie');
    expect(w.bottom).toBe('shorts');
    for (const k of COLOR_KEYS) expect(w[k]).toBe(inAoDai[k]);
  });

  it('[011:AC-16.21] wearing a bottom under an outfit removes the outfit and resets the top', () => {
    const w = wear(inAoDai, 'bottom', 'flare');
    expect(w.outfit).toBe('none');
    expect(w.bottom).toBe('flare');
    expect(w.top).toBe('tee');
    for (const k of COLOR_KEYS) expect(w[k]).toBe(inAoDai[k]);
  });

  it('[011:AC-16.14] taking an item off returns its group to the basic outfit', () => {
    expect(takeOff(crowned, 'hat').hat).toBe('none');
    expect(takeOff({ ...crowned, accessory: 'sword' }, 'accessory').accessory).toBe('none');
    expect(takeOff({ ...crowned, shoes: 'boots' }, 'shoes').shoes).toBe('sneakers');
    expect(takeOff({ ...crowned, top: 'jacket' }, 'top').top).toBe('tee');
    expect(takeOff({ ...crowned, bottom: 'flare' }, 'bottom').bottom).toBe('shorts');
    const off = takeOff(inAoDai, 'outfit');
    expect(off.outfit).toBe('none');
    expect(off.top).toBe('tee');
    expect(off.bottom).toBe('shorts');
  });

  it('[011:AC-16.12] isWorn is true only for the worn option and never for a basic one', () => {
    expect(isWorn(crowned, 'hat', 'crown')).toBe(true);
    expect(isWorn(crowned, 'hat', 'witch')).toBe(false);
    expect(isWorn(crowned, 'hat', 'none')).toBe(false);
    expect(isWorn(crowned, 'top', 'tee')).toBe(false); // basic: never "Đang mặc"
    expect(isWorn(inAoDai, 'outfit', 'aoDai')).toBe(true);
    expect(isWorn(inAoDai, 'outfit', 'dollDress')).toBe(false);
    expect(isWorn(inAoDai, 'top', 'shirt')).toBe(false);
    expect(isWorn(crowned, 'outfit', 'none')).toBe(false);
  });

  it('[011:AC-16.13] toggleWorn wears an item that is off and takes it off when it is worn', () => {
    const on = toggleWorn(plain, 'hat', 'crown');
    expect(on.hat).toBe('crown');
    expect(isWorn(on, 'hat', 'crown')).toBe(true);
    const off = toggleWorn(on, 'hat', 'crown');
    expect(off.hat).toBe('none');
    expect(isWorn(off, 'hat', 'crown')).toBe(false);
    expect(toggleWorn(inAoDai, 'outfit', 'dollDress').outfit).toBe('dollDress');
  });

  it('[011:AC-16.7] no wearing rule ever changes a colour (seeded figures, every item)', () => {
    for (const f of figures) {
      for (const [slot, option] of allWearables()) {
        for (const g of [wear(f, slot, option), takeOff(f, slot), toggleWorn(f, slot, option)]) {
          for (const k of COLOR_KEYS) expect(g[k], `${slot}:${option}:${k}`).toBe(f[k]);
          expect(g.base).toBe(f.base);
          expect(g.skin).toBe(f.skin);
          expect(g.hair).toBe(f.hair);
        }
      }
    }
  });

  it('[011:AC-17.4] every result of the wearing rules is a valid figure (outfit rule kept)', () => {
    for (const f of figures) {
      for (const [slot, option] of allWearables()) {
        expect(
          figureSchema.safeParse(wear(f, slot, option)).success,
          `wear ${slot}:${option}`,
        ).toBe(true);
        expect(figureSchema.safeParse(takeOff(f, slot)).success, `off ${slot}`).toBe(true);
      }
    }
  });

  it('[011:AC-16.13] wear puts a purchasable item on and isWorn reports it (seeded figures)', () => {
    for (const f of figures) {
      for (const [slot, option] of allWearables()) {
        if (!isPurchasable(slot, option)) continue;
        const w = wear(f, slot, option);
        expect(isWorn(w, slot, option), `${slot}:${option}`).toBe(true);
        if (slot === 'outfit') {
          expect(w.top).toBe('tee');
          expect(w.bottom).toBe('shorts');
        } else if (slot === 'top' || slot === 'bottom') {
          expect(w.outfit).toBe('none');
        } else {
          expect(w.outfit).toBe(f.outfit);
        }
        for (const other of ['hat', 'accessory', 'shoes'] as const) {
          if (other !== slot) expect(w[other]).toBe(f[other]);
        }
      }
    }
  });

  it('[011:AC-16.14] takeOff leaves the slot at its basic outfit and removes "Đang mặc"', () => {
    for (const f of figures) {
      for (const slot of WEARABLE_SLOTS) {
        const off = takeOff(f, slot);
        expect(off[slot]).toBe(CHIBI_BASIC[slot]);
        for (const o of ids(slot)) expect(isWorn(off, slot, o)).toBe(false);
        if (slot === 'outfit') {
          expect(off.top).toBe('tee');
          expect(off.bottom).toBe('shorts');
        }
      }
    }
  });

  it('[011:AC-16.13] toggling twice returns the start figure for a worn item or one that displaced nothing', () => {
    let displacedCount = 0;
    for (const f of figures) {
      for (const [slot, option] of allWearables()) {
        if (!isPurchasable(slot, option)) continue;
        const twice = toggleWorn(toggleWorn(f, slot, option), slot, option);
        const wasWorn = isWorn(f, slot, option);
        const displacedNothing =
          slot === 'outfit'
            ? f.outfit === 'none' && f.top === 'tee' && f.bottom === 'shorts'
            : slot === 'top' || slot === 'bottom'
              ? f.outfit === 'none' && f[slot] === CHIBI_BASIC[slot]
              : f[slot] === CHIBI_BASIC[slot];
        if (wasWorn || displacedNothing) {
          expect(figureEquals(twice, f), `${slot}:${option} returns to start`).toBe(true);
        } else {
          displacedCount += 1;
          expect(figureEquals(twice, f), `${slot}:${option} leaves displaced items off`).toBe(
            false,
          );
        }
      }
    }
    expect(displacedCount).toBeGreaterThan(0); // the sample exercises the "displaced" branch
  });

  it('[011:AC-16.21] toggling a top twice under an outfit keeps the outfit off (displaced item is not restored)', () => {
    const twice = toggleWorn(toggleWorn(inAoDai, 'top', 'hoodie'), 'top', 'hoodie');
    expect(twice.outfit).toBe('none');
    expect(figureEquals(twice, inAoDai)).toBe(false);
  });

  it('[011:AC-16.20] the wearing rules also work on the default figure (Store try-on, 017 AC-9.3)', () => {
    const w = wear(DEFAULT_FIGURE, 'outfit', 'dollDress');
    expect(w.base).toBe('neutral');
    expect(w.outfit).toBe('dollDress');
    expect(isWorn(w, 'outfit', 'dollDress')).toBe(true);
    expect(takeOff(w, 'outfit').outfit).toBe('none');
  });
});

describe('011 figureEquals (AC-16.7, AC-19.3)', () => {
  it('[011:AC-16.7] compares every visible group', () => {
    expect(figureEquals(crowned, { ...crowned })).toBe(true);
    expect(figureEquals(crowned, { ...crowned, hat: 'none' })).toBe(false);
    expect(figureEquals(crowned, { ...crowned, skin: 'dark' })).toBe(false);
    expect(figureEquals(crowned, { ...crowned, base: 'male' })).toBe(false);
    expect(figureEquals(crowned, { ...crowned, topColor: 'red' })).toBe(true); // V26-33: no garment colours
    expect(figureEquals(crowned, { ...crowned, bottomColor: 'red' })).toBe(true);
    expect(figureEquals(crowned, { ...crowned, hairColor: 'red' })).toBe(false);
    expect(figureEquals(inAoDai, { ...inAoDai, outfitColor: 'red' })).toBe(true);
    expect(figureEquals(inAoDai, { ...inAoDai, outfit: 'dollDress' })).toBe(false);
    expect(figureEquals(DEFAULT_FIGURE, { ...DEFAULT_FIGURE })).toBe(true);
  });

  it('[011:AC-16.7] ignores topColor / bottomColor while both wear an outfit', () => {
    expect(figureEquals(inAoDai, { ...inAoDai, topColor: 'white', bottomColor: 'black' })).toBe(
      true,
    );
  });

  it('[011:AC-16.7] ignores outfitColor while neither wears an outfit', () => {
    expect(figureEquals(crowned, { ...crowned, outfitColor: 'blue' })).toBe(true);
  });

  it('[011:AC-16.7] V26-31 example 1: take the áo dài off, change "Màu áo", put it back on -> equal to the saved figure', () => {
    const saved: ChibiFigure = { ...inAoDai, topColor: 'blue' };
    const off = takeOff(saved, 'outfit');
    expect(off.topColor).toBe('blue'); // the hidden colour comes back when the outfit is off
    const recoloured = { ...off, topColor: 'pink' as const };
    const again = wear(recoloured, 'outfit', 'aoDai');
    expect(figureEquals(again, saved)).toBe(true);
  });

  it('[011:AC-16.7] V26-31 example 2: change "Màu bộ trang phục", take the outfit off -> equal to the saved figure', () => {
    const saved: ChibiFigure = { ...crowned, outfit: 'none', outfitColor: 'red' };
    const wornThenOff = takeOff(wear(saved, 'outfit', 'aoDai'), 'outfit');
    expect(figureEquals({ ...wornThenOff, outfitColor: 'green' }, saved)).toBe(true);
    const worn: ChibiFigure = { ...inAoDai };
    const recoloured = { ...worn, outfitColor: 'blue' as const };
    expect(figureEquals(takeOff(recoloured, 'outfit'), takeOff(worn, 'outfit'))).toBe(true);
  });

  it('[011:AC-16.7] is false when any visible field differs (seeded figures, one field changed at a time)', () => {
    for (const f of sampleFigures(80, 31)) {
      // V26-33: garment colours are never drawn, so never a difference
      const hidden = new Set<string>(['topColor', 'bottomColor', 'outfitColor']);
      const keys = [
        'base',
        'skin',
        'hair',
        'hairColor',
        'hat',
        'accessory',
        'shoes',
        'outfit',
        'topColor',
        'bottomColor',
        'outfitColor',
      ] as const;
      for (const k of keys) {
        const options =
          k === 'skin'
            ? skinIds
            : k.endsWith('Color')
              ? colorIds
              : ids(k as keyof typeof CHIBI_SLOTS);
        const other = options.find((o) => o !== f[k]) as string;
        const g = { ...f, [k]: other } as ChibiFigure;
        if (k === 'outfit' && other !== 'none') {
          // a different outfit state is a visible difference even if top / bottom already match
          expect(figureEquals(f, g), 'outfit changed').toBe(false);
          continue;
        }
        expect(figureEquals(f, g), `${k} changed`).toBe(hidden.has(k));
      }
    }
  });
});

describe('compact figure code v2 (008 NFR-9, ADR-0011)', () => {
  it('[011:AC-17.1] encodes a figure as 13 characters, fields in the append-only order', () => {
    const f: ChibiFigure = {
      base: 'female',
      skin: 'dark',
      hair: 'bun',
      hairColor: 'pink',
      hat: 'witch',
      top: 'jacket',
      topColor: 'green',
      bottom: 'flare',
      bottomColor: 'white',
      outfit: 'none',
      outfitColor: 'blue',
      accessory: 'glasses',
      shoes: 'slippers',
    };
    const code = encodeFigure(f);
    expect(code).toHaveLength(13);
    expect(code).toBe('1545464754505');
    expect(code.slice(0, 10)).toBe('1545464754'); // v1 positions unchanged
  });

  it('[011:AC-17.1] writes the new options at their pinned indexes', () => {
    const f: ChibiFigure = {
      ...STARTER_FIGURES.male,
      hat: 'nonLa',
      accessory: 'diploma',
      outfit: 'aoDai',
      skin: 'rosy',
    };
    const code = encodeFigure(f);
    expect(code[3]).toBe('6'); // hat nonLa
    expect(code[8]).toBe('8'); // accessory diploma
    expect(code[10]).toBe('0'); // skin rosy
    expect(code[11]).toBe('2'); // outfit aoDai
    expect(encodeFigure({ ...f, accessory: 'flag' })[8]).toBe('6');
    expect(encodeFigure({ ...f, accessory: 'sword' })[8]).toBe('7');
  });

  it('[011:AC-17.1] round-trips every option of every field', () => {
    for (const start of [crowned, STARTER_FIGURES.male]) {
      for (const slot of Object.keys(CHIBI_SLOTS) as (keyof typeof CHIBI_SLOTS)[]) {
        for (const id of ids(slot)) {
          const f = { ...start, [slot]: id } as ChibiFigure;
          if (!figureSchema.safeParse(f).success) continue;
          expect(decodeFigure(encodeFigure(f)), `${slot}:${id}`).toEqual(f);
        }
      }
      for (const skin of skinIds) {
        const f = { ...start, skin } as ChibiFigure;
        expect(decodeFigure(encodeFigure(f))).toEqual(f);
      }
      for (const c of colorIds) {
        for (const key of COLOR_KEYS) {
          const f = { ...start, [key]: c } as ChibiFigure;
          expect(decodeFigure(encodeFigure(f)), `${key}:${c}`).toEqual(f);
        }
      }
    }
  });

  it('[011:AC-16.7] hidden colours survive encode / decode (the figure is written as given)', () => {
    const code = encodeFigure(inAoDai);
    expect(code).toHaveLength(13);
    expect(decodeFigure(code)).toEqual(inAoDai); // topColor blue, bottomColor green under the áo dài
    const noOutfit = { ...crowned, outfitColor: 'white' as const };
    expect(decodeFigure(encodeFigure(noOutfit))).toEqual(noOutfit); // outfitColor hidden while no outfit
    for (const f of sampleFigures(300, 7)) expect(decodeFigure(encodeFigure(f))).toEqual(f);
  });

  it('[011:AC-19.2] a v1 code decodes with skin "Sáng", outfit none and outfitColor red', () => {
    const f = decodeFigure('1545464754');
    expect(f).toEqual({
      base: 'female',
      skin: 'light',
      hair: 'bun',
      hairColor: 'pink',
      hat: 'witch',
      top: 'jacket',
      topColor: 'green',
      bottom: 'flare',
      bottomColor: 'white',
      outfit: 'none',
      outfitColor: 'red',
      accessory: 'glasses',
      shoes: 'slippers',
    });
    expect(encodeFigure(f as ChibiFigure)).toBe('1545464754103');
  });

  it('[011:AC-19.2] 1,000 seeded v1 codes decode to the same figure as their v2 re-encoding, skin light, outfit none', () => {
    const r = rng(1010);
    const lists: string[][] = V1_ORDER.map((k) =>
      k.endsWith('Color') ? colorIds : (V1[k] as string[]),
    );
    for (let n = 0; n < 1000; n += 1) {
      const idx = lists.map((l) => Math.floor(r() * l.length));
      const v1 = idx.map((i) => i.toString(36)).join('');
      const f = decodeFigure(v1);
      expect(f, v1).not.toBeNull();
      const fig = f as ChibiFigure;
      expect(fig.skin).toBe('light');
      expect(fig.outfit).toBe('none');
      expect(fig.outfitColor).toBe('red');
      V1_ORDER.forEach((key, i) => {
        expect(fig[key]).toBe((lists[i] as string[])[idx[i] as number]);
      });
      const v2 = encodeFigure(fig);
      expect(v2).toBe(`${v1}103`);
      expect(decodeFigure(v2)).toEqual(fig);
    }
  });

  it('[011:AC-19.1] a code of any length other than 10 or 13 decodes to null', () => {
    for (const len of [0, 1, 9, 11, 12, 14, 20]) {
      expect(decodeFigure('0'.repeat(len)), `length ${len}`).toBeNull();
    }
  });

  it('[011:AC-19.1] a 10-character code with an out-of-range index decodes to null', () => {
    expect(decodeFigure('zzzzzzzzzz')).toBeNull();
    expect(decodeFigure('z000000000')).toBeNull(); // base index 35 (the e.g. unreadable legacy code)
    expect(decodeFigure('2000000000')).toBeNull(); // base index 2
    expect(decodeFigure('00000000a0')).toBeNull(); // accessory index 10 (9 = Cà vạt since V26-33)
    expect(decodeFigure('0000000006')).toBeNull(); // shoes index 6 (5 = Giày đá bóng since V26-33)
    expect(decodeFigure('0008000000')).toBeNull(); // colour index 8 at hairColor? position 3 is hat index 8
    expect(decodeFigure('0080000000')).toBeNull(); // hairColor index 8
    expect(decodeFigure('000000000-')).toBeNull();
  });

  it('[011:AC-17.4] a 13-character code with an out-of-range index or an outfit conflict decodes to null', () => {
    expect(decodeFigure('0000000000600')).toBeNull(); // skin index 6
    expect(decodeFigure('0000000000040')).toBeNull(); // outfit index 4 (3 = Áo dài khăn đóng since V26-33)
    expect(decodeFigure('0000000000008')).toBeNull(); // outfit colour index 8
    expect(decodeFigure('0000100000010')).toBeNull(); // outfit dollDress over a shirt
    expect(decodeFigure('0000001000010')).toBeNull(); // outfit dollDress over pants (bottom index 1 at pos 6)
  });

  it('[011:AC-19.1] isLegacyFigureCode is the shape test: exactly 10 characters of [0-9a-z]', () => {
    expect(isLegacyFigureCode('1545464754')).toBe(true);
    expect(isLegacyFigureCode('z000000000')).toBe(true); // shape only; it decodes to null
    expect(isLegacyFigureCode('1545464754505')).toBe(false);
    expect(isLegacyFigureCode('154546475')).toBe(false);
    expect(isLegacyFigureCode('15454647A4')).toBe(false);
    expect(isLegacyFigureCode('')).toBe(false);
  });

  it('[011:AC-19.1] drawableOf draws the default figure for no code or an unreadable code, a v1 code as v2', () => {
    expect(drawableOf(null)).toEqual(DEFAULT_FIGURE);
    expect(drawableOf(undefined)).toEqual(DEFAULT_FIGURE);
    expect(drawableOf('z000000000')).toEqual(DEFAULT_FIGURE);
    expect(drawableOf(encodeFigure(inAoDai))).toEqual(inAoDai);
    expect(drawableOf('1545464754')).toMatchObject({
      skin: 'light',
      outfit: 'none',
      base: 'female',
    });
  });
});

describe('figure description (NFR-10)', () => {
  it('[011:NFR-10] names the skin and every group like the spec example', () => {
    expect(describeFigure(crowned)).toBe(
      'Nhân vật: Nữ, Màu da: Bánh mật, Tóc búi màu Nâu, Nón: Vương miện, Áo: Áo phông, Quần / Váy: Quần short, Phụ kiện: Đôi cánh, Giày dép: Giày thể thao',
    );
  });

  it('[011:NFR-10] describes the default figure', () => {
    expect(describeFigure(DEFAULT_FIGURE)).toBe(
      'Nhân vật: Mặc định, Màu da: Sáng, Tóc bob màu Đen, Nón: Không, Áo: Áo phông, Quần / Váy: Quần short, Phụ kiện: Không, Giày dép: Giày thể thao',
    );
  });

  it('[011:NFR-10] describes an outfit instead of top and bottom, without a colour', () => {
    expect(describeFigure({ ...inAoDai, hat: 'nonLa', accessory: 'diploma' })).toBe(
      'Nhân vật: Nữ, Màu da: Bánh mật, Tóc búi màu Nâu, Nón: Nón lá, Bộ trang phục: Áo dài Việt Nam, Phụ kiện: Tấm bằng "HSK9", Giày dép: Giày thể thao',
    );
    const text = describeFigure(inAoDai);
    expect(text).not.toContain('Áo phông');
    expect(text).not.toContain('Quần short');
  });

  it('[011:NFR-10] hidden colours do not appear in the description', () => {
    expect(describeFigure(inAoDai)).toBe(
      describeFigure({ ...inAoDai, topColor: 'white', bottomColor: 'black' }),
    );
    expect(describeFigure(crowned)).toBe(describeFigure({ ...crowned, outfitColor: 'white' }));
    expect(describeFigure(crowned)).toBe(
      describeFigure({ ...crowned, topColor: 'white', bottomColor: 'yellow' }),
    );
  });
});

describe('DrawableFigure', () => {
  it('[011:AC-16.3] the default figure has the neutral body and is never a valid save body', () => {
    const d: DrawableFigure = DEFAULT_FIGURE;
    expect(d.base).toBe('neutral');
    expect(figureRejection(d)).toEqual({ group: 'base', reason: 'invalid' });
  });
});

describe('011 V26-33 catalogue: genders, fixed colours, new items', () => {
  const male: ChibiFigure = { ...crowned, base: 'male', hat: 'none' };

  it('[011:AC-16.25] gives the 12 gendered items their gender and every other item "Chung"', () => {
    const female = [
      'hat:bow',
      'hat:crown',
      'bottom:skirt',
      'bottom:flare',
      'outfit:dollDress',
      'outfit:aoDai',
    ];
    const maleItems = [
      'hat:fedora',
      'top:vest',
      'top:jersey',
      'outfit:aoDaiNam',
      'accessory:tie',
      'shoes:cleats',
    ];
    for (const [slot, option] of allWearables()) {
      const id = `${slot}:${option}`;
      const expected = female.includes(id) ? 'female' : maleItems.includes(id) ? 'male' : 'unisex';
      expect(itemGender(slot, option), id).toBe(expected);
    }
  });

  it('[011:AC-16.25] fitsBase: an item fits its own gender and "Chung" fits both', () => {
    expect(fitsBase('male', 'hat', 'fedora')).toBe(true);
    expect(fitsBase('female', 'hat', 'fedora')).toBe(false);
    expect(fitsBase('female', 'hat', 'bow')).toBe(true);
    expect(fitsBase('male', 'hat', 'bow')).toBe(false);
    expect(fitsBase('male', 'hat', 'cap')).toBe(true);
    expect(fitsBase('female', 'hat', 'cap')).toBe(true);
    expect(fitsBase('male', 'top', CHIBI_BASIC.top)).toBe(true);
  });

  it('[011:AC-16.26] fitToBase takes the other gender off, slot back to basic, and names what it removed', () => {
    const female: ChibiFigure = { ...crowned, hat: 'bow', bottom: 'skirt', accessory: 'wings' };
    const { figure, removed } = fitToBase({ ...female, base: 'male' });
    expect(removed).toEqual(['hat:bow', 'bottom:skirt']);
    expect(figure).toEqual({ ...female, base: 'male', hat: 'none', bottom: 'shorts' });
    const dressed = fitToBase({ ...inAoDai, base: 'male' });
    expect(dressed.removed).toEqual(['hat:crown', 'outfit:aoDai']);
    expect(dressed.figure).toMatchObject({ outfit: 'none', top: 'tee', bottom: 'shorts' });
  });

  it('[011:AC-16.26] fitToBase changes nothing on a matching figure or on the default figure', () => {
    expect(fitToBase(crowned)).toEqual({ figure: crowned, removed: [] });
    expect(fitToBase({ ...male, hat: 'fedora' }).removed).toEqual([]);
    expect(fitToBase({ ...DEFAULT_FIGURE, hat: 'bow' })).toEqual({
      figure: { ...DEFAULT_FIGURE, hat: 'bow' },
      removed: [],
    });
  });

  it('[011:AC-17.4] refuses a save wearing an item of the other gender, naming its group', () => {
    expect(figureRejection({ ...male, hat: 'bow' })).toEqual({
      group: 'hat',
      reason: 'genderMismatch',
    });
    expect(figureRejection({ ...crowned, top: 'vest' })).toEqual({
      group: 'top',
      reason: 'genderMismatch',
    });
    expect(figureRejection({ ...male, hat: 'fedora', top: 'jersey', shoes: 'cleats' })).toBeNull();
    // the outfit rule is checked before the gender rule
    expect(figureRejection({ ...male, outfit: 'aoDai', top: 'shirt' })).toEqual({
      group: 'outfit',
      reason: 'outfitConflict',
    });
  });

  it('[011:AC-19.3] never refuses a save for its garment colours', () => {
    for (const color of colorIds) {
      const f = { ...crowned, topColor: color, bottomColor: color, outfitColor: color };
      expect(figureRejection(f), color).toBeNull();
    }
  });

  it('[011:AC-19.3] withoutGarmentColors writes the fixed constants and keeps everything else', () => {
    const f = withoutGarmentColors({
      ...crowned,
      topColor: 'pink',
      bottomColor: 'white',
      outfitColor: 'blue',
    });
    expect(f).toEqual({ ...crowned, topColor: 'green', bottomColor: 'black', outfitColor: 'red' });
    expect(encodeFigure(withoutGarmentColors({ ...crowned, topColor: 'pink' }))).toBe(
      encodeFigure(withoutGarmentColors({ ...crowned, topColor: 'blue' })),
    );
  });

  it('[011:AC-19.4] drawableOf shows an older Nam figure wearing a Nữ item as if it were taken off', () => {
    const old = encodeFigure({ ...male, hat: 'crown', bottom: 'skirt' });
    expect(decodeFigure(old)).toMatchObject({ hat: 'crown', bottom: 'skirt' }); // stored as it was
    expect(drawableOf(old)).toMatchObject({ base: 'male', hat: 'none', bottom: 'shorts' });
  });

  it('[011:AC-16.23] every top, bottom and outfit option has one fixed colour of the palette', () => {
    for (const slot of ['top', 'bottom', 'outfit'] as const) {
      for (const option of ids(slot)) {
        if (slot === 'outfit' && option === 'none') continue;
        expect(colorIds, `${slot}:${option}`).toContain(ITEM_COLORS[`${slot}:${option}`]);
      }
    }
  });

  it('[011:AC-17.1] the 6 new options are appended (codes stay 13 characters, every earlier index unchanged)', () => {
    expect(ids('hat').at(-1)).toBe('fedora');
    expect(ids('top').slice(-2)).toEqual(['vest', 'jersey']);
    expect(ids('outfit').at(-1)).toBe('aoDaiNam');
    expect(ids('accessory').at(-1)).toBe('tie');
    expect(ids('shoes').at(-1)).toBe('cleats');
    const f: ChibiFigure = {
      ...male,
      hat: 'fedora',
      top: 'jersey',
      accessory: 'tie',
      shoes: 'cleats',
    };
    const code = encodeFigure(f);
    expect(code).toHaveLength(13);
    expect(decodeFigure(code)).toEqual(f);
    expect(decodeFigure(encodeFigure({ ...male, outfit: 'aoDaiNam' }))).toMatchObject({
      outfit: 'aoDaiNam',
    });
  });
});
