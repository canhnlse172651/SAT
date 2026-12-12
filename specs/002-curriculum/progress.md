# Progress — 002 Curriculum & Lessons

## Handoff 2026-10-31 05:30 — /module 002 (V23 UI ôn tập, implementer)
- Status: 002-curriculum implementing · 22/22 tasks   Branch: feat/004-005-real-lesson-authoring @ 2c32e91
- Done this session: T040 (a1954e9) — T21 dùng đúng thành phần của HV: tab "Bài học" = trang bài học S03 (`LessonPreview` → `LessonPage`, "Web" thanh bên "Mục lục", "Mobile" nút "Mục lục" + bảng trượt trong khung 375 px cao cố định); tab "Bài tập" = danh sách bộ như S11 (`SetList`, 10 bộ/trang), chọn bộ → như S05 (5 câu/trang, "Bảng câu hỏi", điều khiển phân trang, không "Nộp bài") với "Về danh sách bộ bài tập" về đúng trang; chuyển Web/Mobile giữ tab, bước đang xem, trang danh sách, bộ đang mở, trang của bộ, đáp án thử, công tắc Nháp. test-cases: TC-064, TC-065, TC-067 viết lại, TC-079, TC-080 mới (Chưa chạy).
- Checks: `run lint` ✔ cho mã đã sửa (lỗi còn lại chỉ ở `.playwright-mcp/`, `combine-module-test/` chưa commit và `specs/006-exams/testing/e2e/TC-116.spec.ts` do QA commit ở 049de3e — không thuộc lần này); `run typecheck` ✔; `run test` 1403 passed, 1 failed = `packages/shared/src/api/session.test.ts` (sửa cục bộ chưa commit, có từ trước); `run build` ✔; `run test:e2e` 10 passed.
- In progress: —
- Next: `/test-module 002` trong phiên mới (agent QA, Playwright MCP) — chạy TC-064, TC-065, TC-067, TC-079, TC-080 (cập nhật script TC-064/065/067).
- Blockers / questions: —
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 002 TC-064 TC-065 TC-067

## Handoff 2026-10-30 16:30 — sửa lỗi IT Round 1 (implementer, fix mode)
- Status: xem `sdd status`   Branch: fix/it-round1 (từ develop @ d1979fa)
- Done this session: BUG-06 (326f2cc) T07 gọi lại `loadInfo` sau khi lưu / xuất bản bộ bài tập, nên mục "Bài tập luyện tập" của bước cập nhật ngay (004 AC-10.1). IT TC064 Pass.
- Next: 002 chưa có lần QA module nào (`/test-module 002`).
- Checks: `run lint` ✔ cho apps/packages (11 lỗi chỉ nằm trong script IT chưa commit `combine-module-test/`); `run typecheck` ✔; `run build` ✔; `run test` 1363 passed, 1 failed = `packages/shared/src/api/session.test.ts` (sửa cục bộ chưa commit có từ trước, không thuộc lần sửa này).
- IT (`combine-module-test/IT-001-to-006/run-it.sh`, kết quả trong `.tmp/fix-run/`): A 9/10, B 7/8, C 9/9 (TC019 timeout khi chạy song song, chạy riêng Pass), D 19/20, E 16/16, F 7/7, G 11/11, H 13/14, I 4/4, J 25/25. Còn NG: TC001 / TC047 (màn chưa xây), TC094 (SPEC-01, chờ quyết định), TC016 (script mong đợi khóa ngay, trái 001 AC-12.5 — cần cập nhật script IT).
- Blockers / questions: SPEC-01 (định dạng điểm T14 bài thi "50/100" vs "50 / 100") cần `/sdd-clarify`.
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 002` (nên `--workers=1`), IT `run-it.sh <nhóm> <port>`

## Handoff 2026-10-23 17:40 — /module 002 (implementer)
- Status: 002-curriculum implementing, 21/21 tasks done   Branch: feat/002-curriculum (based on feat/001-accounts-auth)
- Done this session: plan.md, tasks.md, test-cases.md (78 TC, every AC covered), analysis.md (PASS); T001 shared contracts;
  T002 API module (curricula + lessons with embedded items, ports for 003/005/010 with dev stand-ins); T010–T036 screens T05, T06,
  T18, T07/T09, T21.
- Checks run this session (portable Node 24.22.1 — this machine's default `node` is 20 and the web tests need ≥ 22):
  lint ✔, typecheck ✔, `run test` 58 files / 296 passed, build ✔, `run test:e2e` 10 passed. An API smoke script and a UI walk
  (Playwright, throwaway, not committed) covered create/validate/search, Bài add/rename/order (buttons, keyboard, drag),
  item add/move/publish/save, leave guard, publish dialog, T21 Mobile, duplicates, AI replacement, isolation — all passing.
- In progress: none.
- Next: `/test-module 002` trong phiên mới (agent QA, Playwright MCP).
- Notes for QA / later modules:
  - 003, 005, 010 do not exist yet; 002 reads them through `CURRICULUM_CLASSES`, `LEARNING_DATA`, `AI_DRAFTS`
    (`apps/api/src/modules/curriculum/curriculum.ports.ts`). In dev/test, `/api/dev/curriculum/*` fakes them (classes with HV
    members, learning data, AI label, AI approval, duplicate faults) — see test-cases.md "Dữ liệu và tài khoản dùng chung".
    Each module re-binds its token when it ships; 010 calls `AiReplaceService.preview/replace`.
  - HV-side ACs (REQ-10) are checked via `GET /api/learn/*` because S02/S11 belong to 003.
  - T07 tabs hold an interim editor (text blocks / multiple-choice) and interim readiness rules in `@sat/shared`
    (`itemNotReadyReason`); 004/005 replace them with their editors and publish conditions.
  - No replica set → no transactions: atomic rules rely on single-document writes (items embedded in `lessons`, Bài order in
    `curricula.lessonIds`); a curriculum copy is written hidden (`copyState: copying`) and swept if abandoned.
  - Toasts now auto-dismiss (2.8 s, warnings/errors 5 s, max 2 on screen, as in the prototype) — a foundation-level change in
    `features/toast/toast-store.ts` that also affects 001's toasts.
  - `POST /api/dev/session {"role":"GV"}` always signs in the seed GV; an empty or second workspace needs a GV registered at A02.
- Blockers / questions: none. Recommend installing Node 24 on this machine (`.nvmrc`).
- Verify with: `node .sdd/scripts/sdd.mjs run test` and `node .sdd/scripts/sdd.mjs run test:e2e`

## Handoff 2026-10-23 22:40 — /test-module 002 (QA agent)
- Status: 002-curriculum implementing (QA verdict FAIL)   Branch: feat/002-curriculum @ 7722ec8 + QA commit
- Done this session: QA run of all 78 test cases on the delivered 002 code (separate worktree `../sat-002-qa`, hermetic server, project
  Playwright because the MCP browser was held by another session): 73/76 E2E/API Pass, 2 Fail, 1 Bị chặn, 2 Thủ công. Saved
  `testing/e2e/TC-###.spec.ts` (76 scripts + `helpers.ts`), run `testing/runs/2026-10-23-2227/` (report, results.json, trace, screenshots),
  replay `testing/runs/2026-10-23-2231-replay/`.
- In progress: none.
- Next: `/module 002` — sửa TC-018, TC-059 (fix mode); then `/test-module 002` — chạy lại TC-018, TC-059, và TC-038 khi 002 chạy cùng 003 (S11).
  - TC-018 (AC-5.1): T06 shows the cached curriculum while it reloads; "Thêm bài" pre-fills from that stale count ("Bài 1" with 1 Bài).
  - TC-059 (AC-15.5): `CurriculumFormDialog` maps the 503 `COPY_FAILED` to the network message via `formFailure`; show the API message.
- Blockers / questions:
  - TC-038's A05 step needs S11 (module 003). 003 is already built on `feat/004-lessons-flashcards`, where it re-binds `CURRICULUM_CLASSES` —
    from then on the stand-in `/api/dev/curriculum/classes` no longer drives "using classes"; test cases using it need real 003 classes.
  - Test-case wording to review (expectations not changed by QA): TC-058 "89 ký tự đầu" (should be 90 for a 100-character total), TC-061
    "bộ AI Nháp" (impossible — approved AI items start published), TC-006 date order.
  - Tooling: `test:modules -- 002 TC-a TC-b` with several ids runs 0 tests on Windows (filters joined with `|`); dev faults are server-wide,
    so parallel replays can let another duplicate consume them.
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 002 TC-018` (and `TC-059`) — both red until fixed.

## Handoff 2026-10-25 23:30 — /module 002 (fix mode)
- Status: 002-curriculum implementing   Branch: feat/002-curriculum (worktree `../sat-002-qa`)
- Done this session: reproduced and fixed the two QA failures of run 2026-10-23-2227.
  - TC-018 (AC-5.1) — `LessonNameDialog`: the pre-filled "Bài N" now follows the latest Bài count until the GV types
    (T06 can open the dialog while it still shows cached data). Commit "fix(002): TC-018 …".
  - TC-059 (AC-15.5) — `CurriculumFormDialog`: module errors answered with 5xx (503 `COPY_FAILED`) keep the API wording
    "Nhân bản không thành công. Vui lòng thử lại." instead of the connection message. Commit "fix(002): TC-059 …".
  - test-cases.md: rows TC-026 and TC-063 had a raw "|" in their expected result, which shifted QA's Script/status into the wrong
    columns (state.json counted 71 Pass / 2 not run). Escaped the pipe and put QA's recorded values back in place — no wording,
    expectation or status changed.
- Checks (Node 24.22.1): lint ✔, typecheck ✔, `run test` 58 files / 296 passed, build ✔. Replays: `test:modules -- 002 TC-018` Pass,
  `TC-059` Pass; full replay 73/76 — TC-038 (S11, known block), TC-058 + TC-059 red only because the parallel TC-058 consumed
  TC-059's server-wide injected fault (TC-058 got the 503); each passes when replayed alone.
- In progress: none.
- Next: `/test-module 002` — chạy lại TC-018, TC-059 (và TC-058 riêng); TC-038 khi 002 chạy cùng 003 (S11).
- Blockers / questions: TC-038 still needs S11 (003). The `feat/003-classes` and `feat/004-lessons-flashcards` branches were cut from
  002 before these fixes and the QA commit — merge `feat/002-curriculum` into them (or rebase) to carry the fixes.
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 002 TC-018` and `… -- 002 TC-059` (one id per call on Windows).

## Handoff 2026-10-31 07:00 — /test-module 002 (QA agent)
- Status: 002-curriculum implementing (QA verdict FAIL)   Branch: feat/004-005-real-lesson-authoring @ 838326a + QA commit
- Done this session: Playwright MCP run of every case not yet Pass (TC-018, TC-038, TC-059, TC-064, TC-065, TC-067, TC-079, TC-080: 8/8 Pass),
  then a regression replay of all 78 saved scripts: **75/78 E2E/API Pass**, 3 Fail, 2 Thủ công. Run `testing/runs/2026-10-31-0634/`
  (report, results.json, trace, screenshots), replays `2026-10-31-0643-replay` (56/78, stale scripts) and `2026-10-31-0653-replay` (75/78).
  19 old scripts updated (locators / precondition data only) because 004/005 replaced 002's interim T07 editor and content shapes and T21
  follows V23; `helpers.ts` gained `AI_SET` (005 question format for the AI-approve path) and `realClass` (a real 003 class).
- In progress: none.
- Next: `/module 002` — sửa TC-033, TC-047, TC-048 (hoặc cập nhật test case / spec nơi lỗi là do TC lỗi thời):
  - TC-033 (AC-9.2): B1 lý do nay do 004 cung cấp ("chưa có tên bước học") — cập nhật TC; B3 bộ chưa có tiêu đề hiện "Chưa lưu được: Tiêu đề
    bắt buộc, tối đa 150 ký tự" thay vì "Không thể xuất bản — Chưa hoàn chỉnh: {lý do}".
  - TC-047 (AC-19.4): `AiReplaceService.check` (lesson) trả "Không thể duyệt: Bước 2 · Khối 1 · Văn bản: chưa có chữ" — không có tên mục.
  - TC-048 (AC-19.5): phần Bài tập trả thông báo 005 "Nội dung của Bài đã thay đổi. Hãy xem lại danh sách trước khi duyệt." thay vì
    "Nội dung của phần đã thay đổi. Vui lòng kiểm tra lại.".
  - test-cases.md: TC-038 đường dẫn `/hv/lop/x/…` → `/hv/lop/<lớp>/…`; phần "Dữ liệu và tài khoản dùng chung" / "Chi tiết đã xây dựng" còn
    mô tả trình soạn tạm thời và định dạng nội dung cũ.
- Blockers / questions: TC-047/TC-048 là xung đột giữa 002 (AC-19.4, AC-19.5) và 004/005 — cần quyết định câu chữ nào thắng.
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 002 TC-033` (và TC-047, TC-048; một id mỗi lần trên Windows).

## Handoff 2026-10-31 — /module 002 (fix mode, V24)
- Status: 002-curriculum implementing · 23/23 tasks   Branch: feat/004-005-real-lesson-authoring
- Done this session: T041 (V24-1, V24-2). AI "Duyệt" blocked by an incomplete item now answers "Không thể duyệt: <tên mục> — <lý do của 004/005>"
  (Bài học: step title + 004's issue without the "Bước n ·" prefix, e.g. "Bước AI 2 — Khối 1 · Văn bản: chưa có chữ"; Bài tập already named the set);
  `CURRICULUM_MESSAGES.sectionChanged` is now "Nội dung của Bài đã thay đổi. Hãy xem lại danh sách trước khi duyệt." and both sections use it
  (AC-19.5). AC-9.2 needed no code (reason verbatim from 004/005; an empty set title is stopped first by 005's "Chưa lưu được: …").
  test-cases.md: TC-033 (B1 reason verbatim from 004, B3 titled set without questions → 005's reason), TC-038 (real class of hv1), TC-047
  (name + 004/005 reason, both sections), TC-048 (new wording, both sections) re-worded; new TC-081 (AC-9.2 precedence: empty title → "Chưa lưu được:",
  no "Không thể xuất bản"). All five are "Chưa chạy".
- In progress: —
- Next: `/test-module 002` — chạy lại TC-033, TC-038, TC-047, TC-048, TC-081 (TC-081 cần script mới).
- Blockers / questions: scripts under testing/e2e still assert the old texts of TC-033 (B1, B3), TC-047 and TC-048 — QA must update them to the
  re-worded test cases. The "Dữ liệu và tài khoản dùng chung" / "Chi tiết đã xây dựng" sections of test-cases.md still describe the old temporary
  editor (not touched this session). Build / e2e / test:modules were not run (QA of 004 was using apps/*/dist) — pending.
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 002 TC-047` (one id at a time on Windows)

## Handoff 2026-10-31 — /test-module 002 (QA, V24)
- Status: 002-curriculum implementing · 23/23 tasks   Branch: feat/004-005-real-lesson-authoring @ 0633d24
- Done this session: QA run [2026-10-31-1518](testing/runs/2026-10-31-1518/report.md) — Playwright MCP for TC-033, TC-038, TC-047, TC-048,
  TC-081; full replay of 79 scripts (one worker) [2026-10-31-1523-replay](testing/runs/2026-10-31-1523-replay/report.md): **77/79 Pass**,
  trace Gaps: none. Scripts updated: TC-033, TC-047, TC-048 (re-worded TCs), TC-081 (new), TC-057 (unused import; lint/typecheck clean for 002).
- In progress: —
- Next: `/module 002` — sửa TC-033 (B3), TC-081 (B2), AC-9.2: bấm "Xuất bản" trên bộ bài tập lưu được nhưng chưa hoàn chỉnh hiện khối 005
  "Chưa thể xuất bản:" + danh sách lỗi (kiểm ở trình duyệt, `ManualEditorPage.tsx` `saveSet` → `SetNotices` kind `issues`) thay vì
  "Không thể xuất bản — Chưa hoàn chỉnh: {lý do}". Máy chủ đã trả đúng câu này (422 `NOT_READY`).
- Blockers / questions: 005 AC-12.5 chỉ yêu cầu liệt kê lỗi "Câu <số>: <lỗi>"; prototype T09 dùng "<b>Chưa thể xuất bản:</b>" — nếu chọn câu
  chữ của 005/prototype thì phải sửa 002 AC-9.2 và TC-033/TC-081 (spec change), không sửa script.
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 002 TC-033` và `… TC-081` (một id mỗi lần trên Windows).

## Handoff 2026-10-31 — /module 002 (fix mode, T042)
- Status: 002-curriculum implementing · 24/24 tasks   Branch: feat/004-005-real-lesson-authoring
- Done this session: T042 (AC-9.2). Publishing an incomplete set now shows the headline "Không thể xuất bản — Chưa hoàn chỉnh: {vấn đề đầu tiên}"
  (`SetNotices.tsx`, kind `issues` with `publishing`), the per-question list "Câu <số>: <lỗi>" (005 AC-12.5) stays below it. Replays TC-033, TC-081: Pass.
  lint (only excluded paths), typecheck, test apps/web 145/145, build green.
- In progress: —
- Next: `/test-module 002` — chạy lại TC-033, TC-081.
- Blockers / questions: 005 scripts TC-057 and TC-142 locate the alert by `hasText: 'Chưa thể xuất bản:'` — QA of 005 must re-locate (locator only).
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 002 TC-033` và `… TC-081` (một id mỗi lần).

## Handoff 2026-10-31 — /test-module 002 (QA)
- Status: 002-curriculum verified · 24/24 tasks   Branch: feat/004-005-real-lesson-authoring
- Done this session: QA run [2026-10-31-1538](testing/runs/2026-10-31-1538/report.md) @ f6898c1 — TC-033, TC-081 Pass with Playwright MCP;
  regression replay TC-030…TC-049 + TC-081 21/21 ([1539-replay](testing/runs/2026-10-31-1539-replay/report.md)). 79/79 E2E/API Pass, 2 Thủ công.
  Verdict PASS, `sdd set-status 002 verified`.
- Next: manual TC-073 (NFR-5), TC-074 (NFR-7) by a human; `/sdd-ship`.
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 002`.

## Handoff 2026-10-31 — V25 (T043, T044)
- Status: 002-curriculum implementing · 26/26 tasks   Branch: feat/004-005-real-lesson-authoring
- Done this session: c3d4258 — T07 item dialog (REQ-20): "Thêm bước học" / "Thêm bộ bài tập" / "Thêm sau" create the Nháp
  item then open its editor in a centred `Dialog` "Bước học mới · Bước {n}" / "Bộ bài tập mới · Bộ {n}" (focus in the name
  field; save / "Xuất bản" / "Xóa" only; stays open after saving; Esc / "Đóng" keep edits; focus back to the opener or the
  selected tab; delete closes it). Meanwhile the list shows a collapsed group "Bước học {n} (đang soạn trong hộp thoại)".
  Tab "Nháp" (REQ-21, `DraftsTab.tsx`): groups "Bài học" / "Bài tập", list items "Bước {n} · {tên}" with saved time,
  "Chưa lưu", "Sẵn sàng xuất bản" / "Chưa sẵn sàng: {lý do}", "Sửa" (dialog "Sửa … · …"), "Xuất bản", "Xóa", the row's
  last notice; toolbar Bài publish; empty state. Walked in `npm run dev` (add, Thêm sau, Esc, Đóng, Sửa, publish ready /
  blocked, delete from row and from dialog incl. "Hủy"): as specified, 0 console errors. lint, typecheck, test apps/web
  150/150, build green. Earlier today: 0d501eb T21 Web without frame (V25-3), dd1b14a practice buttons wrap (no sideways scroll).
- In progress: —
- Next: `/test-module 002` trong phiên mới — chạy TC-027, TC-082 … TC-093 và hồi quy toàn bộ (mọi script thêm mục rồi sửa tại
  chỗ giờ gặp hộp thoại: sửa locator / bấm "Đóng", không đổi kết quả mong đợi). 004 / 005 chờ duyệt V25 (AC-1.10, AC-1.16)
  rồi cập nhật test-cases của chúng.
- Blockers / questions: inside a Nháp row the set notice's issue list adds nested `listitem`s — scope row locators by name.
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 002`.

## Handoff 2026-12-12 01:40 — /test-module 002 (QA, TC "Chưa chạy")
- Status: 002-curriculum unchanged (not set by this run)   Branch: feat/024-temple-prayers-and-offerings @ 74ee2757
- Done this session: QA run [2026-12-12-0119](testing/runs/2026-12-12-0119/report.md) with Playwright MCP — TC-027, TC-082 … TC-094
  **14/14 Pass**; new scripts TC-082 … TC-094, TC-027 rewritten for the V25 item dialog; each replayed green (one TC per command).
  `sdd trace 002`: Gaps none. test-cases.md: 92 Pass, 2 Thủ công, 0 Chưa chạy. Nothing committed.
- Next: `/module 002` — sửa các script / hành vi còn đỏ ở [2026-12-11-2250-replay](testing/runs/2026-12-11-2250-replay/report.md)
  (59/79), rồi `/test-module 002` chạy lại toàn bộ.
- Blockers / questions: TC-085 — after "Đóng" by mouse, focus sits on `BODY` briefly before returning to "Thêm sau" (end state correct).
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 002 TC-082` (one id per command).
