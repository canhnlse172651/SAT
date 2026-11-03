# Analysis — 017-chibi-runner-game-coins-store

<!--
Cross-artifact consistency report (spec.md ↔ plan.md ↔ tasks.md ↔ constitution). Written by the reviewer.
The verdict line is machine-read by the implement gate:
  PASS               no findings above LOW
  PASS_WITH_WARNINGS only MEDIUM/LOW findings
  FAIL               any CRITICAL or HIGH finding — implementation must not start
-->

Verdict: PASS_WITH_WARNINGS
Date: 2026-11-02

Vòng 2 (sau khắc phục). Phạm vi: spec.md (V26-31, 16 REQ / 101 AC / 11 NFR), plan.md, research.md, data-model.md,
contracts/game-api.openapi.yaml, contracts/ports.ts, tasks.md (T001–T055), ADR-0009, ADR-0010; đối chiếu chéo với 011
(plan.md §4.2 – §4.7, §12, tasks.md T007 – T022, ADR-0011, ADR-0012), `docs/steering/decisions.md` V26-29 / V26-31, mã hiện
có (`app/screens.ts` S10 `/hv/ho-so`, `@sat/shared` `ERROR_CODES.RATE_LIMITED` / `INTERNAL`, `layouts/shell-focus.ts`).
Kiểm tra máy: `sdd check 017` → 0 lỗi / 0 cảnh báo; `check-spec-html 017` → 101 AC, 11 NFR khớp; ánh xạ AC → task bằng
script: 101/101 AC có task test + task hiện thực. Khoảng trống trace do chưa có script QA là bình thường trước
`/test-module` và không tính là phát hiện.

## Round 1 → Round 2

| Round 1 | Sev. | Khắc phục (bằng chứng) | Trạng thái |
|---------|------|------------------------|------------|
| F01 | HIGH | Ví giữ `openRuns`; credit xóa run khỏi `openRuns` trong cùng một lần ghi CAS; kết quả được chấp nhận ở trạng thái `settling`, settle lặp lại được (cùng `submissionId`, `settleStuck`); bỏ bộ nhớ `credited` 200 (plan §4.1, data-model §2/§3, ADR-0009, T002, T010, T019) | Đã xử lý — còn một khe đua ở biên 25 h: F26 |
| F02 | MEDIUM | V26-31: AC-12.8 (không gửi đáp án đúng, hệ thống chấm), AC-7.9 (≥ 1,5 s, đo phía server), AC-12.9; `POST …/answers` (plan §4.1, T040, T041); ADR-0010 sửa câu chữ, rủi ro còn lại (script đạt giới hạn ngày sau khi lập bảng đáp án) được ghi rõ và khớp chỉ số §2 | Đã xử lý |
| F03 | MEDIUM | Schema kết quả nới lỏng (≤ 1.000 câu, số nguyên an toàn) → 422 `tooLong` / `tooManyQuestions`; quy tắc outbox theo mã trạng thái (plan §4.2, §8 Interp. 6, contracts, T003, T028) | Đã xử lý — phía `…/answers`: F29 |
| F04 | MEDIUM | Spec §10 thứ tự phát hành (V26-31); plan §4.4, §12, §13; T001 đánh dấu "chờ 012" / "chờ 016" | Đã xử lý — T054 chưa ghi cổng phát hành: F30 |
| F05 | MEDIUM | T049 "needs 011 T013"; mục 3 Cross-module; 011 "017 hand-off map" có "017 T049 waits for T013" | Đã xử lý |
| F06 | LOW | Spec §10 "001 không đổi", "Đã có ở 012 / 016"; plan §4.4 | Đã xử lý |
| F07 | LOW | Replay theo `requestId` trước khi so giá (plan §4.1, data-model §3, contracts, ADR-0009, T037) | Đã xử lý |
| F08 | LOW | Bỏ index toàn cục; hai index có `workspaceId` với consumer nêu rõ (data-model §2, T017) | Đã xử lý |
| F09 | LOW | Bỏ `GAME_RANDOM`, dùng `crypto.randomInt` (plan §3 IV, §4.1, T017) | Đã xử lý |
| F10 | LOW | `ChibiStage` chỉ cho S22 / S24; 011 giữ `FigurePreview`; gộp là việc sau (plan §4.2, §4.3, ports §4, T015) | Đã xử lý |
| F11 | LOW | data-model §1 liệt kê transitions + `WalletState` không phụ thuộc Mongoose, quy ước "server-only" (plan §14) | Đã xử lý |
| F12 | LOW | contracts: 404 + 503 cho purchases, 404 cho `/store`, `/game/transactions` | Đã xử lý |
| F13 | LOW | Dev helper: món `source: 'conversion'`, không dòng sổ cái, trả `setAt`; bất biến đo sau `setAt` (data-model §3, §4, contracts, T013) | Đã xử lý |
| F14 | LOW | NFR-id có trong T016, T026, T041 (NFR-6, NFR-7), T049 (NFR-11), T051 – T053 | Đã xử lý |
| F15 | LOW | AC-7.10 (câu thông báo chính xác); Interpretation 5 ghi "superseded" | Đã xử lý — hành vi ở hộp thoại chạy chậm: F24 |
| F16 | LOW | AC-5.4 "kể cả trong 2 giây…"; plan §4.2 Engine, Interp. 8; T021 | Đã xử lý |
| F17 | LOW | Port tùy chọn `FIGURE_CONVERSION` (ports §5, plan §4.3, §14; 011 plan §4.2, 011 T015) | Đã xử lý — thứ tự task: F25 |
| F18 | LOW | (a) T036 cần 011 T019; (b) T005 → T010, T011; (c) mục 7 ở cả hai tasks.md | Đã xử lý |
| F19 | LOW | T039 thành danh sách kiểm tra 7 mục, ghi từng mục vào Handoff | Đã xử lý |
| F20 | LOW | Script tải commit ở `testing/load/nfr10-load.mjs` kèm lệnh chạy (plan §7, T053) | Đã xử lý |
| F21 | LOW | `type="text"` + `inputMode="numeric"` (plan §4.2, T049) | Đã xử lý |
| F22 | LOW | Không cần sửa (AC chồng nhau, không mâu thuẫn); test-cases dùng chung ca API | Chấp nhận |
| F23 | LOW | Product owner chấp nhận ở spec §8 (V26-31); ADR-0009 Consequences | Chấp nhận |

## Findings

| ID | Severity | Category | Location | Finding | Recommendation |
|----|----------|----------|----------|---------|----------------|
| F24 | MEDIUM | inconsistency | plan.md §4.2 "Start refused"; spec.md §8 (gạch đầu dòng V26-31 "lượt thứ 121"), AC-7.10, AC-12.7; tasks.md T043, T001; contracts `/game/runs` 429 | Với "Chuyển sang Chế độ đơn giản" trên bảng chạy chậm, plan **kết thúc lượt 3D trước** (AC-6.3, gửi kết quả) rồi mới bắt đầu lượt đơn giản, và khi bị 429 thì hiện thông báo trên bảng "Kết thúc lượt". Spec §8 nói thông báo hiện trên "bảng chạy chậm" và "lượt đang chơi không bị ảnh hưởng"; T043 ("keeps the dialog") và mô tả 429 của contracts theo spec. Người hiện thực nhận hai chỉ dẫn trái nhau; theo plan, lượt 3D bị kết thúc dù lượt mới không bắt đầu. | Sửa plan §4.2 (và Interp. 5): khi chọn chuyển, gửi `POST /game/runs` (simple) **trước**, lượt 3D vẫn tạm dừng; 429 → thông báo AC-7.10 trong `SlowDeviceDialog`, HV vẫn chọn được "Tiếp tục chơi"; 201 → kết thúc lượt 3D theo AC-6.3 rồi mở Chế độ đơn giản. T001 ghi ca kiểm thử tương ứng. |
| F25 | MEDIUM | inconsistency | tasks.md T032, "Dependencies", "Cross-module dependencies" mục 6; 011 tasks.md T015, "Dependencies" (critical path); plan.md §4.3 "Order of work" | File token `figure-conversion.port.ts` được tạo ở T032, mà T032 phụ thuộc T019 → T018 → T017 / T012 (và T019 sửa handler `GET /game` của T014). Vì vậy 011 T015 (quà chuyển đổi), rồi T016 – T019, phải chờ gần hết Phase 4 của 017, trái thứ tự plan §4.3 (bước 4 "011 … gifts" trước bước 5 "017 rest"). Đường găng của 011 chỉ ghi "[017 T003, T005, T010, T011, T032]" nên ngắn hơn thực tế. Thêm: thiếu cạnh T014 → T019 trong Dependencies của 017. | Chuyển việc tạo `figure-conversion.port.ts` (token + `FigureConversionApi`, không có logic) sang T011 (hoặc T010); T032 chỉ giữ phần inject `@Optional()` và gọi port. Sửa 011 T015 thành "depends on 017 T011", cập nhật đường găng và mục 6. Thêm "T014 → T019". |
| F26 | MEDIUM | underspecification | data-model.md §3 (Prune, "Why a credit can be neither doubled nor lost", invariant 3); plan.md §4.1 settleStuck / Run start; ADR-0009 "Exactly once, never lost"; tasks.md T002, T019 | Chứng minh "không bao giờ mất" dựa vào hai tiền đề chưa ghi ở đâu. (a) `pruneOpenRuns(now − 25 h, keep = ids đang settling)` dùng tập `keep` đọc **trước**; một kết quả được chấp nhận (`active → settling`) ngay sau lần đọc đó, khi `tooLate` của nó còn hợp lệ theo `now` của request kết quả nhưng đã quá mốc cắt theo `now` (muộn hơn) của `settleStuck`, sẽ bị prune → `applyRunCredit` no-op → `recent` không có → outcome dựng lại `credited = 0` → xu **mất**. (b) Run document có `startedAt` riêng; nếu khác giá trị `startedAt` của mục `openRuns` (vd. đặt sau khi dựng deck, hoặc `now` tính lại ở mỗi lần thử CAS), mốc prune đến trước mốc `tooLate`. Xác suất rất thấp (chỉ quanh mốc 25 h, cùng một HV có hai request song song), nhưng NFR-4 đòi 100 %, và test thuộc tính đơn luồng của T002 không bắt được lỗi này. | Ghi vào data-model §3 / plan §4.1 / ADR-0009: (1) `game_runs.startedAt` = đúng giá trị `startedAt` của mục `openRuns` (tính một lần trước `casUpdate`); (2) mốc prune có biên lớn hơn hẳn cửa sổ chấp nhận (vd. prune ở 26 h, `tooLate` / abandon ở 25 h), hoặc chỉ prune mục có run đọc lại là `rejected` / `abandoned` / không tồn tại; (3) T002 thêm ca xen kẽ "accept ‖ prune" ở biên. |
| F27 | LOW | ambiguity | plan.md §8 Interpretation 4, §4.1 (`tooLate` "> 25 h after the start", abandon sau 25 h); spec.md AC-6.1, AC-6.2, AC-7.6, AC-7.7 | Spec không giới hạn thời gian tạm dừng; AC-7.6 chỉ từ chối khi *thời lượng chạy* > 60 phút; AC-7.7 giữ kết quả 24 giờ kể từ khi lượt kết thúc. Một lượt tạm dừng lâu (khóa máy, thẻ vẫn mở) kết thúc và gửi trong vòng 24 h sau khi kết thúc nhưng quá 25 h kể từ khi bắt đầu sẽ bị plan từ chối (`tooLate` / `abandoned`) — hành vi từ chối không có AC (Hiến chương I). Mốc 25 h giờ còn là cơ sở giới hạn kích thước `openRuns`, nên không thể bỏ âm thầm. | Product owner thêm một dòng §8 qua `/sdd-clarify` (vd. "lượt có kết quả đến quá 25 giờ sau khi bắt đầu không được ghi nhận, như AC-7.6") hoặc chấp nhận tường minh; plan Interp. 4 trích quyết định đó. |
| F28 | LOW | inconsistency | tasks.md T019; plan.md §4.1 "Run result"; contracts `/game/runs/{runId}/result` 404; spec.md AC-13.4 | T019 ghi "not-active / foreign / forged → 422 `RUN_REJECTED`", trong khi plan / contracts trả 404 cho run của HV khác / workspace khác / id sai (AC-13.4, ADR-0006). Giao diện như nhau (outbox bỏ 404 và hiện thông báo AC-7.6) nhưng mã API khác. | Sửa T019: run lạ / không thuộc HV → `notFound()` (scoped + `userId`); 422 chỉ cho not-active / forged. |
| F29 | LOW | inconsistency | tasks.md T041; plan.md §4.2 "Chế độ đơn giản", §8 Interp. 7; contracts `/game/runs/{runId}/answers` | T041 chỉ cho "network / 5xx" → AC-12.9 "Thử lại", "any other 4xx ends the run"; plan cho cả 408 và 429 vào nhánh "Thử lại". 401 / 403 trên `…/answers` chưa được định nghĩa (outbox giữ 401 / 403, còn ở đây chúng rơi vào "kết thúc lượt"). | Đồng bộ T041 với plan (không phản hồi / mạng / 5xx / 408 / 429 → AC-12.9); ghi rõ 401 → handler chung (A01; lượt bỏ dở theo AC-6.7) và 403. |
| F30 | LOW | coverage-gap | tasks.md T054, "Cross-module dependencies" mục 8; spec.md §10 (V26-31); plan.md §12 | Handoff (T054) và mục 8 chỉ ghi "011 + 017 together, 008 V26-29 approved first", thiếu cổng đã quyết định: 017 chỉ `verified` / production **sau khi 012 + 016 được xây dựng** và các ca "chờ 012" / "chờ 016" đạt. | Bổ sung cổng này vào T054 và mục 8. |
| F31 | LOW | inconsistency | 011 tasks.md T014, T015, "Dependencies" (T014 → T015); 011 plan.md §4.2 | (Phía 011, báo cho owner 011.) 011 T014 "calls `ensureConverted` on get / save / items", nhưng `FigureConversion` chỉ được tạo ở T015 (T014 đứng trước T015); T015 đã liệt kê `figure.service.ts` trong files. | Chuyển lời gọi `ensureConverted` từ T014 sang T015 (hoặc đảo thứ tự T014 / T015) trong tasks.md của 011. |

## Coverage

| Requirement | In plan | Test task(s) | Impl task(s) |
|-------------|---------|--------------|--------------|
| REQ-1 Access & entry (AC-1.1 – 1.5) | §4.2, §4.4, §7 | T001, T002, T008 | T003, T009, T014, T016, T024, T039 (AC-1.1 / AC-1.5 "chờ 012" theo §10) |
| REQ-2 Game home S22 (AC-2.1 – 2.6) | §4.1, §4.2, §7 | T001 | T014, T015, T016, T018 |
| REQ-3 Chinese content (AC-3.1 – 3.6) | §4.1, §7 | T001 | T017, T018, T026 |
| REQ-4 3D run (AC-4.1 – 4.7) | §4.2, §7 | T001 | T020, T021, T022, T023, T024 |
| REQ-5 Questions in run (AC-5.1 – 5.6) | §4.2, §7, §8 Interp. 8 | T001 | T020, T021, T022, T026 |
| REQ-6 Pause / end / result (AC-6.1 – 6.7) | §4.2, §7 | T001 | T018, T019, T021, T024, T027, T031, T044 |
| REQ-7 Earning xu (AC-7.1 – 7.10) | §4.1, §4.2, §7, §8 | T001, T002, T006, T029 | T003, T007, T010, T014, T016, T018, T019, T028, T030, T031, T039, T040, T041, T043 (F24, F26, F27) |
| REQ-8 Wallet & history (AC-8.1 – 8.5) | §4.1, §5, §7 | T001, T002 | T003, T010, T014, T016, T019, T031, T033, T035, T036, T045, T046 |
| REQ-9 Store S24 (AC-9.1 – 9.6) | §4.2, §4.3, §7 | T001, T004 | T005, T015, T032, T033, T034 |
| REQ-10 Buying (AC-10.1 – 10.9) | §4.1, §4.2, §7 | T001, T002, T004, T006, T008 | T003, T005, T007, T034, T035, T036, T037, T038 |
| REQ-11 Owned items (AC-11.1 – 11.5) | §4.1, §4.3, §7 | T001, T002 | T003, T010, T011, T032, T035, T039; 011 T014 |
| REQ-12 Simple mode & fallback (AC-12.1 – 12.9) | §4.1, §4.2, §7 | T001, T002 | T003, T015, T016, T018, T019, T040, T041, T042, T043 (F29) |
| REQ-13 Privacy & isolation (AC-13.1 – 13.5) | §7, §9 | T001 | T014, T018, T019, T032, T039, T045 (F28) |
| REQ-14 GV prices T28 (AC-14.1 – 14.6) | §4.1, §4.2, §4.4 | T001, T004 | T005, T047, T048, T049 (lối vào từ T23–T27 "chờ 016") |
| REQ-15 Restore / limits / access (AC-15.1 – 15.6) | §4.1, §4.2, §9 | T001, T008 | T009, T039, T047, T049 |
| REQ-16 Workspace prices for HV (AC-16.1 – 16.3) | §4.1, §7, §8 | T001, T004 | T005, T032, T033, T037, T038, T047, T050 |
| NFR-1 | §7 | T001 | T051 |
| NFR-2 | §7 | T001 | T051 |
| NFR-3 | §7 | T001 | T025, T052 |
| NFR-4 | §7, ADR-0009 | T001, T002, T006 | T007, T013, T019, T028 (F26) |
| NFR-5 | §7, §9 | T001, T002 | T003, T018, T019, T040 |
| NFR-6 | §7 | T001 | T016, T026, T041 |
| NFR-7 | §7 | T001 | T016, T026, T041 |
| NFR-8 | §7 | T001 | T039 |
| NFR-9 | §10 | T001 | T019, T040 |
| NFR-10 | §7 | T001 | T053 |
| NFR-11 | §7 | T001 | T049 |

## Cross-module interface 011 ↔ 017

- `OwnedItems` (`list` theo thứ tự danh mục, `ownedIds`, `grantConversion` idempotent, không ledger) và `GamePurge`: không đổi so với vòng 1, khớp 011 plan §4.2 / data-model / ADR-0012.
- `FIGURE_CONVERSION`: chữ ký `ensureConverted(workspaceId, userId)` khớp giữa 017 ports §5 và 011 plan §4.2; 011 bind trong `ProfileFiguresModule` toàn cục (`useExisting: FigureConversion`), 017 inject `@Optional()` — không vòng module (GameWalletModule không import 011). Thứ tự task: F25, F31.
- Hằng liên kết `STORE_PATH` / `WARDROBE_QUERY` / `WARDROBE_PATH`: một định nghĩa duy nhất trong `store.ts` (T005), giá trị khớp `SCREENS` hiện có (S10 `/hv/ho-so`), được kiểm ở T004 / T008; 011 T018 / T019 import và chờ 017 T005 — nhất quán hai phía.
- Cạnh phụ thuộc: 011 T009 → 017 T004 / T005; 017 T003, T005, T010, T011 → 011 T014; 011 T012 / T013 → 017 T015, T022, T033, T049; 011 T019 → 017 T034, T036; 011 QA cần 017 T009, T013, T032, T033 — ghi ở cả hai tasks.md, không vòng.

## Constitution

- I: Mọi hành vi mới (V26-31) có AC (AC-7.9, AC-7.10, AC-12.8, AC-12.9). Interpretation 6, 7, 9 là chi tiết hiện thực trong phạm vi AC. Mốc 25 h tính từ khi bắt đầu (Interp. 4) chưa có câu chữ trong spec — F27 (LOW).
- II (v2): Module không có test viết tay; foundation viết test trước (T002→T003, T004→T005, T006→T007, T008→T009, T029→T030); T001 viết test-cases.md trước code; các ca "chờ 012 / 016" giữ module ở trạng thái chưa `verified` cho tới khi chạy được. Không vi phạm.
- III: 101/101 AC có task test + hiện thực; trace đủ chỉ sau 012 / 016 theo §10 (đã quyết định).
- IV: Complexity Tracking có 5 sai lệch, đều có lý do, gồm port tùy chọn `FIGURE_CONVERSION` và tài liệu ví nhúng `openRuns` / `startTimes` / `recent`; đã bỏ `GAME_RANDOM` và index toàn cục.
- V: Zod strict với giới hạn lỏng có chủ đích (422 kèm lý do); `@Roles`; `scoped()` + `userId`; một 404; Chế độ đơn giản không lộ đáp án trước khi trả lời, chấm phía server, ≥ 1,5 s đo theo đồng hồ server; giới hạn 120 lượt/giờ chính xác trong lần ghi ví; dev helper chỉ có ở dev / test.
- VI, VII, VIII: Đạt. Log có cấu trúc cho mọi thao tác mới (`game.answer`, `game.run.settled`, `game.run.start.rejected`); chỉ mở rộng (expand-only); phát hành / rollback cùng 011 sau 012 + 016.

## Metrics

- Requirements / acceptance criteria: 16 REQ · 101 AC · 11 NFR
- ACs with test + impl tasks: 101 / 101 (AC-1.1, AC-1.5 và lối vào T28 từ T23–T27 của AC-14.1 được kiểm chứng sau 012 / 016 theo spec §10)
- Findings by severity: CRITICAL 0 · HIGH 0 · MEDIUM 3 (F24 – F26) · LOW 5 (F27 – F31); vòng 1: 21 / 23 đã xử lý, 2 chấp nhận (F22, F23)

## V26-33 rework — Mode: lean — automated coverage check only (2026-11-04)

- `sdd check 017`: ✔ 017-chibi-runner-game-coins-store [approved] — 0 error(s), 0 warning(s)
- test-cases.md: 195 TC (E2E 142 · API 48 · Thủ công 5), every AC covered — 120 / 120 AC have at least one E2E or API case
  (script over the AC column), no row cites a removed AC. Rewritten for V26-33: TC-077 – TC-080, TC-082, TC-083, TC-143,
  TC-163 (AC-9.1 / 9.2 / 9.3 / 9.6 removed → AC-18.x, AC-19.1, AC-20.2) and the wording of TC-084, TC-085, TC-088, TC-123,
  TC-142, TC-144, TC-162; new: TC-166 – TC-195 (AC-16.1, AC-17.1 – AC-21.5, NFR-6, NFR-12 – NFR-14, AC-14.1 API).
- tasks.md: T056 – T062 cover every new or reworded AC of V26-33; every AC of spec.md appears in some task; T051 – T055 run after.
- Earlier findings unchanged. Lean verdict for V26-33: PASS.
