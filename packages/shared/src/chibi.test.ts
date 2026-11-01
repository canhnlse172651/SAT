import { describe, expect, it } from 'vitest';
import {
  CHIBI_COLORS,
  CHIBI_SLOTS,
  DEFAULT_FIGURE,
  STARTER_FIGURES,
  type ChibiFigure,
  decodeFigure,
  describeFigure,
  encodeFigure,
  figureEquals,
  figureSchema,
  figureRejection,
} from './chibi.js';

const crowned: ChibiFigure = {
  base: 'female',
  hair: 'bun',
  hairColor: 'brown',
  hat: 'crown',
  top: 'tee',
  topColor: 'pink',
  bottom: 'skirt',
  bottomColor: 'red',
  accessory: 'wings',
  shoes: 'sneakers',
};

describe('011 §7 catalogue (AC-16.1, AC-16.5)', () => {
  it('has the 7 groups in display order with the spec labels', () => {
    expect(Object.values(CHIBI_SLOTS).map((s) => s.label)).toEqual([
      'Nhân vật gốc',
      'Tóc',
      'Nón',
      'Áo',
      'Quần / Váy',
      'Phụ kiện',
      'Giày dép',
    ]);
  });

  it('lists exactly the options of the catalogue, in order', () => {
    const labels = (k: keyof typeof CHIBI_SLOTS) => CHIBI_SLOTS[k].options.map((o) => o.label);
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
    ]);
    expect(labels('top')).toEqual(['Áo phông', 'Áo sơ mi', 'Áo hoodie', 'Áo len', 'Áo khoác']);
    expect(labels('bottom')).toEqual(['Quần short', 'Quần dài', 'Quần yếm', 'Váy ngắn', 'Váy xòe']);
    expect(labels('accessory')).toEqual([
      'Không',
      'Đôi cánh',
      'Gậy phép thuật',
      'Áo choàng',
      'Ba lô',
      'Kính tròn',
    ]);
    expect(labels('shoes')).toEqual(['Giày thể thao', 'Giày da', 'Bốt', 'Dép xăng-đan', 'Dép lê']);
  });

  it('has 8 colours, only for hair, top and bottom, each named with its group', () => {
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
    const colored = Object.entries(CHIBI_SLOTS)
      .filter(([, s]) => 'colorLabel' in s)
      .map(([k]) => k);
    expect(colored).toEqual(['hair', 'top', 'bottom']);
    expect(`${CHIBI_SLOTS.hair.colorLabel}: ${CHIBI_COLORS[1].label}`).toBe('Màu tóc: Nâu');
  });

  it('defines the default figure and the starter sets of the spec', () => {
    expect(DEFAULT_FIGURE).toEqual({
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
    });
    expect(STARTER_FIGURES.male).toMatchObject({ base: 'male', hair: 'spiky', topColor: 'blue' });
    expect(STARTER_FIGURES.female).toEqual({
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
    });
  });
});

describe('011 AC-17.4 validation', () => {
  it('accepts every option of every group', () => {
    expect(figureSchema.safeParse(crowned).success).toBe(true);
    expect(figureSchema.safeParse(STARTER_FIGURES.male).success).toBe(true);
  });

  it.each([
    ['an unknown hat', { ...crowned, hat: 'cowboy' }, 'hat'],
    ['an unknown colour', { ...crowned, hairColor: 'purple' }, 'hair'],
    ['a colour for a group without palette', { ...crowned, hatColor: 'red' }, 'hat'],
    ['a missing group', { ...crowned, shoes: undefined }, 'shoes'],
    ['an unknown base', { ...crowned, base: 'other' }, 'base'],
    ['the default (neutral) body', { ...crowned, base: 'neutral' }, 'base'],
  ])('rejects %s and names the group', (_, input, group) => {
    expect(figureSchema.safeParse(input).success).toBe(false);
    expect(figureRejection(input)).toBe(group);
  });

  it('names no group for a valid figure', () => {
    expect(figureRejection(crowned)).toBeNull();
  });
});

describe('compact figure code (008 NFR-9)', () => {
  it('round-trips every figure in a short code', () => {
    const code = encodeFigure(crowned);
    expect(code.length).toBeLessThanOrEqual(12);
    expect(decodeFigure(code)).toEqual(crowned);
    expect(decodeFigure(encodeFigure(STARTER_FIGURES.male))).toEqual(STARTER_FIGURES.male);
  });

  it('returns null for an unreadable code', () => {
    expect(decodeFigure('')).toBeNull();
    expect(decodeFigure('zzzzzzzzzz')).toBeNull();
    expect(decodeFigure('1')).toBeNull();
  });
});

describe('figure description (NFR-10)', () => {
  it('names the base and every group like the spec example', () => {
    expect(describeFigure(crowned)).toBe(
      'Nhân vật: Nữ, Tóc búi màu Nâu, Nón: Vương miện, Áo phông màu Hồng, Váy ngắn màu Đỏ, Phụ kiện: Đôi cánh, Giày dép: Giày thể thao',
    );
  });

  it('describes the default figure', () => {
    expect(describeFigure(DEFAULT_FIGURE)).toBe(
      'Nhân vật: Mặc định, Tóc bob màu Đen, Nón: Không, Áo phông màu Xanh lá, Quần short màu Đen, Phụ kiện: Không, Giày dép: Giày thể thao',
    );
  });
});

describe('figureEquals (AC-16.7)', () => {
  it('compares every group', () => {
    expect(figureEquals(crowned, { ...crowned })).toBe(true);
    expect(figureEquals(crowned, { ...crowned, hat: 'none' })).toBe(false);
    expect(figureEquals(DEFAULT_FIGURE, { ...DEFAULT_FIGURE })).toBe(true);
  });
});
