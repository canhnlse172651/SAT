---
feature: 011
mode: lean
created: 2026-11-01
---

# Tasks — 011 Hồ sơ học viên

One task per REQ group, in dependency order. Every AC of spec.md appears in at least one task. The T15 parts of AC-12.2 /
AC-12.3 wait for 009 to build T15 (plan.md); T006 covers them on T11.

## Phase 1: Foundation

- [x] T001 [foundation] Shared contracts: chibi catalogue (8-colour palette, slots and options in display order, default figure, starter sets for Nam / Nữ), `figureSchema` (every slot required, colour only for Tóc / Áo / Quần · Váy), compact `encodeFigure` / `decodeFigure`, `describeFigure` alt text; profile DTO schemas, messages, `initialsOf`, `avatarColorIndex`, photo limits — Vitest first (AC-16.5, AC-17.4, AC-7.2, NFR-10) — files: `packages/shared/src/chibi.ts`, `packages/shared/src/chibi.test.ts`, `packages/shared/src/profile.ts`, `packages/shared/src/profile.test.ts`, `packages/shared/src/index.ts`

## Phase 2: S10 wall (US-1, US-2, US-9)

- [x] T002 REQ-1 REQ-2 REQ-3 REQ-4 REQ-15 S10 "Hồ sơ của tôi" as a full-width wall: header (cover, round avatar, name, class line), "Thông tin cá nhân" read-only, "Lớp đang học" with progress / Điểm xếp hạng / hạng and links, "Bảo mật" with the 001 password form and "Đăng xuất", password hint, load errors, two columns from 1024 px and one column below (AC-1.1, AC-1.2, AC-1.3, AC-1.4, AC-1.5, AC-1.6, AC-2.1, AC-2.2, AC-2.3, AC-2.4, AC-2.5, AC-3.1, AC-3.2, AC-3.3, AC-3.4, AC-4.1, AC-4.2, AC-4.3, AC-4.4, AC-4.5, AC-15.1, AC-15.2, AC-15.3, AC-15.4, NFR-1, NFR-6) — files: `apps/api/src/modules/profile/*`, `apps/api/src/modules/scoring/scoring.service.ts`, `apps/api/src/app.module.ts`, `apps/web/src/features/profile/*`, `apps/web/src/app/screen-pages.ts`

## Phase 3: Chibi figure (US-10)

- [x] T003 REQ-16 REQ-17 REQ-18 "Nhân vật của tôi": 3D preview (drag / "Xoay trái" / "Xoay phải"), groups and palettes from the catalogue, default figure and starter sets, dirty state, "Lưu" / "Hủy thay đổi" / "Đặt lại mặc định" with confirmation, leave-page guard, validation and save errors, no-WebGL fallback, who sees the figure (AC-16.1, AC-16.2, AC-16.3, AC-16.4, AC-16.5, AC-16.6, AC-16.7, AC-16.8, AC-17.1, AC-17.2, AC-17.3, AC-17.4, AC-17.5, AC-17.6, AC-17.7, AC-17.8, AC-17.9, AC-18.1, AC-18.2, AC-18.4, NFR-9, NFR-10, NFR-11) — files: `apps/api/src/modules/profile/*`, `apps/web/src/features/chibi/*`, `apps/web/src/features/profile/*`

## Phase 4: Profile photos (US-3, US-4)

- [x] T004 REQ-5 REQ-6 REQ-7 REQ-14 Avatar and cover: picker sheet (device / camera / remove), file checks by content, cropper (1:1 round preview, 3:1 header preview, drag, zoom 1–3×, keyboard, "Đặt lại"), upload with % and "Hủy tải lên", errors, remove with confirmation, default avatar initials and default cover, access-checked photo route, no originals / EXIF kept, 20 saves per 24 h (AC-5.1, AC-5.2, AC-5.3, AC-5.4, AC-5.5, AC-5.6, AC-6.1, AC-6.2, AC-6.3, AC-6.4, AC-6.5, AC-6.6, AC-7.1, AC-7.2, AC-7.3, AC-7.4, AC-14.1, AC-14.2, AC-14.3, AC-14.4, AC-14.5, AC-14.6, NFR-2, NFR-3, NFR-4, NFR-5, NFR-7) — files: `apps/api/src/modules/profile/*`, `apps/api/src/modules/files/files.service.ts`, `apps/web/src/features/profile/*`

## Phase 5: Classmates' profiles (US-5, US-6, US-8)

- [ ] T005 REQ-8 REQ-9 REQ-10 REQ-11 S12 "Hồ sơ học viên": header and "Lớp học chung (n)" with the classmate's progress / score / rank, "Quay lại" to the opener, entries from S09 and S02 "Thành viên" (self → S10), common-class rule and one A05 for every refusal, sign-in return, membership / lock / delete / ended-class / hidden-content effects, purge on delete (AC-8.1, AC-8.2, AC-8.3, AC-8.4, AC-8.5, AC-8.6, AC-9.1, AC-9.2, AC-9.3, AC-9.4, AC-9.5, AC-10.1, AC-10.2, AC-10.3, AC-10.4, AC-10.5, AC-10.6, AC-11.1, AC-11.2, AC-11.3, AC-11.4, AC-11.5, AC-11.6, AC-18.3) — files: `apps/api/src/modules/profile/*`, `apps/api/src/modules/classes/learn-classes.service.ts`, `apps/web/src/features/profile/*`, `apps/web/src/features/classes/MembersSheet.tsx`

## Phase 6: Photos for the GV (US-7)

- [ ] T006 REQ-12 REQ-13 Avatars on S09, S02, S10, S12, T11, T04 (tabs Học viên, Xếp hạng); GV photo viewer on T11 ("Ảnh đại diện · {Họ tên}", updated-at line, "Gỡ ảnh", "Đóng"), removal with confirmation and the changed-photo conflict, the HV's removal notice with "Đã hiểu" and the dot on "Tài khoản", foreign workspace → A05, logs (AC-12.1, AC-12.2, AC-12.3, AC-13.1, AC-13.2, AC-13.3, AC-13.4, NFR-8) — files: `apps/api/src/modules/profile/*`, `apps/api/src/modules/scoring/scoring.service.ts`, `apps/api/src/modules/classes/members.service.ts`, `apps/web/src/features/students/*`, `apps/web/src/features/classes/*`, `apps/web/src/features/scoring/*`, `apps/web/src/layouts/StudentShell.tsx`
