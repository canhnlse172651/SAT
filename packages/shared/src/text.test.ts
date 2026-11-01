import { describe, expect, it } from 'vitest';
import { foldSearch, normalizeSpaces, shortName } from './text.js';

describe('text', () => {
  it('collapses whitespace', () => {
    expect(normalizeSpaces('  Bài   1 \t– 你好 ')).toBe('Bài 1 – 你好');
  });
  it('folds Vietnamese diacritics, tone marks and case', () => {
    expect(foldSearch('  Giáo   trình HSK1 ')).toBe('giao trinh hsk1');
    expect(foldSearch('Đường nǐ hǎo')).toBe('duong ni hao');
    expect(foldSearch('Lǜ 汉语')).toBe('lu 汉语');
  });
  it('makes names that differ only by case and spaces equal', () => {
    expect(foldSearch('  tc-003   HÁN NGỮ một ')).toBe(foldSearch('TC-003 Hán ngữ Một'));
  });
});

describe('shortName (008 V26-26: the name in a stage bubble)', () => {
  it('is the given name without diacritics, then the initials of the other words from the nearest back', () => {
    expect(shortName('Nguyễn Linh Cảnh')).toBe('CanhLN');
    expect(shortName('Nguyễn Văn An')).toBe('AnVN');
    expect(shortName('Trần Thị Bình')).toBe('BinhTT');
  });
  it('takes every other word of a longer name', () => {
    expect(shortName('Nguyễn Thị Minh Khai')).toBe('KhaiMTN');
  });
  it('folds đ / Đ and upper-cases the first letter of the given name and the initials (AC-7.28)', () => {
    expect(shortName('đỗ đức đạt')).toBe('DatDD');
    expect(shortName('Đặng Ngọc Lan')).toBe('LanND');
  });
  it('keeps a one-word name and ignores extra spaces', () => {
    expect(shortName('An')).toBe('An');
    expect(shortName('  Lê   Minh  Châu ')).toBe('ChauML');
    expect(shortName('   ')).toBe('');
  });
});
