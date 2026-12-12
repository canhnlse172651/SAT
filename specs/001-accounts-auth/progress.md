# Progress — 001 Accounts and Authentication

## Handoff 2026-12-12 04:15 — /test-module 001 (QA, TC-041 – TC-080)
- Status: 001-accounts-auth implementing (không đổi)   Branch: feat/024-temple-prayers-and-offerings @ 74ee2757 (kết quả QA chưa commit)
- Done this session: chạy TC-041 – TC-080 qua Playwright MCP, lưu 40 script `testing/e2e/TC-041…080.spec.ts` (thêm helper `signedInPage`,
  `bodyRows`, `rowActions`, `filter`, `setStudentEmail` vào `testing/e2e/helpers.ts`; TC-055 dùng helper QA của 005), kết quả
  `testing/runs/2026-12-12-0344/` (report.md, results.json, screenshots, replay.log): **35/40 Pass**, 5 Fail. Gộp 80 ca: **66/80 Pass**, 14 Fail,
  4 Thủ công; `sdd trace 001` 0 gap. test-cases.md: khôi phục cột "Màn hình" của TC-001 – TC-040 (lượt trước đã ghi đè bằng cột Script).
- Fail (nửa sau): D-REL-1: TC-063 (`/gv/hoc-vien/<id>` → T11 thay A05), TC-065 (GV mở /hv… → T02 thay T01), TC-074 (không có tab "Tự học"),
  TC-075 ("Kho tự học" → T28 thay T23); lỗi test case: TC-044 (ngày giờ "HH:mm dd/MM/yyyy" vs TC "dd/MM/yyyy HH:mm").
- Next: `/module 001` — sửa TC-005 (A02 maxlength mật khẩu), cân nhắc O4 (thao tác hàng loạt gửi `ids: []` im lặng); cập nhật spec 001 / test
  case theo D-REL-1 (TC-001, 009, 013, 020, 021, 024, 063, 065, 074, 075); sửa test case TC-036, TC-040, TC-044; rồi `/test-module 001` lại.
- Checks: `sdd run build` ✔; phát lại từng ca `sdd run test:modules -- 001 TC-###` 35 xanh / 5 đỏ (khớp); `tsc -p specs/tsconfig.json`, ESLint,
  Prettier sạch trên `testing/e2e`; `sdd trace 001` Gaps: None.
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 001 TC-###` (một ca mỗi lệnh; các script không chạy song song — dùng chung đồng
  hồ dev và bộ đếm giới hạn)

## Handoff 2026-12-12 03:40 — /test-module 001 (QA, TC-001 – TC-040)
- Status: 001-accounts-auth implementing (không đổi)   Branch: feat/024-temple-prayers-and-offerings @ 74ee2757 (kết quả QA chưa commit)
- Done this session: chạy TC-001 – TC-040 qua Playwright MCP, lưu 40 script `testing/e2e/TC-001…040.spec.ts` + `testing/e2e/helpers.ts`,
  kết quả `testing/runs/2026-12-12-0305/` (report.md, results.json, screenshots, replay.log): **31/40 Pass**, 9 Fail.
- Fail: TC-005 lỗi app (A02 mật khẩu `maxlength=64` cắt thầm 65 ký tự, thiếu thông báo AC-2.3); D-REL-1: TC-001, TC-009, TC-013, TC-020,
  TC-021, TC-024 (T02 thay T01, không có "Tự học" / S13); lỗi test case: TC-036 (maxlength 100 / 500), TC-040 (10 dòng vs kỳ vọng 9 / 5).
- Next: QA chạy TC-041 – TC-080; `/module 001` — sửa TC-005 (maxlength mật khẩu); spec 001 cập nhật theo D-REL-1 (TC-001/009/013/020/021/024);
  sửa test case TC-036, TC-040.
- Checks: `sdd run build` ✔; phát lại từng ca `sdd run test:modules -- 001 TC-###` 31 xanh / 9 đỏ; `tsc -p specs/tsconfig.json`, ESLint,
  Prettier sạch trên `testing/e2e`; `sdd trace 001` còn 41 gap (AC-10.x – 20.x, ca TC-041+).
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 001 TC-###` (một ca mỗi lệnh hoặc `--workers=1`)

## Handoff 2026-10-30 16:30 — sửa lỗi IT Round 1 (implementer, fix mode)
- Status: xem `sdd status`   Branch: fix/it-round1 (từ develop @ d1979fa)
- Done this session: BUG-04 (567f7e5) `activatedAt` ghi khi HV vào "Đang gửi email" lần đầu (`StudentMailService.issue`), để 008 §7 tính 0 cho hạn qua trong lúc thư đang gửi; BUG-07 (fac49cd) "Khóa tài khoản" trong thông báo "không thể xóa" mở hộp thoại khóa (AC-12.5) thay vì khóa ngay.
- Next: 001 chưa có lần QA module nào (`/test-module 001`). Script IT TC016 bước 3 phải xác nhận hộp thoại khóa.
- Checks: `run lint` ✔ cho apps/packages (11 lỗi chỉ nằm trong script IT chưa commit `combine-module-test/`); `run typecheck` ✔; `run build` ✔; `run test` 1363 passed, 1 failed = `packages/shared/src/api/session.test.ts` (sửa cục bộ chưa commit có từ trước, không thuộc lần sửa này).
- IT (`combine-module-test/IT-001-to-006/run-it.sh`, kết quả trong `.tmp/fix-run/`): A 9/10, B 7/8, C 9/9 (TC019 timeout khi chạy song song, chạy riêng Pass), D 19/20, E 16/16, F 7/7, G 11/11, H 13/14, I 4/4, J 25/25. Còn NG: TC001 / TC047 (màn chưa xây), TC094 (SPEC-01, chờ quyết định), TC016 (script mong đợi khóa ngay, trái 001 AC-12.5 — cần cập nhật script IT).
- Blockers / questions: SPEC-01 (định dạng điểm T14 bài thi "50/100" vs "50 / 100") cần `/sdd-clarify`.
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 001` (nên `--workers=1`), IT `run-it.sh <nhóm> <port>`

## Handoff 2026-10-23 15:20 — /module 001 (implementer)
- Status: 001-accounts-auth implementing, 21/21 tasks done   Branch: feat/001-accounts-auth @ c088b0b
- Done this session: plan/tasks/test-cases (docs commit), T001–T002 (foundation: shared contracts, e-mail events + dev
  provider simulation, dev clock, 401 reason → A01 notice, accounts module replacing `dev_*`), T010–T015 (sign-up, sign-in,
  lockout, sessions/logout, GV reset — one commit), T016–T028 (students T11/T12, account e-mails, import, T17, S10 001 part —
  one commit), QA helpers + docs (c088b0b). Phases were committed per group, not per task: the tasks share one service/store.
- Checks run this session (Node 24.22.1): lint ✔, typecheck ✔, `run test` 55 files / 281 tests passed, build ✔,
  `run test:e2e` 10 passed. Smoke-walked the API (scratch scripts) and T11/T12/T17/S10/A01 in Playwright MCP.
- In progress: none.
- Next: `/test-module 001` trong phiên mới (agent QA, Playwright MCP).
- Notes for QA:
  - Dev/test helpers: `POST/DELETE /api/dev/clock` (time travel), `DELETE /api/dev/throttles` (call before tests that
    register GVs or type wrong passwords — NFR-5 blocks after 10 sign-ups per address per hour), outbox
    `GET /api/dev/outbox?to=&tag=`; `reject@….invalid` is refused, `late-bounce@….invalid` bounces after 10 s, other
    `….invalid` addresses bounce after 1 s. Seed: `lan@sat.dev` / `LanHSK2026`, `hv1–3@sat.dev` / `HocVien2026`.
  - AC-13.3 and the self-study parts of AC-20.5–20.7, AC-20.9 can only be fully checked once 005 / 012–015 exist
    (`STUDENT_LINKS` and `logout-guard` are the hooks); TC-055, TC-074, TC-077, TC-078 say what is checkable now.
  - After "Đăng xuất" the A01 URL may carry `?returnTo=` (the area guard redirects first); the notice is "Đã đăng xuất.".
- Blockers / questions:
  - Environment: this machine's default `node` is 20.20 — web tests need Node ≥ 22 (`.nvmrc` = 24). Checks ran with a
    portable Node 24.22.1; install Node 24 for future sessions.
  - Production e-mail provider and scheduler are still undecided (ADR pending): real bounce webhooks must publish to
    `EMAIL_EVENTS`; NFR-7 (TC-083) needs that provider.
- Verify with: `node .sdd/scripts/sdd.mjs run test` and `node .sdd/scripts/sdd.mjs run test:e2e`

## Handoff 2026-10-23 15:50 — /module 001 (implementer, UI to prototype)
- Status: 001-accounts-auth implementing, 21/21 tasks done   Branch: feat/001-accounts-auth
- Done this session: UI rebuilt to match specs/screen-flow-design.html (user request "giống prototype 100%"):
  GV shell (logo, icon nav, footer card, top bar with crumb; search + bell shown disabled — no spec yet), HV shell (dark
  app bar, icon tab bar), auth frame (desk brand panel / phone header), A01–A03, A05 inside the role shell, T11, T12
  (import steps, full-row report, footer action), e-mail drawer, T17, S10 (profile header with default cover/initials,
  info rows incl. phone, full-screen "Đổi mật khẩu"). Kit: Icon (prototype set), coloured Avatar + xxl, Button sm +
  danger-outline, Overlay/ConfirmDialog/Tabs/SegmentedControl metrics, field errors with icon, styles/patterns.css.
  API: session `user.email`, account `phone`, import report `rows`.
- Checks (Node 24.22.1): lint ✔, typecheck ✔, test 56 files / 284 passed, build ✔, test:e2e 10 passed; visual
  comparison A01 (desk + phone), T11, T12 (both tabs, report, result), drawer, T17, confirm, S10, FSD.
- Decisions (user, 2026-10-23): top-bar search/bell shown disabled ("Sắp có") until a spec owns them; S10 shows the
  011 frame with 001 data only (no photo buttons, no "Lớp đang học").
- Next: `/test-module 001` trong phiên mới (agent QA, Playwright MCP). Labels changed — see test-cases.md "Nhãn trên giao diện".
- Blockers / questions: none new (Node 24 install still recommended).
- Verify with: `node .sdd/scripts/sdd.mjs run test` and `node .sdd/scripts/sdd.mjs run test:e2e`

## Handoff 2026-12-12 13:55 — /module 001 (fix mode, release regression)
- Status: 001-accounts-auth implementing · 21/21 done   Branch: feat/024-temple-prayers-and-offerings
- Done this session: TC-005 (0b0ebecc) — password fields no longer cut at 64 characters, so a 65-character password shows the AC-2.3
  message; TC-036 (8798615a) — T12 Họ tên / Ghi chú caps above their rules (256 / 2000), so too long values show the AC-8.5 messages
  (the QA run had filed TC-036 as a test-case error; the app cut silently, like TC-005). Replays TC-005, TC-036 → Pass
  (runs/2026-12-12-1311-replay, 2026-12-12-1343-replay). test-cases.md corrected to the spec: TC-040 (the precondition lists 10 data rows,
  so the report is 10 / 4 valid / 6 errors), TC-044 (last sign-in shown "HH:mm dd/MM/yyyy" as `formatVnDateTime` and prototype T11);
  TC-036, TC-040, TC-044 back to "Chưa chạy".
- In progress: —
- Next: `/test-module 001` — chạy lại TC-005, TC-036, TC-040, TC-044. The 10 D-REL-1 cases (TC-001, 009, 013, 020, 021, 024, 063, 065,
  074, 075) wait for the 001 spec wording of D-REL-1 (AC-3.5, AC-16.4 …; decisions.md) — a spec change the owner re-approves.
- Blockers / questions: spec 001 D-REL-1 wording (owner).
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 001 TC-005 TC-036
