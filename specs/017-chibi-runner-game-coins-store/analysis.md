# Analysis — 017-chibi-runner-game-coins-store

<!--
Cross-artifact consistency report (spec.md ↔ plan.md ↔ tasks.md ↔ constitution). Written by the reviewer.
The verdict line is machine-read by the implement gate:
  PASS               no findings above LOW
  PASS_WITH_WARNINGS only MEDIUM/LOW findings
  FAIL               any CRITICAL or HIGH finding — implementation must not start
-->

Verdict: FAIL
Date: 2026-11-02

Phạm vi: spec.md (tasked, 16 REQ / 97 AC / 11 NFR), plan.md, research.md, data-model.md, contracts/game-api.openapi.yaml,
contracts/ports.ts, tasks.md (T001–T054), ADR-0009, ADR-0010; đối chiếu chéo với 011 (plan.md §4.2 – §4.6, data-model.md,
contracts/chibi-v2.ts, tasks.md T007 – T022, ADR-0011, ADR-0012), 012 / 016 spec, `docs/steering/decisions.md` (V26-25,
V26-28, V26-29) và mã hiện có (`app/screens.ts`, `routes.tsx`, `classes/class-links.ts`, `profile/figures.module.ts`).
Kiểm tra máy: `sdd check 017` → 0 lỗi / 0 cảnh báo; `check-spec-html 017` → 97 AC, 11 NFR khớp. Khoảng trống trace do
chưa có script QA là bình thường trước `/test-module` và không tính là phát hiện.

## Findings

| ID | Severity | Category | Location | Finding | Recommendation |
|----|----------|----------|----------|---------|----------------|
| F01 | HIGH | inconsistency | plan.md §4.1 "Run result"; data-model.md §2 `game_runs` state diagram, §3; ADR-0009 "Exactly once"; tasks.md T019 | Luồng kết quả lượt: **claim `active → ended` trước**, rồi chấm, rồi `applyRunCredit` (CAS, 8 lần), rồi lưu outcome. Nếu CAS cạn lượt (ADR-0009 thừa nhận điều này xảy ra khi HV có nhiều yêu cầu song song, vd. mua ở thiết bị khác) hoặc tiến trình chết giữa claim và credit, lượt đã `ended` nhưng `credit = null`. Lần gửi lại cùng `submissionId` theo plan chỉ "trả outcome đã lưu" (không có), lần gửi khác bị AC-7.6 từ chối → xu của lượt **mất vĩnh viễn**, trái AC-7.1, AC-7.7, NFR-4. ADR-0009 nói "credit re-applied after a crash is a no-op" (ngụ ý có đường áp dụng lại) nhưng plan / data-model không có đường đó. Thêm: bộ nhớ `credited` 200 lượt được gọi là "far above the 24 h window", trong khi giới hạn 120 lượt/giờ cho phép tới 2.880 lượt trong 24 giờ. | Định nghĩa trong plan §4.1 + data-model §2/§3 (và ADR-0009) trước T019: (a) `ended` với `submissionId` trùng và `credit == null` → áp dụng lại `applyRunCredit` (no-op nhờ `credited`) rồi lưu outcome; hoặc (b) credit vào ví trước (key = runId) rồi mới claim run. Thêm trạng thái này vào sơ đồ, vào test transition của T002 và một ca QA-API. Đặt giới hạn `credited` theo cửa sổ (giữ mọi runId trong 25 h) hoặc chứng minh 200 đủ. |
| F02 | MEDIUM | underspecification | spec.md §1, §2 ("Không cày xu bất thường"); plan.md §4.1, §9; ADR-0010; contracts `RunStarted.questions[].correct` | Đáp án đúng được gửi về thiết bị khi bắt đầu lượt, và **Chế độ đơn giản không có giới hạn thời gian nào** (plausibility chỉ có coin/s, ≤ 60 phút, khoảng cách — đều của 3D). Một script dùng cookie HV có thể bắt đầu lượt simple → gửi 10/10 ngay → 50 xu; 6 lượt (vài giây) = 300 xu/ngày, không chơi gì. Lượt 3D cũng cho 300 xu chỉ bằng chờ 150 s và khai `coins = 300`. ADR-0010 khẳng định phần lợi "bounded by the time-based limits" — không đúng với Chế độ đơn giản. Không vi phạm AC đo được (AC-7.5 / NFR-5 được thỏa) nhưng mâu thuẫn mục tiêu §1 và kinh tế hạng "Cao cấp". | Product owner chấp nhận rủi ro còn lại một cách tường minh (spec §8 / §12) **hoặc** thêm quy tắc đo được: thời gian tối thiểu mỗi câu ở Chế độ đơn giản (vd. ≥ 1,5 s/câu → `tooFast`), có thể không gửi `correct` cho Chế độ đơn giản. Sửa câu chữ ADR-0010. |
| F03 | MEDIUM | inconsistency | contracts `RunResultRequest.activeMs` (max 3.600.000), `answers` (maxItems 144), 422 reasons `tooLong` / `tooManyQuestions`; plan.md §4.1, §8; tasks.md T019, T028 | AC-7.6: lượt "dài hơn 60 phút" → không cộng, không đổi kỷ lục, hiển thị "Không ghi nhận được kết quả lượt chơi này."; NFR-9 yêu cầu ghi lý do. Schema `.strict()` chặn ở 3.600.000 ms / 144 câu → **400 VALIDATION_ERROR**: lượt không chuyển `rejected`, không log `game.run.rejected {reason}`, `tooLong` / `tooManyQuestions` không thể đạt tới. Plan §8 chỉ ánh xạ 409/422; cách outbox (T028) xử lý 400/404/422 chưa nêu. | Nới giới hạn schema để plausibility trả 422 với lý do; ghi rõ trong plan §4.2 "Outbox": 2xx / 4xx (trừ 408/429) → xóa mục, mạng / 5xx → thử lại; UI hiện thông điệp AC-7.6 cho mọi 4xx của kết quả. |
| F04 | MEDIUM | coverage-gap | spec.md AC-1.1, AC-1.5, AC-14.1; plan.md §4.4, §13; tasks.md T003, T016, T047, T053; 012 / 016 `status: draft` | AC-1.1 / AC-1.5 (thẻ "Trò chơi" trên S13) chỉ được hiện thực bởi 012, lối vào "Giá Cửa hàng" từ T23–T27 (AC-14.1) bởi 016 — cả hai spec còn `draft`. Không task 017 nào làm ra hành vi đó. Theo Hiến chương II/III, 017 không thể `verified` cho tới khi 012 dựng S13; production cũng không chơi được tới khi 016 bind `SELF_STUDY_VOCABULARY`. Plan chỉ ghi như rủi ro. | Ghi quyết định thứ tự phát hành 012 / 016 / 017 (hoặc chấp nhận verify với AC-1.1 / AC-1.5 "blocked by 012") vào progress.md / decisions.md trước `/test-module 017`; T001 đánh dấu các ca này "chờ 012". |
| F05 | MEDIUM | inconsistency | tasks.md T048, "Cross-module dependencies" mục 3, "Dependencies"; 011 tasks.md T013 / "017 hand-off map"; plan.md §4.3 | T28 hiển thị "hình món" (AC-14.1) bằng `ItemArt` của 011 (T013), nhưng T048 không ghi phụ thuộc, danh sách chéo hai bên chỉ có T015 / T022 / T033, và không có đường nội bộ T033 → T048. | Thêm "Depends on 011 T013 (`ItemArt`)" vào T048, mục 3 của 017 và "017 hand-off map" của 011. |
| F06 | LOW | inconsistency | plan.md §4.4; spec.md §10 ("Cần 001 bổ sung") | Lỗi thời so với V26-29: 016 AC-1.1 đã có "Giá Cửa hàng" (T28); V26-29 quyết định "001 unchanged". | Architect sửa plan §4.4; product-analyst cập nhật §10 (đổi chữ, không đổi AC). |
| F07 | LOW | inconsistency | plan.md §4.1 Purchase; data-model.md §3; tasks.md T037 | Kiểm tra giá chạy trước replay theo `requestId`: lần mua đã thành công, phản hồi mất, GV đổi giá → lần gửi lại nhận "Món này không còn bán hoặc đã đổi giá…" dù đã mua. | Kiểm tra `owned[].requestId` trước, rồi mới so giá. |
| F08 | LOW | inconsistency | data-model.md §2 `game_runs` indexes; plan.md §4.1 | Index `{ status: 1, startedAt: 1 }` (partial `active`) không có `workspaceId` và không có consumer — sweep theo plan chỉ quét lượt của chính HV; quét toàn cục sẽ là truy vấn thô ngoài `scoped()` chưa biện minh. | Bỏ index hoặc mô tả consumer + biện minh. |
| F09 | LOW | underspecification | plan.md §4.1 `GAME_RANDOM` | Seam DI không nêu ai bind khác mặc định (module không có test viết tay) — nguy cơ trừu tượng thừa (IV). | Nêu mục đích hoặc dùng thẳng `crypto.randomInt`. |
| F10 | LOW | duplication | tasks.md T015; plan.md §4.3; 011 plan.md §4.3, tasks T016 | T015 nói `ChibiStage` được 011 dùng lại, nhưng không task 011 nào dùng; 011 giữ `FigurePreview` với cùng logic fallback. | Sửa mô tả T015; ghi việc gộp là việc sau, hoặc để `ChibiStage` bọc `FigurePreview`. |
| F11 | LOW | inconsistency | data-model.md §1 (`game.ts`); plan.md §4.1, §14; structure.md | data-model §1 không liệt kê `applyRunCredit` / `applyPurchase` / `applyConversionGifts` trong `game.ts`, plan thì có; các transition dùng hình dạng tài liệu ví phía server trong gói dùng chung với web (đã biện minh §14). | Đồng bộ data-model; kiểu "state" độc lập Mongoose; tránh web import (đường dẫn con hoặc ghi chú). |
| F12 | LOW | inconsistency | contracts `/store/purchases`, `/store`, `/game/transactions` | Thiếu 503 (CAS cạn — AC-10.9) và 404 (GV) cho purchases; thiếu 404 cho `/store`, `/game/transactions`. | Bổ sung response. |
| F13 | LOW | underspecification | contracts `/dev/game/wallet`; data-model.md §3 invariants 2, 5; plan.md §7 NFR-4 | Dev helper đặt `balance` / `owned` trực tiếp, không nói `source` và dòng sổ cái → bất biến QA dùng cho NFR-4 có thể sai ngay từ tiền điều kiện. | Ghi rõ nguồn của món dev, dòng điều chỉnh số dư, và tính bất biến chỉ trên giao dịch sau tiền điều kiện. |
| F14 | LOW | coverage-gap | tasks.md T016, T026, T040, T048, T050 – T052 | NFR-6, NFR-7, NFR-11 không được task hiện thực nào trích dẫn (chỉ T001); T050 – T052 không ghi NFR-id trong ngoặc. | Thêm NFR-id vào các task liên quan. |
| F15 | LOW | underspecification | plan.md §8 Interpretation 5; spec.md NFR-5 | Thông điệp vượt 120 lượt/giờ do plan tự đặt, không có trong spec (Hiến chương I). | Product owner thêm câu chữ qua `/sdd-clarify`. |
| F16 | LOW | ambiguity | spec.md AC-4.6 vs AC-5.4; plan.md §4.2 Engine | Không rõ cổng sai có trừ mạng trong 2 s miễn va chạm hay không. | Ghi diễn giải vào plan §8 (đề xuất: luôn trừ) và dùng thống nhất trong T021 / test-cases. |
| F17 | LOW | coverage-gap | 011 plan §14 / ADR-0012 "Bad"; 017 plan §4.1 `GET /store`, purchase | `ensureConverted` của 011 chỉ chạy trên route 011; nếu batch khởi động bỏ sót một hàng, S24 bán cho HV món đang mặc — trái 011 AC-19.1. | Chấp nhận rủi ro (ghi ADR-0012) hoặc port mỏng `FIGURE_CONVERSION` do 011 bind, gọi từ `StoreService`. |
| F18 | LOW | inconsistency | tasks.md T036, "Dependencies", "Cross-module dependencies"; 011 tasks.md | (a) T036 không ghi "needs 011 T019"; (b) thiếu T005 → T010 / T011 nội bộ (`OwnedItems` cần `STORE_ITEMS`); (c) QA 011 cần 017 T013 (`/api/dev/game/wallet`), T009 + T033 (S24 cho 011 AC-16.18) — không bên nào liệt kê. | Bổ sung ba cạnh vào tasks.md hai bên. |
| F19 | LOW | underspecification | tasks.md T039 | T039 là "pass" rà soát trên tệp của T014 / T018 / T019 / T032 / T044 và là task hiện thực duy nhất của AC-13.2, AC-13.3 — không có sản phẩm cụ thể. | Đổi thành danh sách kiểm tra cụ thể hoặc chuyển vào từng task route. |
| F20 | LOW | underspecification | plan.md §7 NFR-10; tasks.md T052 | Script tải "not committed" → số liệu không tái lập được. | Lưu script dưới `specs/017-*/testing/load/` kèm lệnh chạy. |
| F21 | LOW | ambiguity | plan.md §4.2 T28; spec.md AC-14.5, §8 | `<input type="number">` không giữ được "abc" / "12,5" như AC-14.5 yêu cầu. | Ghi rõ `type="text"` + `inputMode="numeric"`. |
| F22 | LOW | duplication | spec.md AC-7.8, AC-11.3, AC-15.3; AC-14.2 vs AC-16.1 | AC chồng nhau, không mâu thuẫn. | Giữ nguyên; test-cases dùng chung ca API. |
| F23 | LOW | inconsistency | ADR-0009 Consequences; spec.md AC-16.3 | ADR chấp nhận cửa sổ đua mili-giây cho phép mua ở giá vừa bị đổi — lệch nhẹ AC-16.3. | Ghi chấp nhận vào spec §8 hoặc đưa `version` giá vào điều kiện ghi ví. |

## Coverage

| Requirement | In plan | Test task(s) | Impl task(s) |
|-------------|---------|--------------|--------------|
| REQ-1 Access & entry (AC-1.1 – 1.5) | §4.2, §4.4, §7 | T001, T002, T008 | T003, T009, T014, T016, T024, T039 (S13 thuộc 012 — F04) |
| REQ-2 Game home S22 (AC-2.1 – 2.6) | §4.1, §4.2, §7 | T001 | T014, T015, T016, T018 |
| REQ-3 Chinese content (AC-3.1 – 3.6) | §4.1, §7 | T001 | T017, T018, T026 |
| REQ-4 3D run (AC-4.1 – 4.7) | §4.2, §7 | T001 | T020, T021, T022, T023, T024 |
| REQ-5 Questions in run (AC-5.1 – 5.6) | §4.2, §7 | T001 | T020, T021, T022, T026 |
| REQ-6 Pause / end / result (AC-6.1 – 6.7) | §4.2, §7 | T001 | T018, T019, T021, T024, T027, T031, T043 |
| REQ-7 Earning xu (AC-7.1 – 7.8) | §4.1, §4.2, §7 | T001, T002, T006, T029 | T003, T007, T014, T016, T019, T028, T030, T031, T039, T040 (F01–F03) |
| REQ-8 Wallet & history (AC-8.1 – 8.5) | §4.1, §5, §7 | T001, T002 | T003, T010, T014, T016, T019, T031, T033, T035, T036, T044, T045 |
| REQ-9 Store S24 (AC-9.1 – 9.6) | §4.2, §4.3, §7 | T001, T004 | T005, T015, T032, T033, T034 |
| REQ-10 Buying (AC-10.1 – 10.9) | §4.1, §4.2, §7 | T001, T002, T004, T006 | T003, T005, T007, T034 – T038 (F07) |
| REQ-11 Owned items (AC-11.1 – 11.5) | §4.1, §4.3, §7 | T001, T002 | T003, T010, T011, T032, T035, T039; 011 T014 |
| REQ-12 Simple mode & fallback (AC-12.1 – 12.7) | §4.2, §7 | T001 | T015, T016, T040, T041, T042 |
| REQ-13 Privacy & isolation (AC-13.1 – 13.5) | §9, §7 | T001 | T014, T018, T019, T032, T039, T044 |
| REQ-14 GV prices T28 (AC-14.1 – 14.6) | §4.1, §4.2, §4.4 | T001, T004 | T005, T046, T047, T048 (F04, F05) |
| REQ-15 Restore / limits / access (AC-15.1 – 15.6) | §4.1, §4.2, §9 | T001, T008 | T009, T039, T046, T048 |
| REQ-16 Workspace prices for HV (AC-16.1 – 16.3) | §4.1, §7 | T001, T004 | T005, T032, T033, T037, T038, T046, T049 |
| NFR-1 | §7 | T001 | T050 |
| NFR-2 | §7 | T001 | T050 |
| NFR-3 | §7 | T001 | T025, T051 |
| NFR-4 | §7, ADR-0009 | T001, T002, T006 | T007, T019, T028, T037 (F01) |
| NFR-5 | §7, §9 | T001, T002 | T003, T018, T019, T037, T046 (F02, F03) |
| NFR-6 | §7 | T001 | (ngầm) T026, T040 — F14 |
| NFR-7 | §7 | T001 | (ngầm) T026 — F14 |
| NFR-8 | §7 | T001 | T039 |
| NFR-9 | §10 | T001 | T018, T019, T035, T037, T044, T046 |
| NFR-10 | §7 | T001 | T052 (F20) |
| NFR-11 | §7 | T001 | (ngầm) T048 — F14 |

## Cross-module interface 011 ↔ 017

- `OwnedItems` (`list` theo thứ tự danh mục, `ownedIds`, `grantConversion` idempotent, không ledger): khớp 017 ports.ts / data-model §3 / plan §4.3 với 011 plan §4.2 / data-model §4 / ADR-0012; `source` khớp.
- `GamePurge` nối vào `ClassStudentLinks.onStudentDeleted` cạnh `ProfilePurge` — chuỗi chạy cho mọi HV bị xóa, kể cả HV không có lớp (đã kiểm tra mã). `GameWalletModule` @Global không import 011, không vòng.
- `wornPurchasables(figure: DrawableFigure)` (017 `store.ts`) dùng bởi 011 AC-17.4 / AC-19.1: khớp.
- `STORE_ITEMS` ↔ `chibi.ts` v2: 28 id trùng 28 tùy chọn mua được (011 data-model §2.1); thứ tự tab = `WEARABLE_SLOTS`; 21 / 5.400 xu và 7 / 23.000 xu khớp spec §7 (đã cộng lại); test chéo ở T004 (017) và T008 (011).
- Đường dẫn `/hv/ho-so?hop=nhan-vat` (017 AC-10.3 ↔ 011 AC-16.19) và `/tu-hoc/cua-hang` (011 AC-16.18 ↔ 017 T009): khớp.
- Thứ tự: 011 T009 → 017 T004/T005; 017 T003, T005, T010, T011 → 011 T014 (T017 cần T005); 011 T012 → 017 T015, T022; 011 T013 → 017 T033; 011 T019 → 017 T034, T036 — nhất quán, không vòng. Thiếu: F05, F18.

## Constitution

- I: mọi hành vi trong plan ánh xạ AC; ngoại lệ nhỏ F15.
- II (v2): không test viết tay trong mã module; foundation test-first (T002→T003, T004→T005, T006→T007, T008→T009, T029→T030); T001 viết test-cases.md trước. Không vi phạm.
- III: 97/97 AC có task test + hiện thực; AC-1.1 / AC-1.5 chỉ verify được sau 012 (F04).
- IV: bốn sai lệch đã biện minh trong Complexity Tracking; F08, F09 mức LOW.
- V: Zod strict, `@Roles`, `scoped()` + `userId`, một 404, dev helper chỉ khi `devHelpers`; chống cày xu — F02.
- VI, VII, VIII: đạt; phát hành / rollback cùng 011 ghi ở cả hai plan.

## Metrics

- Requirements / acceptance criteria: 16 REQ · 97 AC · 11 NFR
- ACs with test + impl tasks: 97 / 97 (AC-1.1, AC-1.5 hiện thực ở 012 — F04)
- Findings by severity: CRITICAL 0 · HIGH 1 (F01) · MEDIUM 4 (F02 – F05) · LOW 18 (F06 – F23)
