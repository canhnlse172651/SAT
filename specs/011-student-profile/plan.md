---
feature: 011
mode: lean
created: 2026-11-01
---

# Plan — 011 Hồ sơ học viên (lean)

**Shape.** One Nest module `apps/api/src/modules/profile` (S10, S12, photos, figure) plus a tiny `ProfileFiguresModule`
(the `profiles` model + `FiguresReader`) that 008 also imports, so 008 can draw saved figures without a module cycle.
Web: `apps/web/src/features/profile` (S10 wall, photo picker / cropper, S12) and `apps/web/src/features/chibi`
(the procedural three.js figure shared by S10's preview and S09's stage — moved out of `features/scoring`).
Shared contracts in `@sat/shared` (foundation, test-first): `chibi.ts` (catalogue, palette, default / starter figures,
`figureSchema`, compact `encodeFigure` / `decodeFigure`, `describeFigure` for the alt text), `profile.ts` (DTO schemas,
messages, `initialsOf`, `avatarColorIndex`, photo limits).

**Data.** Collection `profiles` (workspace-scoped, one per HV, created lazily): `userId`, `avatar` / `cover`
`{ fileId, updatedAt } | null`, `removedNotice: { avatar, cover, at } | null` (AC-13.2), `figure: FigureCode | null` +
`figureSavedAt` (REQ-16/17), `photoSaves: Date[]` (last 24 h, AC-6.6), `version`. Photos are `FileStorage` files; a
replaced / removed photo is deleted at once (AC-14.4 ≤ 60 s, ≤ 24 h). `FilesService.open` refuses profile photos
(like 004 lesson media), so they are only served by the access-checked route below (AC-14.2, AC-14.3).

**Images (REQ-5, REQ-6, REQ-14) — no new dependency.** The browser checks the chosen file (content sniffing for
JPG / PNG / WebP, ≤ 10 MB, decode → corrupt, min / max px, first frame only), shows the cropper (drag, pinch / wheel,
arrows, + / −, 1–3×, "Đặt lại"), and uploads only the cropped result re-encoded by canvas (JPEG, avatar 256 × 256,
cover 1500 × 500): EXIF / GPS / device data and the original never leave the device (AC-14.5, AC-14.6); orientation is
applied by `createImageBitmap(…, { imageOrientation: 'from-image' })`. Upload by XHR for the % progress and "Hủy tải
lên" (AC-5.5). The API re-checks by content (JPEG / PNG / WebP magic, header dimensions = the expected output size,
≤ 1 MB) and strips any APP1 / APP13 segment of a JPEG before storing (defence in depth for NFR-4).

**Endpoints** (`@Roles('HV')` unless noted; path ids malformed → 404; errors via `AppError`):
| Need | Route |
|------|-------|
| S10 data (info, password hint, classes + progress + rank, photos, notice, figure) | `GET /api/me/profile` |
| Save / remove avatar or cover (raw body ≤ 1 MB, rate 20 / 24 h) | `POST /api/me/profile/photos/:kind`, `DELETE …/:kind` |
| Notice "Đã hiểu" | `POST /api/me/profile/notice/ack` |
| Save / reset figure (validated against the catalogue, last write wins) | `PUT /api/me/figure`, `DELETE /api/me/figure` |
| S12 (common classes only; one 404 for every refusal) | `GET /api/students/:id/profile` (HV) |
| Serve a photo (owner, classmate with a common class, GV of the workspace; `?v=` cache key) | `GET /api/profile-photos/:fileId` (HV, GV) |
| GV viewer + remove (expected file id → 409 "Ảnh đã được học viên thay đổi…") | `GET/DELETE /api/students/:id/photos/:kind` (GV) |

Progress x/y per class comes from `LearnClassesService.myClasses` (003, same numbers as S01/S02); Điểm xếp hạng and
"Hạng r/N" from a new `ScoringService.standings(workspaceId, studentId, classIds)` (008, same board as S09 → AC-2.5).
"Common class" = both activated, both current members of a class Đang học / Đã kết thúc (AC-10.1). Avatars reach other
screens as `avatarUrl` (`/api/profile-photos/<id>?v=<ms>`): S02 members (fills the existing `avatarUrl: null`), S09 top
rows, T11, T04 tabs. Deleting an account purges the profile, its photos and its figure (`STUDENT_LINKS.onStudentDeleted`
chain, AC-11.4, AC-18.3). Locked accounts keep everything (AC-11.3, AC-18.4).

**Web.** S10 replaces `StudentAccountPage` (screen-pages S10); S12 gets `ProfilePage` (screen-pages S12, `RequireRole HV`;
GV → T01 by the existing guard). Store `features/profile/profile-store.ts` (Zustand, explicit statuses). The figure
section lazy-loads `features/chibi/preview-scene.ts`; its alt text is `describeFigure()` (NFR-10) — QA reads the drawn
figure from that text and from `data-figure` on the stage host. Leaving S10 with unsaved figure changes uses React
Router's `useBlocker` + `ConfirmDialog` (AC-17.6). The "Tài khoản" tab shows a dot while a removal notice is unread
(AC-13.2; `GET /api/session` is foundation, so the dot reads the profile store after S10 / app start loads it).
GV: T11 avatar column + photo viewer / "Gỡ ảnh" dialog (AC-12.2, AC-12.3, REQ-13). **T15 is 009 (not built):** its
header photos and viewer are deferred until 009 builds T15 (dependency, not a spec change).

## Complexity Tracking

| Choice | Why | Simpler alternative rejected |
|--------|-----|------------------------------|
| Client-side crop + re-encode, server checks bytes | No image library on the server (no new dependency), originals and EXIF never uploaded | `sharp` on the API: native dependency, larger image, more attack surface |
| `ProfileFiguresModule` shared by 011 and 008 | 011 needs 008's ranks, 008 needs 011's figures — no module cycle | `forwardRef` between the two feature modules |
| Compact figure code string | 100 figures ≤ 15 KB on S09 (008 NFR-9) | JSON objects per figure (~150 B each) |

## Constitution Check

- I Spec: every behaviour maps to an AC of the approved 011 spec; T15 parts wait for 009 (no requirement changed).
- II Verified: `@sat/shared` chibi / profile helpers test-first (Vitest); module behaviour via test-cases.md + QA.
- III Traceability: tasks cite every AC; TCs cite AC ids.
- IV Simplicity: no new dependency; one collection; reuse of 003 progress and 008 board.
- V Security: `@Roles`, `scoped()`, one 404 for every S12 / photo refusal, content sniffing, size / rate limits, EXIF strip,
  no originals kept, profile photos never served by `/api/files`.
- VI Observability: `profile.photo`, `profile.figure`, `profile.s12_denied`, `profile.photo_removed_by_gv` logs without PII (NFR-8, NFR-11).
- VII Small changes: one task per REQ group, additive schemas.
- VIII Toolchain: only `node .sdd/scripts/sdd.mjs run …`.
