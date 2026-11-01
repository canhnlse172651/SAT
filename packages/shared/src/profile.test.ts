import { describe, expect, it } from 'vitest';
import { DEFAULT_FIGURE, STARTER_FIGURES, drawableOf, encodeFigure } from './chibi.js';
import {
  PHOTO_LIMITS,
  PROFILE_MESSAGES as M,
  checkSourceImage,
  classLine,
  photoUrl,
  removalNoticeText,
  sniffImageType,
} from './profile.js';

const bytes = (...b: number[]) => new Uint8Array([...b, ...new Array(16).fill(0)]);
const JPEG = bytes(0xff, 0xd8, 0xff, 0xe0);
const PNG = bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
const WEBP = bytes(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50);
const PDF = bytes(0x25, 0x50, 0x44, 0x46);
const GIF = bytes(0x47, 0x49, 0x46, 0x38);

describe('011 AC-6.1 content sniffing', () => {
  it('recognises JPG, PNG and WebP by their first bytes', () => {
    expect(sniffImageType(JPEG)).toBe('image/jpeg');
    expect(sniffImageType(PNG)).toBe('image/png');
    expect(sniffImageType(WEBP)).toBe('image/webp');
  });

  it('rejects anything else, whatever the file is called', () => {
    expect(sniffImageType(PDF)).toBeNull();
    expect(sniffImageType(GIF)).toBeNull();
    expect(sniffImageType(new Uint8Array())).toBeNull();
  });
});

describe('011 REQ-6 file rules', () => {
  const ok = { head: JPEG, size: 4_000_000, width: 2000, height: 2000 };

  it('accepts a valid avatar and a valid cover', () => {
    expect(checkSourceImage('avatar', ok)).toBeNull();
    expect(checkSourceImage('cover', { ...ok, width: 2400, height: 1200 })).toBeNull();
  });

  it('checks type first (AC-6.1)', () => {
    expect(checkSourceImage('avatar', { ...ok, head: PDF })).toBe(M.badType);
  });

  it('accepts exactly 10 MB and rejects one byte more (AC-6.2)', () => {
    expect(checkSourceImage('avatar', { ...ok, size: PHOTO_LIMITS.maxSourceBytes })).toBeNull();
    expect(checkSourceImage('avatar', { ...ok, size: PHOTO_LIMITS.maxSourceBytes + 1 })).toBe(
      M.tooBig,
    );
  });

  it('reports an unreadable image (AC-6.4)', () => {
    expect(checkSourceImage('avatar', { ...ok, width: null, height: null })).toBe(M.unreadable);
  });

  it('applies the minimum and maximum sizes (AC-6.3)', () => {
    expect(checkSourceImage('avatar', { ...ok, width: 150, height: 150 })).toBe(M.avatarTooSmall);
    expect(checkSourceImage('avatar', { ...ok, width: 200, height: 200 })).toBeNull();
    expect(checkSourceImage('cover', { ...ok, width: 800, height: 250 })).toBe(M.coverTooSmall);
    expect(checkSourceImage('cover', { ...ok, width: 900, height: 300 })).toBeNull();
    expect(checkSourceImage('avatar', { ...ok, width: 9000, height: 400 })).toBe(M.tooLarge);
  });

  it('uses the spec wording', () => {
    expect(M.badType).toBe('Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.');
    expect(M.tooBig).toBe('Ảnh vượt quá 10 MB. Vui lòng chọn ảnh nhỏ hơn.');
    expect(M.tooLarge).toBe('Ảnh quá lớn (tối đa 8.000 px mỗi chiều).');
    expect(M.rateLimited).toBe('Bạn đã đổi ảnh quá nhiều lần. Vui lòng thử lại sau.');
  });
});

describe('011 AC-15.3 class line', () => {
  it('joins up to 3 names and counts the rest', () => {
    expect(classLine(['HSK1-K12', 'HSK2-K01'])).toBe('HSK1-K12 · HSK2-K01');
    expect(classLine(['L1', 'L2', 'L3', 'L4', 'L5'])).toBe('L1 · L2 · L3 +2 lớp');
    expect(classLine([])).toBe('Chưa có lớp đang học');
  });
});

describe('011 AC-13.2 removal notice', () => {
  it('names what the GV removed', () => {
    expect(removalNoticeText({ avatar: true, cover: false })).toBe(
      'Giáo viên đã gỡ ảnh đại diện của bạn vì không phù hợp. Bạn có thể chọn ảnh khác.',
    );
    expect(removalNoticeText({ avatar: true, cover: true })).toBe(
      'Giáo viên đã gỡ ảnh đại diện và ảnh bìa của bạn vì không phù hợp. Bạn có thể chọn ảnh khác.',
    );
    expect(removalNoticeText({ avatar: false, cover: true })).toContain('ảnh bìa của bạn');
  });
});

describe('photo address', () => {
  it('carries a version so a replaced photo is fetched anew', () => {
    expect(photoUrl('6ae613fcd893bfe5e7522ba5', '2026-11-01T03:15:00.000Z')).toBe(
      `/api/profile-photos/6ae613fcd893bfe5e7522ba5?v=${Date.parse('2026-11-01T03:15:00.000Z')}`,
    );
  });
});

describe('008 AC-7.8 figure to draw', () => {
  it('draws the saved figure, else the default', () => {
    expect(drawableOf(encodeFigure(STARTER_FIGURES.female))).toEqual(STARTER_FIGURES.female);
    expect(drawableOf(null)).toEqual(DEFAULT_FIGURE);
    expect(drawableOf('broken')).toEqual(DEFAULT_FIGURE);
  });
});
