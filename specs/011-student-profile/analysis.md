# Analysis — 011-student-profile

<!--
Cross-artifact consistency report (spec.md ↔ plan.md ↔ tasks.md ↔ constitution). Written by the reviewer.
The verdict line is machine-read by the implement gate:
  PASS               no findings above LOW
  PASS_WITH_WARNINGS only MEDIUM/LOW findings
  FAIL               any CRITICAL or HIGH finding — implementation must not start
-->

Verdict: PASS_WITH_WARNINGS
Date: 2026-11-02

Phạm vi: rework V26-25 / V26-28 (REQ-16 – REQ-19, AC-16.1 – AC-16.8, AC-16.11 – AC-16.21, AC-17.1 – AC-17.10, AC-18.1 –
AC-18.5, AC-19.1, AC-19.2, NFR-9 – NFR-11) đối chiếu spec.md (approved), plan.md, research.md, data-model.md,
contracts/chibi-v2.ts, contracts/figure-api.openapi.yaml, tasks.md (T007 – T022), ADR-0011, ADR-0012, constitution 2.0.0
và giao diện với 017 (017 plan §4.3, §12, contracts/ports.ts, tasks.md "Cross-module dependencies"). REQ-1 – REQ-15 không
đổi, được kiểm lại ở mức coverage.

Bản trước: analysis 2026-11-01 (bản dựng V26-19, chế độ lean, chỉ kiểm coverage tự động) — **PASS**; nay được thay bằng bản này.

Bằng chứng chạy trong phiên: `node .sdd/scripts/sdd.mjs check 011` → `✔ 011-student-profile [tasked] — 0 error(s), 0 warning(s)`;
`node scripts/check-spec-html.mjs 011` → `✓ 011-student-profile: 112 AC, 11 NFR`; `sdd gate implement 011` → open;
`sdd trace 011` → mọi AC có task; gap duy nhất là thiếu script QA (`011:AC-…`) — đúng dự kiến (QA chưa chạy), không tính là finding.

## Findings

| ID | Severity | Category | Location | Finding | Recommendation |
|----|----------|----------|----------|---------|----------------|
| F1 | MEDIUM | inconsistency | spec.md:401 (NFR-9) ↔ spec.md:428-440 (§7) | NFR-9 đặt điều kiện đo "Trang bị của tôi" **(tới 22 ô)**, trong khi §7 (sau V26-28) có **28 món phải mua** (6 + 4 + 4 + 2 + 8 + 4; data-model §2.1 và 017 data-model §1 cũng là 28). Một HV sở hữu 23 – 28 món nằm ngoài điều kiện của NFR — mục tiêu đo lường thiếu, mâu thuẫn trong chính hợp đồng. Không chặn implement vì plan đo NFR-9 với 28 ô (tập lớn hơn, plan.md:326, :422) và không tự sửa spec (đúng Hiến chương I). | product-analyst sửa NFR-9 thành "tới 28 ô" (qua /sdd-clarify, ghi §12) trước khi QA chạy case NFR-9, để điều kiện kiểm thử khớp spec. |
| F2 | LOW | inconsistency | spec.md:36 (ghi chú V26-25), spec.md:799 (§12 V26-25); spec.html:49, :934, :1178 | "22 món phải mua" đúng tại thời điểm V26-25 (5 + 4 + 4 + 5 + 4) nhưng không được đánh dấu là đã bị V26-28 thay. Nặng hơn ở spec.html: hàng Key Entities (spec.html:934) ghi "Phải mua ở Cửa hàng 017: 22 món còn lại" ngay cạnh bảng con ghi "28 món" — bản xem cho người không khớp spec.md §7. `check-spec-html` không bắt được vì chỉ so AC/NFR. | Thêm chú "[thay thế V26-28: 28 món]" ở hai đoạn lịch sử của spec.md; sửa hàng Key Entities và đoạn tóm tắt của spec.html thành 28, chạy lại `node scripts/check-spec-html.mjs 011`. |
| F3 | LOW | inconsistency | spec.md:546, :558; spec.html:996; frontmatter `reopened_reason` | §8 vẫn ghi "chờ Q-5", "chờ Q-3" dù §11 (spec.md:660-665) đã đóng Q-3 – Q-5 (V26-28); `reopened_reason` còn ghi "open Q-3 … Q-5". | Bỏ "chờ Q-…" ở §8 (cả spec.html) khi sửa F1; `reopened_reason` do CLI quản lý — để nguyên hoặc cập nhật qua CLI ở lần đổi trạng thái kế tiếp. |
| F4 | MEDIUM | inconsistency | ADR-0012 "Consequences" (rolling deploy); data-model.md §5; plan.md §4.2 (`ensureConverted` "converts only a legacy, unmarked code"), §12 Rollback | Dấu `figureGiftAt` là mốc thời gian theo **hàng**, không theo **mã**. Batch chọn `figureGiftAt == null`, safety net chỉ đổi mã legacy **chưa đánh dấu**. Nếu một mã legacy được ghi **sau khi** hàng đã đánh dấu — instance cũ trong rolling deploy (ADR-0012 nêu đúng tình huống này), hoặc rollback rồi roll-forward (lần lưu của image cũ chỉ `$set { figure, figureSavedAt }`, figure.service.ts:63, không xóa `figureGiftAt`) — thì cả safety net lẫn lần boot sau đều **bỏ qua** hàng đó. ADR-0012 khẳng định ngược lại ("the safety net converts it … the next boot converts it in any case"). Hậu quả: HV mặc món không sở hữu → Cửa hàng bán lại món đang mặc; lưới "Trang bị của tôi" không có ô của món đó nên HV không bỏ ra được; mọi lần "Lưu" bị từ chối (AC-17.4) cho tới khi "Đặt lại mặc định". Ngược lại, hàng chưa từng đánh dấu mà lưu mã v1 trong thời gian rollback sẽ được tặng miễn phí mọi món đã chọn khi roll-forward — chưa được ghi nhận là chấp nhận. Không vi phạm Hiến chương VII (rollback vẫn chạy, không mất dữ liệu), nhưng thiết kế không đúng với lời hứa của ADR. | Trước T015: đánh dấu theo mã (ví dụ `figureGiftCode` = mã đã chuyển đổi; chọn `figure` legacy **và** `figureGiftCode ≠ figure`), hoặc cho batch / `ensureConverted` xử lý **mọi** mã legacy (grantConversion đã idempotent). Sửa câu Consequences của ADR-0012, data-model §5 và plan §12 (nêu rõ lần lưu trên image cũ và quyết định về quà cho các lần lưu đó). |
| F5 | MEDIUM | inconsistency | plan.md:165, :191-193; tasks.md T012; specs/008-scoring-leaderboard/spec.md:5 (`status: clarified`), V26-29 | T012 cài vào `features/chibi/figure.ts` (dùng chung với S09 của 008) quy tắc **không vẽ Cờ / Thanh kiếm / Tấm bằng trong tư thế `champion` / `clap`**. Quy tắc này chỉ có ở §8 của 008 theo V26-29 — bản sửa 008 chưa được duyệt; spec 011 (§8, §10) giao quyết định này cho 008. Việc vẽ màu da / bộ trang phục trên S09 có căn cứ ở AC đã duyệt của 011 (AC-17.1, AC-19.1, AC-19.2), riêng quy tắc hai tay thì chưa (Hiến chương I). Chưa phải vi phạm vì chưa phát hành. | Ghi vào T012 / T021 (và 017 plan §12) điều kiện: 008 V26-29 phải được duyệt trước khi phát hành 011 + 017; nếu 008 đổi quyết định, T012 đổi theo. |
| F6 | MEDIUM | coverage-gap | tasks.md T022; plan.md §11, §13 | T009 (decode v2, `drawableOf`) và T012 (`figure.ts`, `preview-scene.ts`) đổi mã vẽ dùng chung mà S09 (008) và S08 (006) đang dùng; cả hai module đã có script QA đã lưu (`specs/008-*/testing/e2e/`, `specs/006-*/testing/e2e/`). T022 chỉ chạy `sdd ci --e2e`, mà `ci` = lint → typecheck → test → build (+ test:e2e), **không** replay script module (.sdd/scripts/lib/runner.mjs:6). Không task nào chứng minh S09 / S08 vẫn đạt sau thay đổi (Hiến chương II). | Thêm vào T022: `node .sdd/scripts/sdd.mjs run test:modules -- 008` và `… -- 006`; lỗi → báo chủ module, không sửa script. |
| F7 | LOW | inconsistency | 017 contracts/ports.ts:83-84; 011 plan.md §4.3, §8 (Interpretation 4), §14; 017 plan.md:176-177 ↔ 011 plan.md:184-187, tasks.md:57 | (a) ports.ts ghi 011 mở hộp khi có `?hop=nhan-vat` "**and removes it from the URL**", còn plan 011 giữ query làm trạng thái mở của hộp và chỉ bỏ khi đóng (để Back đóng hộp — AC-17.6). (b) Thứ tự 017 §4.3 xếp phần vẽ của 011 ở bước (4) sau `GameWalletModule`; 011 cho T012 / T013 chạy song song với bước (2) – (3) — tương thích về phụ thuộc thực, chỉ lệch câu chữ. (c) `WARDROBE_PATH` / `STORE_PATH` chỉ tồn tại trong tài liệu contract; không task nào tạo một định nghĩa chung, hai module sẽ tự viết cứng chuỗi. | Sửa câu ở ports.ts thành "keeps it while the modal is open, removes it on close"; ghi ở 017 §4.3 rằng bước vẽ chỉ cần (1). Đặt hai đường dẫn một lần (tra `SCREENS` S10 / S24 + hằng `?hop=nhan-vat` trong `@sat/shared`) và dùng ở 011 T018 / T019 và 017 T034 / T036. |
| F8 | LOW | ambiguity | spec.md:347 (AC-16.11) ↔ spec.md:340 (AC-16.5); plan.md §8 Interpretation 2 | AC-16.11 liệt kê nội dung phần "Cơ bản" (Nhân vật gốc, Màu da, Tóc, Màu tóc) mà không có bảng màu áo / quần / váy / bộ trang phục, trong khi AC-16.5 bắt buộc chúng có trong hộp và §8 (spec.md:545-546) ngụ ý đổi được khi chưa có món. Plan đặt "Màu trang phục" vào "Cơ bản" — hợp lý, nhưng QA có thể đọc AC-16.11 như danh sách đóng. | Khi sửa F1, bổ sung vị trí bảng màu trang phục vào AC-16.11 (hoặc ghi giả định ở §12). |
| F9 | LOW | ambiguity | data-model.md §2.2, §2.4; plan.md §14; spec AC-16.7 | Dạng chuẩn chỉ chuẩn hóa `outfitColor`. `topColor` / `bottomColor` ẩn dưới bộ trang phục vẫn được so bởi `figureEquals`: nhân vật đã lưu mặc Áo dài (áo ẩn màu Xanh dương) → bỏ áo dài, đổi màu áo sang Hồng, mặc lại áo dài → hình xem trước và văn bản thay thế giống hệt nhân vật đã lưu nhưng "Có thay đổi chưa lưu" vẫn hiện và "Lưu" bật. AC-16.7 không nói thuộc tính ẩn có tính là "khác" hay không. | Ghi quyết định vào plan §8 (chấp nhận, vì màu ẩn sẽ hiện lại khi bỏ bộ) hoặc so sánh bỏ qua màu áo / quần khi đang mặc bộ; thêm một case cho T007. |
| F10 | LOW | underspecification | data-model.md §5; 017 contracts/ports.ts:61-62 | Thuật toán chuyển đổi gọi `wornPurchasables(decodeFigure(row.figure))`, nhưng `decodeFigure` trả `null` cho mã 10 ký tự có chỉ số ngoài phạm vi; hành vi (bỏ qua, đánh dấu với 0 món, hay để lại) không được nêu, trong khi `grantConversion` ném lỗi với id lạ. | Ghi rõ: `null` → `items = []`, vẫn đánh dấu, log `result: 'unreadable'`. |
| F11 | LOW | underspecification | plan.md §4.2, §9, §14; data-model.md §5; tech.md (Workspace isolation) | Batch đọc `profiles` (collection có `workspaceId`) trên mọi workspace bằng model thô, ngoài `scoped()`. Lý do có trong ADR-0012 nhưng plan §9 / §14 không ghi ngoại lệ tenancy này như tech.md yêu cầu ("justified in the plan"). | Thêm một dòng vào plan §9 (và §14) cho ngoại lệ, giới hạn ở `FigureConversion.runBatch()`. |
| F12 | LOW | inconsistency | tasks.md T009 (files: chibi.ts, index.ts); contracts/chibi-v2.ts:78; apps/api/src/modules/profile/figure.service.ts:51-55; apps/web/src/features/profile/FigureSection.tsx:20, :195-202 | T009 đổi kiểu trả về của `figureRejection` (chuỗi → `{ group, reason }`), thêm slot `outfit` vào `CHIBI_SLOTS` và trường bắt buộc `skin` / `outfit` / `outfitColor` — đều đang được code V26-19 dùng. Danh sách file của T009 không gồm các nơi gọi, nên commit có thể làm typecheck đỏ hoặc để trạng thái trung gian sai (lỗi 400 có `details.group` là object; trình chỉnh sửa V26-19 cho chọn miễn phí "Bộ trang phục" và các món mới cho tới T019). Hiến chương VII: mỗi task một commit giữ build xanh. | Cho T009 sửa tối thiểu các nơi gọi (figure.service.ts, FigureSection.tsx, FigurePreview.tsx, figure-store.ts) hoặc ghi rõ cách giữ tương thích; nhánh không phát hành trước T019 (plan §12). |
| F13 | LOW | duplication | spec.md:352 (AC-16.16) ↔ spec.md:402 (NFR-10) | Cùng yêu cầu "giảm chuyển động → nhân vật đứng yên" ở cả AC-16.16 và NFR-10. Không mâu thuẫn. | NFR-10 dẫn chiếu AC-16.16 khi product-analyst sửa F1. |

<!--
Severity:  CRITICAL · HIGH · MEDIUM · LOW
Category:  coverage-gap · inconsistency · ambiguity · underspecification · duplication · constitution · terminology
-->

### Constitution check (reviewer)

- **I** — Plan không sửa spec; lựa chọn spec để ngỏ ghi ở plan §8 "Interpretations"; số liệu cũ được báo, không tự sửa.
  Phụ thuộc bản 008 chưa duyệt: F5.
- **II (v2)** — Foundation test-first: T008 → T009 (`chibi.ts`), T010 → T011 (`profile.ts`, `styles/tokens.css`). Code module
  (`modules/profile`, `features/{profile,chibi}`) không có test viết tay (không có file `*.test.*` trong các thư mục đó). T007 viết
  test-cases.md trước code cho 33 AC mới / viết lại; AC-18.2 – AC-18.4 giữ TC cũ. Thiếu replay 008 / 006: F6.
- **III** — Mọi AC → task (trace); TC → script do QA tạo sau.
- **IV** — Không thêm dependency, collection hay biến môi trường; ba sai lệch nằm trong Complexity Tracking.
- **V** — `@Roles('HV')`, `userId` từ phiên, Zod strict + outfit rule + kiểm sở hữu phía server, endpoint dev chỉ khi `devHelpers`.
  Ngoại lệ tenancy của batch: F11.
- **VII** — Expand-only (`figureGiftAt` tùy chọn), mã cũ không bị ghi lại và đọc mãi mãi (ADR-0011). Mã v2 hiện mặc định trên
  image cũ khi rollback: ADR-0011 chấp nhận rõ, không mất dữ liệu — không coi là vi phạm. Lỗ hổng đánh dấu sau rollback /
  rolling deploy: F4.

Không có finding CRITICAL / HIGH.

### Giao diện 011 ↔ 017 (kiểm cả hai phía)

| Điểm | 011 | 017 | Kết quả |
|------|-----|-----|---------|
| `OwnedItems.list / ownedIds / grantConversion` (chữ ký, thứ tự danh mục, idempotent, không xu, không ledger) | data-model §4 – §5, plan §4.2 | contracts/ports.ts §2, tasks T011 | Khớp |
| `wornPurchasables`, `STORE_ITEMS` (thứ tự = §7, hạng, 28 id `<slot>:<option>`) | data-model §2.1 dùng đúng id 017 đề xuất | data-model §1, tasks T004 / T005 | Khớp |
| Global `GameWalletModule`, không vòng phụ thuộc | plan §4.2 | plan §4.1 | Khớp |
| `?hop=nhan-vat`, `/tu-hoc/cua-hang` | plan §4.3, §6 | ports.ts §4, T034 / T036 | Khớp đường dẫn; lệch câu chữ: F7 |
| Thứ tự / phụ thuộc task | T014 chờ 017 T003, T005, T010, T011; T017 chờ T005; 017 T004 / T005 chờ T009; 017 T015 / T022 / T033 chờ T012 / T013; 017 T034 / T036 chờ T019 | tasks "Cross-module dependencies" 1 – 5 | Khớp (F7b chỉ là câu chữ) |
| Phát hành / rollback cùng nhau | plan §12 | plan §12 | Khớp |

## Coverage

| Requirement | In plan | Test task(s) | Impl task(s) |
|-------------|---------|--------------|--------------|
| REQ-1 (AC-1.1 – AC-1.6) | §7 Exists | test-cases.md (TC sẵn có) | T002 |
| REQ-2 (AC-2.1 – AC-2.5) | §7 Exists | test-cases.md | T002 |
| REQ-3 (AC-3.1 – AC-3.4) | §7 Exists | test-cases.md | T002 |
| REQ-4 (AC-4.1 – AC-4.5) | §7 Exists | test-cases.md | T002 |
| REQ-5 (AC-5.1 – AC-5.6) | §7 Exists | test-cases.md | T004 |
| REQ-6 (AC-6.1 – AC-6.6) | §7 Exists | test-cases.md | T004 |
| REQ-7 (AC-7.1 – AC-7.4) | §7 Exists | test-cases.md, T001 (initials, foundation) | T004 |
| REQ-8 (AC-8.1 – AC-8.6) | §7 Exists | test-cases.md | T005 |
| REQ-9 (AC-9.1 – AC-9.5) | §7 Exists | test-cases.md | T005 |
| REQ-10 (AC-10.1 – AC-10.6) | §7 Exists | test-cases.md | T005 |
| REQ-11 (AC-11.1 – AC-11.6) | §7 Exists | test-cases.md | T005 |
| REQ-12 (AC-12.1 – AC-12.3) | §7 Exists (phần T15 chờ 009) | test-cases.md | T006 |
| REQ-13 (AC-13.1 – AC-13.4) | §7 Exists | test-cases.md | T006 |
| REQ-14 (AC-14.1 – AC-14.6) | §7 Exists | test-cases.md | T004 |
| REQ-15 (AC-15.1 – AC-15.4) | §7 Exists | test-cases.md | T002 |
| REQ-16 (AC-16.1 – AC-16.8, AC-16.11 – AC-16.21) | §4.3, §7 Rework + new | T007, T008, T010 | T009, T011, T012, T013, T016, T017, T018, T019 |
| REQ-17 (AC-17.1 – AC-17.10) | §4.2, §4.3, §7 Rework + new | T007, T008, T010 | T009, T011, T014, T016, T017, T018, T019 |
| REQ-18 (AC-18.1 – AC-18.5) | §7 Exists + AC-18.5 new | T007, T010 (+ TC sẵn có cho AC-18.2 – AC-18.4) | T003, T005, T011, T014, T019 |
| REQ-19 (AC-19.1, AC-19.2) | §4.2, §7, data-model §5, ADR-0011 / 0012 | T007, T008 | T009, T012, T015, T019 |
| NFR-1 – NFR-8 | §7 NFR table, Exists | test-cases.md | T002, T004, T006 |
| NFR-9 | §7 NFR table (đo với 28 ô — F1) | T007 | T012, T016, T018, T019 |
| NFR-10 | §7 NFR table | T007, T008 | T009, T013, T016, T017, T018, T019 |
| NFR-11 | §7 NFR table | T007 | T014, T015 |

Không task nào làm việc ngoài yêu cầu, trừ quy tắc đồ cầm tay của S09 (thuộc 008, F5); `data-fps` / mốc `fg:` phục vụ đo
NFR-9; endpoint dev phục vụ QA của REQ-19; `ItemArt` dùng chung cho 017 theo bảng phân chia §4.4.

## Metrics

- Requirements / acceptance criteria: 19 REQ / 112 AC / 11 NFR (rework: 33 AC mới hoặc viết lại + NFR-9 – NFR-11).
- ACs with test + impl tasks: 112 / 112 có task implement; 112 / 112 có test case (79 AC giữ TC hiện có trong test-cases.md,
  33 AC qua T007); trace chỉ thiếu script QA — dự kiến, không tính.
- Findings by severity: CRITICAL 0 · HIGH 0 · MEDIUM 4 (F1, F4, F5, F6) · LOW 9 (F2, F3, F7, F8, F9, F10, F11, F12, F13).
