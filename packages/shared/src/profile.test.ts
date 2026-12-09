import { describe, expect, it } from 'vitest';
import { DEFAULT_FIGURE, STARTER_FIGURES, drawableOf, encodeFigure } from './chibi.js';
import { STORE_ITEMS } from './store.js';
import {
  PHOTO_LIMITS,
  PROFILE_MESSAGES as M,
  checkSourceImage,
  classLine,
  figureRejectionSchema,
  ownedFigureItemsSchema,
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
    // 011 TC-020: an image both too small and too large is reported as too large (it cannot be fixed by enlarging)
    expect(checkSourceImage('avatar', { ...ok, width: 9000, height: 100 })).toBe(M.tooLarge);
    expect(checkSourceImage('cover', { ...ok, width: 100, height: 9000 })).toBe(M.tooLarge);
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

describe('011 REQ-16 / REQ-17 modal texts (spec wording)', () => {
  it('[011:AC-17.2] the reset confirmation says the bought items stay', () => {
    expect(M.confirmReset).toBe(
      'Đặt lại nhân vật về mặc định? Bạn cùng lớp sẽ thấy nhân vật mặc định trên bảng xếp hạng. Trang bị đã mua vẫn còn trong Trang bị của tôi.',
    );
    expect(M.figureReset).toBe('Đã đặt lại nhân vật mặc định.');
  });

  it('[011:AC-17.6] the leave guard text and its two buttons', () => {
    expect(M.leaveFigure).toBe('Bạn có thay đổi nhân vật chưa lưu. Rời đi mà không lưu?');
    expect(M.stay).toBe('Ở lại');
    expect(M.leave).toBe('Rời đi');
  });

  it('[011:AC-16.15] the empty "Trang bị của tôi" line and the Store button', () => {
    expect(M.noItems).toBe(
      'Bạn chưa có trang bị nào. Chơi trò chơi để nhận xu và mua trang bị ở Cửa hàng.',
    );
    expect(M.toStore).toBe('Đến Cửa hàng');
  });

  it('[011:AC-16.18] the Store button label is the one AC-16.18 names', () => {
    expect(M.toStore).toBe('Đến Cửa hàng');
  });

  it('[011:AC-16.12] tile labels "Đang mặc" and "Cao cấp"', () => {
    expect(M.worn).toBe('Đang mặc');
    expect(M.premium).toBe('Cao cấp');
  });

  it('[011:AC-17.10] the owned-items error text', () => {
    expect(M.itemsLoadError).toBe('Không tải được trang bị của bạn. Vui lòng thử lại.');
  });

  it('[011:AC-17.1] the save texts stay as before', () => {
    expect(M.figureSaved).toBe('Đã lưu nhân vật.');
    expect(M.figureSeenBy).toBe('Bạn cùng lớp sẽ thấy nhân vật này trên bảng xếp hạng.');
  });
});

describe('011 ownedFigureItemsSchema (GET /api/me/figure/items)', () => {
  const ok = { itemIds: ['hat:crown', 'top:hoodie', 'outfit:aoDai', 'shoes:sneakers'] };

  it('[011:AC-16.12] accepts a list of <slot>:<option> ids, and the empty list', () => {
    expect(ownedFigureItemsSchema.parse(ok)).toEqual(ok);
    expect(ownedFigureItemsSchema.parse({ itemIds: [] })).toEqual({ itemIds: [] });
  });

  it('[011:AC-16.12] rejects an id that is not <slot>:<option> or has an unknown slot', () => {
    expect(ownedFigureItemsSchema.safeParse({ itemIds: ['crown'] }).success).toBe(false);
    expect(ownedFigureItemsSchema.safeParse({ itemIds: ['cape:red'] }).success).toBe(false);
    expect(ownedFigureItemsSchema.safeParse({ itemIds: ['hat:'] }).success).toBe(false);
    expect(ownedFigureItemsSchema.safeParse({}).success).toBe(false);
  });

  it('[011:AC-16.24] each item appears once and there are at most 34 (the purchasable catalogue, V26-33)', () => {
    expect(ownedFigureItemsSchema.safeParse({ itemIds: ['hat:crown', 'hat:crown'] }).success).toBe(
      false,
    );
    const many = Array.from(
      { length: 35 },
      (_, i) =>
        `hat:opt${String.fromCharCode(97 + (i % 26))}${String.fromCharCode(97 + Math.floor(i / 26))}`,
    );
    expect(ownedFigureItemsSchema.safeParse({ itemIds: many }).success).toBe(false);
    expect(ownedFigureItemsSchema.safeParse({ itemIds: many.slice(0, 34) }).success).toBe(true);
    const all = { itemIds: STORE_ITEMS.map((i) => i.id) };
    expect(ownedFigureItemsSchema.parse(all)).toEqual(all);
  });
});

describe('011 figureRejectionSchema (400 details of PUT /api/me/figure)', () => {
  it('[011:AC-17.4] accepts every reason; notOwned carries the item id', () => {
    expect(figureRejectionSchema.parse({ group: 'hair', reason: 'invalid' })).toEqual({
      group: 'hair',
      reason: 'invalid',
    });
    expect(figureRejectionSchema.parse({ group: 'outfit', reason: 'outfitConflict' })).toEqual({
      group: 'outfit',
      reason: 'outfitConflict',
    });
    expect(
      figureRejectionSchema.parse({ group: 'hat', reason: 'notOwned', itemId: 'hat:crown' }),
    ).toEqual({ group: 'hat', reason: 'notOwned', itemId: 'hat:crown' });
  });

  it('[011:AC-17.4] accepts every group of a save, including skin', () => {
    for (const group of [
      'base',
      'skin',
      'hair',
      'hat',
      'top',
      'bottom',
      'outfit',
      'accessory',
      'shoes',
    ]) {
      expect(figureRejectionSchema.safeParse({ group, reason: 'invalid' }).success).toBe(true);
    }
  });

  it('[011:AC-17.4] rejects an unknown group or reason, or a missing field', () => {
    expect(figureRejectionSchema.safeParse({ group: 'cape', reason: 'invalid' }).success).toBe(
      false,
    );
    expect(figureRejectionSchema.safeParse({ group: 'hat', reason: 'broken' }).success).toBe(false);
    expect(figureRejectionSchema.safeParse({ reason: 'invalid' }).success).toBe(false);
    expect(figureRejectionSchema.safeParse({ group: 'hat' }).success).toBe(false);
  });
});

describe('V26-33 wardrobe texts (011 AC-16.26, AC-16.28, AC-17.4)', () => {
  it('[011:AC-16.26] words the removal line exactly as the spec', () => {
    expect(M.itemsRemoved('Nữ', ['Nơ cài tóc', 'Váy ngắn'])).toBe(
      'Đã bỏ trang bị chỉ dành cho Nữ: Nơ cài tóc, Váy ngắn.',
    );
  });

  it('[011:AC-16.28] words the empty line for the base exactly as the spec', () => {
    expect(M.noItemsForBase('Nam')).toBe(
      'Bạn chưa có trang bị nào cho nhân vật Nam. Mua thêm ở Cửa hàng.',
    );
  });

  it('[011:AC-17.4] accepts the genderMismatch refusal details', () => {
    expect(figureRejectionSchema.parse({ group: 'hat', reason: 'genderMismatch' })).toEqual({
      group: 'hat',
      reason: 'genderMismatch',
    });
  });
});
