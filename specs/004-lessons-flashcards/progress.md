# Progress — 004 Lessons and Flashcards

## Handoff 2026-10-31 05:30 — /module 004 (V23 UI ôn tập, implementer)
- Status: 004-lessons-flashcards implementing · 31/31 tasks   Branch: feat/004-005-real-lesson-authoring @ 2c32e91
- Done this session: tasks T060 … T064 thêm (planned → tasked → implementing). T060 (71c46ad) nền: `TableOfContents` (UI kit + /dev/ui + test), `useMediaQuery`/`prefersReducedMotion` (lib + test), `Overlay container` (bảng trượt trong khung, test), StudentShell rộng 1200 px cho S03 ở ≥ 1024 px (test). T061 (10e7e41) API `GET /api/learn/classes/:classId/steps/:stepId/page` — mọi bước HV được mở của Bài chứa bước đó, cùng quy tắc truy cập/từ chối của REQ-13, liên kết tệp ký theo từng bước, nút luyện tập và đánh dấu thẻ theo bước. T062 (cf5cd1a, e306118) S03 = `LessonPage`: tên Bài, mỗi bước (tên → "Bước x/y" → mục tiêu → khối → "Luyện tập"), mục lục thanh bên/nút + bảng trượt (nút quay lại của trình duyệt đóng bảng), cuộn mượt / tức thì khi giảm chuyển động, scroll-spy, mở tại bước không hiệu ứng và giữ ở đầu khi nội dung phía trên tải xong, tiêu điểm vào tên bước, "Về trang bài" cuối trang, thanh địa chỉ theo bước đang xem (replaceState), tài liệu/ảnh/iframe tải lười. T063 (31c4983) S04 mở từ S03 là thao tác "continue" (AC-13.5); quay lại từ S04/S05/S06 mở lại tại bước. T064 (7ac892f) T21 tab Bài học = `LessonPreview` (cùng `LessonPage`), `StepPreview` bỏ. test-cases: TC-008, TC-053, TC-066, TC-080, TC-083, TC-084, TC-098 viết lại; TC-121 … TC-130 mới (Chưa chạy).
- Checks: `run lint` ✔ cho mã đã sửa (lỗi còn lại chỉ ở `.playwright-mcp/`, `combine-module-test/` chưa commit và `specs/006-exams/testing/e2e/TC-116.spec.ts` do QA commit ở 049de3e — không thuộc lần này); `run typecheck` ✔; `run test` 1403 passed, 1 failed = `packages/shared/src/api/session.test.ts` (sửa cục bộ chưa commit, có từ trước); `run build` ✔; `run test:e2e` 10 passed.
- In progress: —
- Next: `/test-module 004` trong phiên mới (agent QA, Playwright MCP) — các ca Chưa chạy (TC-008, 053, 066, 080, 083, 084, 098, 121–130); cập nhật script các ca viết lại.
- Blockers / questions: S03 luôn mở kèm một bước (mọi lối vào của HV chỉ tới bước) — vế "mở không kèm bước" của AC-14.14 kiểm trên T21 (TC-127). Bước Nháp trên T21: dải "Nháp" đứng trên tên bước.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 004

## Handoff 2026-10-30 23:50 — /test-module 004 (QA)
- Status: 004-lessons-flashcards **verified** · 26/26 tasks   Branch: feat/004-005-real-lesson-authoring @ 3b078a8
- Done: spec 004 duyệt lại (canh) → planned → tasked → implementing; run 2026-10-30-2336 — TC-026, TC-077 (câu chữ mới) chạy qua Playwright MCP,
  script cập nhật (TC-077 cite `004:AC-13.9`), phát lại Pass. **116/116 E2E/API Pass**, 4 Thủ công; `sdd trace 004` 124/124, no gaps;
  `verification.md` Verdict PASS → `set-status 004 verified`. B4, B7, B8 đóng.
- In progress: —
- Next: `/sdd-ship` cho 004 (PR); `/test-module 005` cho các ca mới TC-131 … TC-147 (chưa chạy).
- Blockers / questions: — . Phát lại 004 nên dùng 1 worker (TC-098, TC-099 nhạy với tải máy).
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 004

## Handoff 2026-10-30 23:45 — /module 004 (fix mode, quyết định của người dùng)
- Status: 004-lessons-flashcards **clarified** (chờ duyệt lại) · 26/26 tasks   Branch: feat/004-005-real-lesson-authoring
- Done: không có lỗi ứng dụng cần sửa. Người dùng chọn: (1) TC-026 (B8) — đổi kết quả mong đợi theo AC-3.5 mới (bảng đơn giản được giữ,
  ảnh / mã / phông lạ bị loại); (2) TC-077 (B4) — HV không thuộc lớp theo 003 AC-14.5 như 005 V19-2. Spec 004 mở lại → sửa AC-13.4 (chỉ HV là
  thành viên lớp còn tồn tại), thêm **AC-13.9**, §10 Module 003, Clarifications "Session 2026-10-30 (QA 004)"; spec.html đồng bộ
  (`check-spec-html` ✔ 124 AC); decisions.md **V22-7**; tasks.md T040 thêm AC-13.9; test-cases.md TC-026, TC-077 (thêm AC-13.9 và bước S03).
  Code không đổi: API trả 404 "Bạn không thuộc lớp này hoặc lớp không còn tồn tại" và S03/S04 dùng `useHvRefusal` (thông báo + S01).
- In progress: —
- Next: người duyệt chạy `node .sdd/scripts/sdd.mjs approve 004 --by "<Tên>"`; rồi `sdd set-status 004 planned` → `tasked` → `implementing`;
  rồi `/test-module 004` — chạy lại TC-026, TC-077 (QA cập nhật hai script theo test case mới; script TC-077 cần cite `004:AC-13.9` để trace đủ).
- Blockers / questions: chờ duyệt spec. `sdd trace 004` sẽ báo AC-13.9 thiếu script cho tới khi QA cập nhật TC-077.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 004 TC-026 TC-077

## Handoff 2026-10-30 23:25 — /test-module 004 (QA)
- Status: 004-lessons-flashcards implementing · 26/26 tasks   Branch: feat/004-005-real-lesson-authoring @ 9a48af5 (code under test)
- Done: run 2026-10-30-2305 — phát lại toàn bộ 116 script (2306-replay 111/116; TC-098, TC-099, TC-113 hỏng vì tải máy / ECONNRESET, chạy
  riêng Pass) + TC-113 chạy lại như người dùng qua Playwright MCP. **114/116 E2E/API Pass**, 4 Thủ công; B7 (TC-113) đã đạt.
  Report `testing/runs/2026-10-30-2305/report.md`; `verification.md` Verdict FAIL; `sdd trace 004`: 123/123, no gaps. Script không đổi.
- In progress: —
- Next: `/module 004` — sửa TC-026 trong test-cases.md (B8: kết quả mong đợi theo AC-3.5 mới, cần người duyệt đồng ý câu chữ); TC-077 (B4) chờ
  quyết định spec 004 AC-13.4 / 003 AC-14.5. Sau đó `/test-module 004` — chạy lại TC-026 (QA cập nhật script theo test case mới), TC-077.
- Blockers / questions: B4 là xung đột spec; B8 cần đổi kết quả mong đợi. Không còn lỗi ứng dụng so với spec 004. Phát lại nên dùng 1 worker.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 004 TC-026 TC-077

## Handoff 2026-10-30 21:40 — /module 004 (fix mode)
- Status: 004-lessons-flashcards implementing   Branch: feat/004-005-real-lesson-authoring
- Done this session: TC-113 (B7, AC-3.5) — "Chèn bảng" chèn bảng 2 hàng × 1 cột vì `insertTable` dựng bảng từ hai hàng rỗng; nay
  2 × 2 với hàng tiêu đề (`RichTextEditor.tsx`). Replay `test:modules -- 004 TC-113` Pass.
- Checks (Node 24.22.1): typecheck ✔, build ✔, `run test` 1391 passed / 1 failed (`packages/shared/src/api/session.test.ts`, sửa cục bộ
  chưa commit có từ trước), lint chỉ lỗi trong `combine-module-test/` (chưa commit).
- Không sửa (theo quy tắc fix mode — không đổi kết quả mong đợi / script đã lưu):
  - TC-026 (B8): kết quả mong đợi "bảng, ảnh, mã bị loại" mâu thuẫn AC-3.5 đã duyệt lại 2026-10-30 (bảng đơn giản được giữ; AC-3.7 chỉ
    loại định dạng ngoài AC-3.5). App đúng spec — cần sửa câu chữ TC-026 thành "ảnh, mã bị loại; bảng giữ ở dạng đơn giản của AC-3.5"
    và cập nhật script; người sở hữu test-cases.md quyết định.
  - TC-077 (B4): xung đột spec 003 AC-14.5 ↔ 004 AC-13.4 (như 005 V19-2) — chờ quyết định spec.
- Next: `/test-module 004` — chạy lại TC-113, TC-026 (sau khi sửa câu chữ), TC-077 (sau quyết định spec).
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 004 TC-113`

## Handoff 2026-10-30 20:45 — bài dạy thực tế HSK4 Bài 1 (implementer)
- Status: 004-lessons-flashcards implementing, 26/26 tasks   Branch: feat/004-005-real-lesson-authoring (từ fix/it-round1 @ d10c867)
- Done this session: spec mở lại → sửa → GV duyệt lại (2026-10-30); plan Addendum; T050 khối "Bộ ảnh" (soạn), T051 "Bộ ảnh" trên S03 / T21
  (lưới 2 / 3 cột, toàn màn hình "Ảnh trước" / "Ảnh sau"), T052 bảng trong văn bản (sanitizer 20 × 6, "Chèn bảng" + công cụ hàng / cột),
  T053 "Chi tiết" của từ (bộ thủ, cụm từ, nghĩa ví dụ, hình minh họa; bộ thẻ chép hình). test-cases.md: TC-106 … TC-120 (Chưa chạy), TC-020
  sửa theo AC-3.1 mới (10 loại khối — script đã lưu của QA còn kiểm 9 loại, cần cập nhật khi chạy lại).
- Checks (Node 24.22.1): typecheck ✔, build ✔, `run test` 1391 passed / 1 failed (`packages/shared/src/api/session.test.ts`, sửa cục bộ
  chưa commit có từ trước), lint chỉ lỗi trong `combine-module-test/` (chưa commit, không thuộc thay đổi này).
- Thử thật: bài HSK4 · Bài 1 (workspace canhminh) dùng Bộ ảnh, 2 bảng, Chi tiết cho 33 từ — xem trên T07 / T21 Web + Mobile, đúng như AC.
- Decisions (spec im lặng): ảnh chưa có tệp không tính và không hiển thị; ô bảng chỉ giữ chữ có định dạng (đoạn / tiêu đề / mục danh sách
  thành xuống dòng); hàng thiếu ô được thêm ô trống; "Ảnh trước" / "Ảnh sau" không vòng lại; hình của từ gắn theo vị trí từ (đổi thứ tự khi
  đang tải có thể gắn nhầm); hình từ chép sang thẻ giữ nguyên kích thước (≤ 10 MB, thẻ tự tải lên chỉ 5 MB).
- Next: `/test-module 004` — chạy TC-020, TC-106 … TC-120; `sdd trace 004` còn thiếu script cho các AC mới cho tới khi QA lưu script.
- Verify with: `node .sdd/scripts/sdd.mjs run test -- packages/shared/src/steps.test.ts`

## Handoff 2026-10-30 16:30 — sửa lỗi IT Round 1 (implementer, fix mode)
- Status: xem `sdd status`   Branch: fix/it-round1 (từ develop @ d1979fa)
- Done this session: BUG-05 (2dc8e8b) A05 của S03 / S04 có nút "Về trang lớp" trỏ về S02 của lớp (003 AC-17.5). IT TC037 Pass.
- Replay 004 (`--workers=1` cho các ca lỗi khi chạy song song): 100/101; TC-077 Fail, cũng Fail ở d1979fa (lỗi có từ trước, thông điệp HV không thuộc lớp theo V19-2).
- Checks: `run lint` ✔ cho apps/packages (11 lỗi chỉ nằm trong script IT chưa commit `combine-module-test/`); `run typecheck` ✔; `run build` ✔; `run test` 1363 passed, 1 failed = `packages/shared/src/api/session.test.ts` (sửa cục bộ chưa commit có từ trước, không thuộc lần sửa này).
- IT (`combine-module-test/IT-001-to-006/run-it.sh`, kết quả trong `.tmp/fix-run/`): A 9/10, B 7/8, C 9/9 (TC019 timeout khi chạy song song, chạy riêng Pass), D 19/20, E 16/16, F 7/7, G 11/11, H 13/14, I 4/4, J 25/25. Còn NG: TC001 / TC047 (màn chưa xây), TC094 (SPEC-01, chờ quyết định), TC016 (script mong đợi khóa ngay, trái 001 AC-12.5 — cần cập nhật script IT).
- Blockers / questions: SPEC-01 (định dạng điểm T14 bài thi "50/100" vs "50 / 100") cần `/sdd-clarify`.
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 004` (nên `--workers=1`), IT `run-it.sh <nhóm> <port>`

## Handoff 2026-10-26 17:35 — /module 004 (implementer)
- Status: 004-lessons-flashcards implementing · 22/22 tasks   Branch: feat/004-lessons-flashcards @ 3d50a06 (branched from
  feat/003-classes: 004 builds on 002/003 code, which is not merged or verified yet)
- Done this session: spec clarified (be823a4); lean plan, tasks, test-cases (105 TC, all 118 ACs and 8 NFRs covered), analysis PASS
  (f09f005); T001 shared step contracts + tests (b95948b); T002 `uploadRequest` + tests (c666cc1); T003 steps module (814918e);
  T010–T019, T030, T031 authoring, uploads, storage, Excel, AI replacement (40fe2ff); T016, T020, T021, T040–T044 S03, S04, T21 (3d50a06).
  - Backend `apps/api/src/modules/steps/` (`@Global`): GV `/api/steps/*` (T07 info, storage, uploads, document preview, Excel template /
    import), HV `/api/learn/*` (step view, signed file links with byte ranges, marks), dev `/api/dev/steps/storage|practice`; binds 002's new
    `STEP_HOOKS` port (prepare / saved / removed / audience / linked sets). Collections `lesson_files` (storage = Σ size), `card_marks`.
  - 002 changes: step save rules (invalid → 422 `INVALID_CONTENT`, published/archived readiness → 422 `NOT_READY` with `issues`), conflict
    `details { currentVersion, updatedAt }`, `sectionReplacedAt.lesson` + 409 `SECTION_REPLACED`, AI approval issues per step/block and the
    004 confirmation (`confirm`), `ItemEditor` hosts 004's `StepBody`, T21 renders `StepPreview`. 003: `ClassAccess.stepsAudience`,
    `LearnClassesService` exported. Files module: lesson media refused to HV by id (+ test).
  - Foundation: `@sat/shared/steps.ts` (+ tests), `uploadRequest` in `lib/api-client.ts` (+ tests), byte ranges in `FileStorage.get` (+ tests),
    7 block icons (+ test), helmet CSP `frame-src` youtube-nocookie, `UPLOAD_MAX_BYTES` default 500 MiB (+ config test). New dependency
    `pdfjs-dist@6.3.289` (web, Apache-2.0, lazy-loaded; reason in plan.md).
  - Checks this session (portable Node 24.22.1): lint ✔, typecheck ✔, `run test` 61 files / 334 passed, build ✔, `run test:e2e` 10 passed.
    API smoke walk on the hermetic server (38 checks, all OK) and a Playwright UI walk: T07 (blocks, pinyin conversion, deck from words,
    T08, publish issue list, save), S03 at 390 px (all block types, PDF pages, no horizontal scroll), S04 (marks, summary, only unknown),
    Tiếp / Về trang bài, T21 preview.
- In progress: —
- Next: `/test-module 004` trong phiên mới (agent QA, Playwright MCP).
- Blockers / questions:
  - Environment: this machine's Node is v20; the repo pins 24 (`.nvmrc`) and the web (jsdom) tests do not start on 20. A portable Node 24
    was used on PATH. Install Node 24 for QA.
  - Spec gaps decided in the plan (for the spec owner, not blocking): YouTube blocks use YouTube's own controls (AC-14.2 is checked on
    uploaded video / audio); a DOCX "page" is a page break of the file, else ~3 000 characters; DOCX / PPTX show their text per page /
    slide, not their layout; video is not transcoded ("Đang xử lý…" is the server check after 100 %). Storage on T08 is shown in the dialog
    header (gap #3 of the clarification). The AC-5.6 message still says "Hãy xóa bớt tệp không dùng…" as written in the spec.
  - Not covered by 004 (other owners): 010 must apply AC-5.6 to its source uploads; files of 005 / 016 are outside the quota; card marks of
    a deleted HV are not purged yet (`STUDENT_LINKS` is bound by 003; a later change should add 004's marks); `npm audit` lists pre-existing
    high findings in Nest / multer / undici (not from pdfjs-dist).
  - The dev `LocalDiskStorage` buffers an upload in memory before writing it (fine for QA; a production storage adapter must stream).
- Verify with: node .sdd/scripts/sdd.mjs run test && node .sdd/scripts/sdd.mjs run test:e2e

## Handoff 2026-10-27 09:50 — /test-module 004 (QA)
- Status: 004-lessons-flashcards implementing · 22/22 tasks   Branch: feat/004-lessons-flashcards @ 37ad27c (code under test)
- Done this session: QA run 2026-10-27-0932 — 101 replayable scripts (`testing/e2e/TC-###.spec.ts` + `helpers.ts`), 94/101 E2E/API Pass,
  4 manual cases with instructions; report `testing/runs/2026-10-27-0932/report.md`; `verification.md` (QA section, Verdict FAIL);
  `sdd trace 004`: no gaps. This QA ran in the same session as the implementation (not an independent QA session).
- In progress: —
- Next: `/module 004` — sửa TC-024, TC-028 (B1: giữ đậm/nghiêng/gạch chân — bỏ `styleWithCSS` hoặc nhận các span định dạng trong
  `sanitizeRichText`), TC-045 (B2: pha "Đang xử lý…" không khóa "Lưu nháp"), TC-067 (B3: T08 chỉ có "Xong"), TC-080 (B5: thao tác tiếp theo
  kiểm tra bước đang xem còn mở không), TC-099 (B6: hiệu năng mở T07 30 bước); TC-077 (B4) chờ agent spec thống nhất 004 AC-13.4 với 003 AC-14.5.
  Sau khi sửa: `/test-module 004` — chạy lại TC-024 TC-028 TC-045 TC-067 TC-077 TC-080 TC-099.
- Blockers / questions: B4 là xung đột spec (004 AC-13.4 vs 003 AC-14.5). `scripts/replay-module-tests.mjs` không lọc được nhiều TC trên Windows
  (`|` qua `shell: true`) — chạy cả module hoặc từng TC.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 004

## Handoff 2026-10-27 11:00 — /module 004 (fix mode)
- Status: 004-lessons-flashcards implementing · 22/22 tasks   Branch: feat/004-lessons-flashcards @ afee525
- Done this session (fixes for QA run 2026-10-27-0932, application code only; scripts and expected results untouched):
  - B1 TC-024, TC-028 (5bb376c): the editor writes `<b>/<i>/<u>/<font>` (no `styleWithCSS`); `sanitizeRichText` also turns
    `font-weight` / `font-style` / `text-decoration` / palette-colour spans (editor, pasted Word / Docs) into b / i / u / colour (+ tests);
    Enter starts a plain line (the browser carried bold into the next line).
  - B2 TC-045 (a160e40): `uploadPhase()` — "Đang xử lý…" keeps "Lưu nháp" enabled, "Xuất bản" / "Lưu thay đổi" stay blocked.
  - B3 TC-067 (fbd8e15): `Dialog`/`Overlay` option `closeButton` (+ test); T08 has only "Xong".
  - B5 TC-080 (68844df): "Trước" / "Tiếp" send `from=<viewed step>`; the API checks it first → "Bước học này hiện không còn khả dụng." + S11.
  - B6 TC-099 (afee525 + toolbar part of 5bb376c): steps off screen skip layout (`content-visibility`), text-editor toolbars built near the
    screen only (DOM 21 k → 16 k elements), web fonts loaded after the page (`lib/fonts.ts`, + tests; index.html no longer blocks on
    Google Fonts), session asked at start, `/assets` scripts and styles sent gzip-compressed (`node:zlib` in `app.ts`, no new
    dependency, + test). T07 30 steps: 1,1–1,6 s (was 2,5 s); S03 cold 4G + CPU 4×: 2,3–2,8 s (was 2,9–3,1 s).
  - Checks (portable Node 24): lint ✔, typecheck ✔, `run test` 62 files / 339 passed, build ✔, `run test:e2e` 10 passed. Full serial replay
    of the 101 scripts: 99 pass; TC-077 fails (B4, below); TC-072 failed once in the full run (download timing) and passes alone.
- In progress: —
- Next: `/test-module 004` — chạy lại TC-024 TC-028 TC-045 TC-067 TC-080 TC-098 TC-099 (và TC-072, TC-077); nên chạy lại cả module.
- Blockers / questions:
  - B4 TC-077 not fixed — spec conflict for the spec agent: 004 AC-13.4 wants A05 "Không tìm thấy nội dung bạn yêu cầu." for an HV
    outside the class; 003 AC-14.5 answers "Bạn không thuộc lớp này hoặc lớp không còn tồn tại" (404 `CLASS_NOT_MEMBER`). Needs one rule.
  - TC-098 (NFR-1) passes now but its p95 of 5 cold loads stays within ~0,2–0,7 s of 3 s on the simulated phone; further gains would need
    smaller bundles or a CDN/brotli in hosting (ADR-0003 pending).
  - Web fonts now arrive after the page has loaded (fallback font shown briefly on the first visit) — design owner to confirm.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 004

## Handoff 2026-10-27 11:10 — /test-module 004 (QA)
- Status: 004-lessons-flashcards implementing · 22/22 tasks   Branch: feat/004-lessons-flashcards @ a04568f (code under test)
- Done this session: QA run 2026-10-27-1057 — all 101 saved scripts (unchanged), serial: 100/101 E2E/API Pass, 4 manual cases with
  instructions; TC-024 and TC-067 also walked by hand with Playwright MCP. B1, B2, B3, B5, B6 fixed (T07 30 steps 1 145 ms; S03 p95 2 667 ms).
  Report `testing/runs/2026-10-27-1057/report.md`; `verification.md` Verdict FAIL (only TC-077); `sdd trace 004`: no gaps. Same session as the
  fixes (not an independent QA session).
- In progress: —
- Next: agent spec — thống nhất 004 AC-13.4 với 003 AC-14.5 (HV ngoài lớp: A05 hay "Bạn không thuộc lớp này…"); sau đó `/module 004` — sửa
  TC-077 nếu spec giữ A05 (hoặc cập nhật test case theo spec mới), rồi `/test-module 004` — chạy lại TC-077.
- Blockers / questions: B4 là xung đột spec, không sửa được bằng code khi chưa có quyết định. Font web nay tải sau khi trang tải xong (chủ thiết kế
  xác nhận).
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 004 TC-077

## Handoff 2026-10-30 21:20 — /test-module 004 (QA)
- Status: 004-lessons-flashcards implementing · 26/26 tasks   Branch: feat/004-005-real-lesson-authoring @ 487b50e (code under test)
- Done this session (independent QA session): run 2026-10-30-2055 — regression of the 101 saved scripts + new / changed cases TC-020,
  TC-106 … TC-120 walked with Playwright MCP and saved as scripts (`testing/e2e/`, helpers extended). 113/116 E2E/API Pass, 4 manual;
  new / changed 15/16. Report `testing/runs/2026-10-30-2055/report.md`; `verification.md` Verdict FAIL; `sdd trace 004`: 123/123, no gaps.
- In progress: —
- Next: `/module 004` — sửa TC-113 (B7: "Chèn bảng" phải chèn 2 hàng × 2 cột — `RichTextEditor.tsx` `insertTable` gọi `tableMarkup([[], []])`
  nên chỉ có 1 cột); sửa kết quả mong đợi TC-026 trong test-cases.md (B8: AC-3.5 nay cho phép bảng — bỏ "bảng" khỏi danh sách bị loại); TC-077 (B4)
  vẫn chờ agent spec thống nhất 004 AC-13.4 / 003 AC-14.5. Sau đó `/test-module 004` — chạy lại TC-113, TC-026 (QA cập nhật script theo test case mới), TC-077.
- Blockers / questions: B4 là xung đột spec. Phát lại 004 với nhiều worker làm TC-023, TC-079, TC-098 hỏng do tải máy (chạy riêng Pass) —
  `scripts/replay-module-tests.mjs` chưa có tùy chọn `--workers=1`. Quan sát (chủ sản phẩm): ảnh bị từ chối trong Bộ ảnh để lại dòng ảnh trống.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 004 TC-113

## Handoff 2026-10-31 14:15 — /test-module 004 (QA)
- Status: 004-lessons-flashcards implementing · 31/31 tasks   Branch: feat/004-005-real-lesson-authoring @ 67b3566 (code under test)
- Done this session (independent QA session): run 2026-10-31-1410 — V23 cases TC-008, TC-053, TC-066, TC-080, TC-083, TC-084, TC-098,
  TC-121 … TC-130 explored with Playwright MCP and saved as scripts (helpers extended: SMOOTH, lpProbe, scrollSettled, expectAtTop…); full serial
  replay of the 126 scripts. 123/126 E2E/API Pass, 4 manual. TC-092 locator scoped to its step (S03 is one page now). `sdd trace 004`: 131/131,
  no gaps. Report `testing/runs/2026-10-31-1410/report.md`; `verification.md` Verdict FAIL.
- In progress: —
- Next: `/module 004` — sửa TC-127 (T21: chọn "Mobile"/"Web" khi trang đang ở đầu phải giữ trang ở đầu, tên Bài thấy được — `use-lesson-scroll.ts`
  đổi bố cục; cần thống nhất với 002 AC-16.9) và TC-098 (cuộn trang 30 bước / 300 khối ≥ 50 khung hình/s ở p95 trên CPU 4× — hiện 15–20; xem việc
  gắn khối ảnh / tài liệu khi cuộn và scroll-spy); sửa test case TC-080 bước 2 (xung đột với 003 AC-17.2: ẩn phần Bài học khi phần Bài tập còn
  hiện thì Bài vẫn mở được → S11 là đúng; muốn kiểm vế S02 thì ẩn cả Bài). Sau đó `/test-module 004` — chạy lại TC-080, TC-098, TC-127.
- Blockers / questions: TC-080 cần chủ test case quyết định (ứng dụng khớp 003 AC-17.2 + 004 AC-13.5). Quan sát (chủ sản phẩm): mục lục ở 390 px
  chỉ cao 44 px trên màn hình cảm ứng (36 px với chuột); chọn "Web" ở đầu trang T21 cuộn cả vùng nội dung GV ~347 px.
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 004 TC-127
- 2026-10-31 T065 ✅ QA fixes of run 2026-10-31-1410 — TC-127: T21 "Web"/"Mobile" at the very top keeps the page at the top (`use-lesson-scroll.ts`, current step held only once scrolled in); TC-098/NFR-1: root cause was the replay config (Playwright trace DOM snapshots on every wheel tick of a 300-block page: 15–20 fps; without: 60 fps, also on the old code), so `playwright.modules.config.ts` traces without snapshots; plus spy does one query per frame and step blocks are memoised. Tried `content-visibility: auto` on steps — dropped: it broke TC-123 / TC-128 and gained nothing. TC-080 precondition changed in test-cases.md (GV hides both sections). — tests: TC-098 3/3 runs 60 fps (open 2.0–2.5 s), TC-127 / 053 / 066 / 122–126 / 128 / 129 replay Pass; lint/typecheck failures only in saved QA scripts, 1 vitest failure only in the user's session.test.ts

## Handoff 2026-10-31 15:15 — /module 004 (fix mode)
- Status: 004-lessons-flashcards implementing · 32/32 tasks   Branch: feat/004-005-real-lesson-authoring
- Done this session: T065 (TC-127, TC-098 fixed in the app / replay config; TC-080 test case precondition changed).
- In progress: —
- Next: `/test-module 004` — chạy lại TC-080 (script cũ còn khẳng định tiền đề cũ: cập nhật theo test case mới), TC-098, TC-127.
- Blockers / questions: TC-098 `jump` (≤ 1 s) depends on whether headless Chromium smooth-scrolls (0.4 s when it jumps, ~2 s when it animates a 13-step distance); the saved script has no SMOOTH flag — QA may want to decide. QA scripts have lint / tsc errors (TC-057 unused READY_SET breaks `typecheck` at the root project).
- Verify with: node .sdd/scripts/sdd.mjs run test:modules -- 004 TC-127

## Handoff 2026-10-31 16:10 — /test-module 004 (QA)
- Status: 004-lessons-flashcards implementing · 32/32 tasks   Branch: feat/004-005-real-lesson-authoring
- Done this session: QA run [2026-10-31-1546](testing/runs/2026-10-31-1546/report.md) — 125/126 E2E/API Pass, 4 Thủ công. TC-080 (new precondition)
  and TC-127 Pass (MCP + replay); full replay 1 worker 124/126 ([1600-replay](testing/runs/2026-10-31-1600-replay/report.md)), TC-055 red on a
  locator only (fixed, solo Pass). Verdict FAIL.
- In progress: —
- Next: `/module 004` — sửa TC-098 (NFR-1 bước 2): chọn mục lục → tên bước ở đầu 2,2–2,6 s ở p95 khi trình duyệt cuộn mượt (cần ≤ 1 s).
  `use-lesson-scroll.ts:103` dùng `root.scrollTo({ top, behavior: 'smooth' })`, hiệu ứng của trình duyệt dài ~2 s cho 13 bước (kể cả không giới
  hạn CPU). Gợi ý: hiệu ứng cuộn tự điều khiển có giới hạn thời gian (vẫn tôn trọng AC-14.15), hoặc chủ sản phẩm đổi NFR-1. 60 khung hình/s và
  mọi chỉ số khác đạt.
- Blockers / questions: TC-098 is measured with smooth scrolling on and Playwright trace off (`test.use({ ...SMOOTH, trace: 'off' })` in the
  script): the replay config's trace, even without DOM snapshots, still halves the measured frame rate (30 vs 60 fps p95).
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 004 TC-098`

- 2026-10-31 T066 ✅ TOC jumps use a capped (400 ms) ease-in-out rAF scroll (`lib/smooth-scroll.ts`, target re-measured every frame, cancelled by wheel/touch/keys/new choice, instant with reduced motion) instead of the browser smooth scroll — tests: web 149/149; TC-098 replay x3 jump 825–868 ms p95, fps 60.

## Handoff 2026-10-31 16:30 — /module 004 (fix TC-098)
- Status: 004-lessons-flashcards implementing · 33/33 tasks   Branch: feat/004-005-real-lesson-authoring
- Done this session: T066 — fixes TC-098 step 2 (NFR-1 jump). Replays: TC-098 x3 Pass (open 2289/2024/2000, jump 858/825/868, fps p95 60), TC-053/123/124/125/127/128 Pass.
- In progress: —
- Next: `/test-module 004` — chạy lại TC-098.
- Blockers / questions: —
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 004 TC-098`

## Handoff 2026-10-31 16:50 — /test-module 004 (QA)
- Status: 004-lessons-flashcards verified · 33/33 tasks   Branch: feat/004-005-real-lesson-authoring
- Done this session: QA run [2026-10-31-1629](testing/runs/2026-10-31-1629/report.md) — 126/126 E2E/API Pass, 4 Thủ công. TC-098 Pass: MCP TOC jump
  477–671 ms (in page, 4G + CPU 4×), script ×3 793–858 ms p95 ([1640-replay-TC-098](testing/runs/2026-10-31-1640-replay-TC-098/report.md)); scroll/TOC
  scripts 13/13 ([1635-replay](testing/runs/2026-10-31-1635-replay/report.md)); other cases keep the 1546 full replay. Verdict PASS.
- In progress: —
- Next: — (manual TC-101, TC-102, TC-103, TC-105 still need a human)
- Blockers / questions: —
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 004`

## Handoff 2026-10-31 — V25 (T067)
- Status: 004-lessons-flashcards implementing · 34/34 tasks   Branch: feat/004-005-real-lesson-authoring
- Done this session: V25 approved by canh. T067 is covered by 002 T043 (c3d4258): a new step and a Nháp step opened with
  "Sửa" are edited in the item dialog with the full step editor (blocks, block actions, "Thêm khối") and only "Lưu nháp" /
  "Lưu thay đổi", "Xuất bản", "Xóa"; the list keeps a collapsed row at its place. Also dd1b14a: "Luyện tập: …" buttons wrap
  (no sideways scroll on S03 / T21 Mobile). test-cases: TC-003, TC-004, TC-005 reworded for the dialog; TC-131, TC-132 added.
- In progress: —
- Next: `/test-module 004` trong phiên mới — TC-003, TC-004, TC-005, TC-131, TC-132 và hồi quy (script nào bấm "Thêm bước học" /
  "Thêm sau" rồi sửa trong khung phải sửa trong hộp thoại hoặc bấm "Đóng" trước — chỉ đổi locator).
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 004`.

## Handoff 2026-12-12 01:50 — /test-module 004 (QA, TC-003 TC-004 TC-005 TC-131 TC-132)
- Status: 004-lessons-flashcards implementing (không đổi) · Branch: feat/024-temple-prayers-and-offerings · HEAD 74ee2757
- Done this session: QA run [2026-12-12-0136](testing/runs/2026-12-12-0136/report.md) — 5/5 Pass qua Playwright MCP (GV 1280 × 800) và phát lại từng
  script ([0141-replay](testing/runs/2026-12-12-0141-replay/report.md), [0142-replay](testing/runs/2026-12-12-0142-replay/report.md)). Script TC-003, TC-004,
  TC-005 viết lại theo hộp thoại soạn mục; TC-131, TC-132 mới. Trace: Gaps None. Verdict (verification.md): FAIL chỉ vì chưa hồi quy toàn bộ sau V25.
- In progress: —
- Next: `/test-module 004` hồi quy toàn bộ (`node .sdd/scripts/sdd.mjs run test:modules -- 004`) — các script cũ bấm "Thêm bước học" / "Thêm sau"
  rồi sửa trong khung có thể phải đổi locator sang hộp thoại. Không có lỗi ứng dụng cần `/module 004` sửa.
- Blockers / questions: TC-131 bước 4 "bước 1 vẫn sửa tại chỗ được" — hộp thoại là modal nên chỉ sửa được bước 1 sau khi đóng; QA ghi Pass theo nghĩa
  "bước 1 giữ trình soạn tại chỗ trong khung" — chủ test case xác nhận.
- Verify with: `node .sdd/scripts/sdd.mjs run test:modules -- 004 TC-131`
