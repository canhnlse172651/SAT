import { z } from 'zod';
import { figureSchema } from './chibi.js';
import { progressSchema } from './classes.js';
import { classStatusSchema } from './curriculum.js';
import { hskLevelSchema } from './hsk.js';
import { STORE_ITEMS } from './store.js';

/** 011 Hồ sơ học viên: shared limits, messages and API contracts (S10, S12, photos, figure). */

export const PHOTO_KINDS = ['avatar', 'cover'] as const;
export type PhotoKind = (typeof PHOTO_KINDS)[number];
export const photoKindSchema = z.enum(PHOTO_KINDS);

export const PHOTO_LIMITS = {
  /** REQ-6: the file the HV picks. */
  maxSourceBytes: 10 * 1024 * 1024,
  maxSourcePx: 8000,
  minPx: { avatar: { w: 200, h: 200 }, cover: { w: 900, h: 300 } },
  /** What the browser uploads after cropping (only this is stored, AC-14.5; NFR-3). */
  output: { avatar: { w: 256, h: 256 }, cover: { w: 1500, h: 500 } },
  maxUploadBytes: 1024 * 1024,
  /** AC-6.6 */
  savesPerDay: 20,
  /** AC-5.2 */
  zoomMax: 3,
} as const;

export const PROFILE_MESSAGES = {
  loadError: 'Không tải được hồ sơ. Vui lòng thử lại.',
  contactTeacher: 'Liên hệ giáo viên nếu cần thay đổi thông tin.',
  noPhone: 'Chưa có',
  noClass: 'Bạn chưa thuộc lớp nào. Khi giáo viên thêm bạn vào lớp, lớp sẽ hiển thị tại đây.',
  noActiveClass: 'Chưa có lớp đang học',
  noExercise: 'Chưa có bài tập',
  standingsError: 'Chưa tải được xếp hạng',
  passwordHint: 'Bạn đang dùng mật khẩu được gửi qua email. Hãy đổi sang mật khẩu của riêng bạn.',
  passwordChanged: 'Đã đổi mật khẩu thành công.',
  otherSessions: 'Các phiên khác sẽ bị đăng xuất',
  pickerLine: 'Chọn ảnh từ thiết bị (JPG, PNG, WebP · tối đa 10 MB) hoặc chụp ảnh mới.',
  badType: 'Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.',
  tooBig: 'Ảnh vượt quá 10 MB. Vui lòng chọn ảnh nhỏ hơn.',
  avatarTooSmall: 'Ảnh đại diện cần tối thiểu 200 × 200 px.',
  coverTooSmall: 'Ảnh bìa cần tối thiểu 900 × 300 px.',
  tooLarge: 'Ảnh quá lớn (tối đa 8.000 px mỗi chiều).',
  unreadable: 'Không đọc được ảnh này. Vui lòng chọn ảnh khác.',
  rateLimited: 'Bạn đã đổi ảnh quá nhiều lần. Vui lòng thử lại sau.',
  uploadFailed: 'Không tải được ảnh lên. Vui lòng thử lại.',
  avatarSaved: 'Đã cập nhật ảnh đại diện.',
  coverSaved: 'Đã cập nhật ảnh bìa.',
  avatarRemoved: 'Đã gỡ ảnh đại diện.',
  coverRemoved: 'Đã gỡ ảnh bìa.',
  confirmRemoveAvatar: 'Gỡ ảnh đại diện? Ảnh mặc định sẽ được hiển thị thay thế.',
  confirmRemoveCover: 'Gỡ ảnh bìa? Ảnh mặc định sẽ được hiển thị thay thế.',
  /** GV (REQ-12, REQ-13) */
  gvRemoved: 'Đã gỡ ảnh.',
  photoChanged: 'Ảnh đã được học viên thay đổi. Vui lòng xem lại ảnh mới.',
  /** Figure (REQ-16, REQ-17) */
  figureSeenBy: 'Bạn cùng lớp sẽ thấy nhân vật này trên bảng xếp hạng.',
  pickBase: 'Chọn Nam hoặc Nữ để bắt đầu tùy chỉnh.',
  unsaved: 'Có thay đổi chưa lưu',
  figureSaved: 'Đã lưu nhân vật.',
  figureReset: 'Đã đặt lại nhân vật mặc định.',
  confirmReset:
    'Đặt lại nhân vật về mặc định? Bạn cùng lớp sẽ thấy nhân vật mặc định trên bảng xếp hạng. Trang bị đã mua vẫn còn trong Trang bị của tôi.',
  figureInvalid: 'Không lưu được nhân vật: lựa chọn không hợp lệ. Vui lòng tải lại trang.',
  figureSaveFailed: 'Không lưu được nhân vật. Vui lòng thử lại.',
  figureLoadError: 'Không tải được nhân vật. Vui lòng thử lại.',
  leaveFigure: 'Bạn có thay đổi nhân vật chưa lưu. Rời đi mà không lưu?',
  stay: 'Ở lại',
  leave: 'Rời đi',
  noItems: 'Bạn chưa có trang bị nào. Chơi trò chơi để nhận xu và mua trang bị ở Cửa hàng.',
  toStore: 'Đến Cửa hàng',
  /** AC-16.26 (V26-33): items of the other gender taken off by a Nam ↔ Nữ switch. */
  itemsRemoved: (base: string, names: readonly string[]): string =>
    `Đã bỏ trang bị chỉ dành cho ${base}: ${names.join(', ')}.`,
  /** AC-16.28 (V26-33): owned items exist, none for this base. */
  noItemsForBase: (base: string): string =>
    `Bạn chưa có trang bị nào cho nhân vật ${base}. Mua thêm ở Cửa hàng.`,
  worn: 'Đang mặc',
  premium: 'Cao cấp',
  itemsLoadError: 'Không tải được trang bị của bạn. Vui lòng thử lại.',
  no3d: 'Thiết bị của bạn không hiển thị được hình 3D. Bạn vẫn có thể chọn và lưu nhân vật.',
} as const;

const JPEG_MAGIC = [0xff, 0xd8, 0xff];
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const startsWith = (b: Uint8Array, magic: readonly number[], at = 0) =>
  magic.every((v, i) => b[at + i] === v);

/** AC-6.1: the image type from the content, not the file name. */
export function sniffImageType(head: Uint8Array): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (startsWith(head, JPEG_MAGIC)) return 'image/jpeg';
  if (startsWith(head, PNG_MAGIC)) return 'image/png';
  // RIFF....WEBP
  if (startsWith(head, [0x52, 0x49, 0x46, 0x46]) && startsWith(head, [0x57, 0x45, 0x42, 0x50], 8))
    return 'image/webp';
  return null;
}

/**
 * REQ-6 on the file the HV picked: the first broken rule's message, or null. `width` / `height` are null when the browser
 * could not decode the image (AC-6.4). Order: type, size, readable, too small, too large.
 */
export function checkSourceImage(
  kind: PhotoKind,
  file: { head: Uint8Array; size: number; width: number | null; height: number | null },
): string | null {
  const M = PROFILE_MESSAGES;
  if (!sniffImageType(file.head)) return M.badType;
  if (file.size > PHOTO_LIMITS.maxSourceBytes) return M.tooBig;
  if (file.width === null || file.height === null || !file.width || !file.height)
    return M.unreadable;
  // too large first: an image breaking both rules (9000 × 100) cannot be fixed by enlarging it (011 TC-020)
  if (Math.max(file.width, file.height) > PHOTO_LIMITS.maxSourcePx) return M.tooLarge;
  const min = PHOTO_LIMITS.minPx[kind];
  if (file.width < min.w || file.height < min.h)
    return kind === 'avatar' ? M.avatarTooSmall : M.coverTooSmall;
  return null;
}

/** AC-15.3: the class line under the name. */
export function classLine(activeClassNames: readonly string[]): string {
  if (!activeClassNames.length) return PROFILE_MESSAGES.noActiveClass;
  const shown = activeClassNames.slice(0, 3).join(' · ');
  const rest = activeClassNames.length - 3;
  return rest > 0 ? `${shown} +${rest} lớp` : shown;
}

/** AC-13.2 */
export function removalNoticeText(removed: { avatar: boolean; cover: boolean }): string {
  const what =
    removed.avatar && removed.cover
      ? 'ảnh đại diện và ảnh bìa'
      : removed.avatar
        ? 'ảnh đại diện'
        : 'ảnh bìa';
  return `Giáo viên đã gỡ ${what} của bạn vì không phù hợp. Bạn có thể chọn ảnh khác.`;
}

/** The access-checked address of a profile photo; `v` changes with every new photo (AC-5.3, AC-14.4). */
export const photoUrl = (fileId: string, updatedAt: string): string =>
  `/api/profile-photos/${fileId}?v=${Date.parse(updatedAt)}`;

/* ---------- API contracts ---------- */

export const profilePhotoSchema = z.object({ url: z.string(), updatedAt: z.string() }).nullable();
export type ProfilePhoto = z.infer<typeof profilePhotoSchema>;

/** Điểm xếp hạng and "Hạng r/N" of one HV in one class (008); rank null = "Chưa có hạng". */
export const standingSchema = z.object({
  score: z.number(),
  rank: z.number().nullable(),
  total: z.number(),
});
export type Standing = z.infer<typeof standingSchema>;

export const profileClassSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: classStatusSchema,
  startDate: z.string(),
  curriculum: z.object({ name: z.string(), hsk: hskLevelSchema }),
  /** null while Sắp bắt đầu (AC-2.3); total 0 = "—" + "Chưa có bài tập" (AC-2.4). */
  progress: progressSchema.nullable(),
  /** null while Sắp bắt đầu, or when the ranking could not be loaded (`standingsError`, AC-3.4). */
  standing: standingSchema.nullable(),
});
export type ProfileClass = z.infer<typeof profileClassSchema>;

/** GET /api/me/profile (S10). */
export const myProfileSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
  passwordFromEmail: z.boolean(),
  avatar: profilePhotoSchema,
  cover: profilePhotoSchema,
  /** AC-13.2: what the GV removed and the HV has not acknowledged yet. */
  removedNotice: z.object({ avatar: z.boolean(), cover: z.boolean() }).nullable(),
  classes: z.array(profileClassSchema),
  standingsError: z.boolean(),
});
export type MyProfile = z.infer<typeof myProfileSchema>;

/** GET /api/students/:id/profile (S12, an HV viewer): common classes only (AC-8.2, AC-8.3). */
export const studentProfileSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  avatar: profilePhotoSchema,
  cover: profilePhotoSchema,
  classes: z.array(profileClassSchema),
});
export type StudentProfile = z.infer<typeof studentProfileSchema>;

/** GET / PUT /api/me/figure: the saved figure, or null = the default figure (REQ-16, REQ-17). */
export const myFigureSchema = z.object({
  figure: figureSchema.nullable(),
  savedAt: z.string().nullable(),
});
export type MyFigure = z.infer<typeof myFigureSchema>;

/** GET /api/students/:id/photos/:kind (GV viewer, AC-12.3). */
export const gvPhotoSchema = z.object({
  kind: photoKindSchema,
  displayName: z.string(),
  photo: z.object({ fileId: z.string(), url: z.string(), updatedAt: z.string() }).nullable(),
});
export type GvPhoto = z.infer<typeof gvPhotoSchema>;

/** GET /api/me/figure/items: the purchasable figure items the caller owns (REQ-16, REQ-18). */
export const ownedFigureItemsSchema = z.object({
  itemIds: z
    .array(z.string().regex(/^(hat|top|bottom|outfit|accessory|shoes):[A-Za-z]+$/))
    // at most the whole purchasable catalogue (34 since V26-33)
    .max(STORE_ITEMS.length)
    .refine((ids) => new Set(ids).size === ids.length, 'duplicate item id'),
});
export type OwnedFigureItems = z.infer<typeof ownedFigureItemsSchema>;

/** `details` of a 400 from PUT /api/me/figure (AC-16.12, AC-18.5). */
export const figureRejectionSchema = z.object({
  group: z.enum(['base', 'skin', 'hair', 'hat', 'top', 'bottom', 'outfit', 'accessory', 'shoes']),
  reason: z.enum(['invalid', 'outfitConflict', 'notOwned', 'genderMismatch']),
  itemId: z.string().optional(),
});
export type FigureRejectionDetails = z.infer<typeof figureRejectionSchema>;
