# Analysis — 011-student-profile

<!--
Cross-artifact consistency report (spec.md ↔ plan.md ↔ tasks.md ↔ constitution). Written by the reviewer.
The verdict line is machine-read by the implement gate:
  PASS               no findings above LOW
  PASS_WITH_WARNINGS only MEDIUM/LOW findings
  FAIL               any CRITICAL or HIGH finding — implementation must not start
-->

Verdict: PASS_WITH_WARNINGS
Date: 2026-11-03

Phạm vi (vòng 2, sau khắc phục): rework V26-25 / V26-28 / V26-31 (REQ-16 – REQ-19, AC-16.1 – AC-16.8, AC-16.11 – AC-16.21,
AC-17.1 – AC-17.10, AC-18.1 – AC-18.5, AC-19.1, AC-19.2, NFR-9 – NFR-11) đối chiếu spec.md (V26-31, approved 2026-11-02),
spec.html, plan.md, research.md, data-model.md, contracts/chibi-v2.ts, contracts/figure-api.openapi.yaml, tasks.md
(T007 – T022), ADR-0011, ADR-0012, docs/steering/decisions.md (V26-31), constitution 2.0.0 và giao diện với 017 (017 plan
§4.1, §4.3, §12; contracts/ports.ts §2, §4, §5; tasks.md "Cross-module dependencies" 1 – 8, đã đánh số lại: T040 mới,
T041 – T055). Bản khắc phục được xét: d0a10f9 (spec V26-31), 030aa9e (plan / data-model / contracts / ADR), aaa5926 (tasks).
REQ-1 – REQ-15 không đổi, kiểm lại ở mức coverage.

Bản trước: analysis vòng 1 (2026-11-02) — **PASS_WITH_WARNINGS** (F1, F4, F5, F6 MEDIUM; F2, F3, F7 – F13 LOW); nay được thay
bằng bản này.

Bằng chứng chạy trong phiên: `node .sdd/scripts/sdd.mjs check 011` → `✔ 011-student-profile [tasked] — 0 error(s), 0
warning(s)`; `node scripts/check-spec-html.mjs 011` → `✓ 011-student-profile: 112 AC, 11 NFR`; `sdd gate implement 011` →
`✔ gate "implement" open`; `sdd trace 011` → mọi AC có task; gap duy nhất là thiếu script QA (`011:AC-…`) — đúng dự kiến
(QA chưa chạy), không tính là finding. `sdd status`: 008 và 006 vẫn `clarified`.

## Round 1 → Round 2

| Vòng 1 | Mức | Khắc phục | Bằng chứng | Kết quả |
|--------|-----|-----------|------------|---------|
| F1 NFR-9 "tới 22 ô" | MEDIUM | Spec V26-31: "tới 28 ô" | spec.md NFR-9; plan §7 NFR-9 (đo với 28 món) | Đã xử lý |
| F2 "22 món" lịch sử, spec.html Key Entities | LOW | Đánh dấu "[thay thế V26-28: 28 món]"; spec.html ghi 28 | spec.md:44, :812; spec.html:945; check-spec-html ✓ | Đã xử lý |
| F3 §8 "chờ Q-3 / Q-5" | LOW | Bỏ ở spec.md và spec.html; `reopened_reason` cập nhật | không còn chuỗi "chờ Q-" trong spec.md / spec.html | Đã xử lý |
| F4 dấu chuyển đổi theo hàng | MEDIUM | Dấu theo mã `figureGiftCode`; chọn `figure` legacy **và** `figureGiftCode ≠ figure`; ADR-0012 Consequences, data-model §5, plan §12 viết lại; quyết định tặng cho mã lưu bởi image cũ | data-model §1, §5; plan §4.2, §12, §14; ADR-0012; research (dùng `$expr`) | Đã xử lý (quyết định sản phẩm đi kèm: N5) |
| F5 quy tắc đồ cầm tay thuộc 008 chưa duyệt | MEDIUM | Thành cổng phát hành (plan §4.5, §12; T012, T021, T022; 017 cross-module mục 8, T054) | 008 vẫn `clarified` | Chấp nhận như cổng phát hành có ghi chép; còn mở cho tới khi 008 V26-29 được duyệt |
| F6 không replay 008 / 006 | MEDIUM | Replay `run test:modules -- 008` / `-- 006` sau T009, sau T012 và trong T022; lỗi chuyển cho chủ module, không sửa script | plan §11, §13; tasks T009, T012, T022; `.sdd/config.json` có `test:modules` | Đã xử lý |
| F7 (a) ports.ts xóa query; (b) thứ tự §4.3; (c) hằng đường dẫn | LOW | (a) ports.ts §4 "KEEPS the query … removes it when the modal closes"; (b) 017 §4.3 ghi bước vẽ chỉ cần (1); (c) `STORE_PATH`, `WARDROBE_QUERY`, `WARDROBE_PATH` ở `store.ts` (017 T005), 011 T018 / T019 import, `routes.test.tsx` kiểm | ports.ts §4; 017 plan §4.3; 017 T005, T008; 011 T018, T019 | Đã xử lý |
| F8 bảng màu trang phục trong "Cơ bản" | LOW | AC-16.11 liệt kê "Màu áo", "Màu quần / váy" hoặc "Màu bộ trang phục" | spec AC-16.11; plan §4.3 BasicChoices; T017 | Đã xử lý |
| F9 màu bị che tính là thay đổi | LOW | AC-16.7 V26-31: màu bị che không tính; `figureEquals` bỏ qua màu bị che, không còn dạng chuẩn | spec AC-16.7, §8; data-model §2.2; chibi-v2.ts; ADR-0011; T008, T016, T018 | Đã xử lý (lưu ý cho QA: N6) |
| F10 mã legacy không đọc được | LOW | `items = []`, vẫn đánh dấu, log `unreadable`; ca QA `z000000000` | data-model §3, §5; plan §8 cách hiểu 6; openapi `unreadable`; T007, T015 | Đã xử lý |
| F11 ngoại lệ tenancy của batch | LOW | Ghi ở plan §9 và §14, giới hạn ở `runBatch()` | plan §9, §14; ADR-0012 | Đã xử lý |
| F12 T009 làm đỏ build | LOW | Bảng §4.7: sửa tối thiểu `figure.service.ts`, giữ `CHIBI_SLOTS` `as const` + `satisfies`; T009 có thêm file đó | plan §4.7; T009; mã hiện tại: nơi gọi duy nhất của `figureRejection` là figure.service.ts:51 | Đã xử lý (vấn đề tương tự nhưng mới ở T014: N2) |
| F13 trùng giảm chuyển động | LOW | NFR-10 dẫn chiếu AC-16.16 | spec NFR-10 | Đã xử lý |

## Findings

| ID | Severity | Category | Location | Finding | Recommendation |
|----|----------|----------|----------|---------|----------------|
| N1 | MEDIUM | inconsistency | plan.md:497-502 (§12 "Order / coupling", "Release gates"), :213 (§4.4); tasks.md T021, T022; ↔ 017 plan.md:576-585 (§12 "Release order"), 017 spec.md:511 (§10 V26-31), decisions.md:126 (V26-31 "017 F04") | Bản sửa V26-31 thêm cho 017 thứ tự phát hành: **017 chỉ `verified` / lên production sau khi 012 và 016 được xây dựng** (cả hai đang `draft`). 011 plan §12 vẫn ghi "011 and 017 are released together (017 plan §12 says the same)" — câu này nay không còn đúng. Cổng phát hành của 011 (plan §12, T021 Handoff, T022 "confirm the release gates") chỉ có 008 V26-29 và hai lượt replay. Vì 011 và 017 bắt buộc phát hành cùng nhau (lưu nhân vật kiểm tra sở hữu qua `OwnedItems`), rework 011 — và mọi thứ cùng nhánh — thực chất cũng chờ 012 + 016. Hệ quả về lịch không được nêu ở 011; release-engineer đọc riêng 011 sẽ thiếu cổng này. | Architect thêm cổng (3) "012 và 016 đã được xây dựng (017 §12, V26-31)" vào 011 plan §12 và §4.4, bỏ cụm "says the same"; task-planner thêm cổng này vào T021 (Handoff) và T022. Nếu muốn phát hành 011 sớm hơn thì phải có quyết định sản phẩm tách 011 khỏi 017 (đổi spec qua /sdd-clarify); không tự quyết ở plan. |
| N2 | LOW | inconsistency | tasks.md:66 (T014), :67 (T015), :86 (thứ tự T014 → T015); plan.md §4.7, §3 (VII) | T014 yêu cầu `FigureService` "calls `ensureConverted(p.workspaceId, p.userId)` on the HV's own `get` / `save` / `items`", nhưng `FigureConversion` (`figure-conversion.ts`) chỉ được tạo ở T015, task chạy **sau** T014. Commit của T014 vì vậy hoặc không biên dịch được, hoặc phải làm luôn một phần việc của T015 (trái "một task = một commit giữ build xanh", Hiến chương VII). T015 cũng đã có `figure.service.ts` trong danh sách file. Đây chính là loại lỗi mà §4.7 sửa cho T009 (F12), nay tái diễn ở T014. | Chuyển việc gọi `ensureConverted` từ T014 sang T015 (T014 chỉ làm kiểm tra sở hữu và `items()`), hoặc đảo thứ tự để `FigureConversion` có trước. |
| N3 | LOW | inconsistency | tasks.md:67 (T015) ↔ plan.md:130-133 (§4.2 `ProfileDevController`), contracts/figure-api.openapi.yaml:107-151, data-model §5 bất biến 3 | Câu trong T015 "dev endpoints `POST /api/dev/profile/figure` and `POST /api/dev/profile/convert-figures` clear the marker and return `figureGiftCode`" gán cho **cả hai** endpoint việc xóa dấu. Theo plan và contract, chỉ `/dev/profile/figure` xóa `figureGiftCode`; `/convert-figures` trả `{ scanned, converted, unreadable, granted }`; `GET /api/dev/profile/:userId` trả `figureGiftCode`. Nếu làm đúng câu chữ, `/convert-figures` sẽ xóa dấu và lần chạy thứ hai không còn `scanned = 0` (bất biến 3, ca QA của T007). Câu "`profile.module.ts` is replaced by `figures.module.ts`" (ý là thay trong danh sách file) có thể bị đọc thành bỏ `ProfileModule`, trong khi plan §4.2 vẫn giữ `FigureService` trong `ProfileModule`. | Viết lại T015: "`POST /api/dev/profile/figure` stores a raw code and clears `figureGiftCode`; `POST /api/dev/profile/convert-figures` runs `runBatch()` and returns the summary; `GET /api/dev/profile/:userId` also returns `figureGiftCode`"; bỏ câu "replaced", chỉ nói `figures.module.ts` được sửa. |
| N4 | LOW | underspecification | tasks.md:85, :86, :90 (Waits for 017, chuỗi T014 → T015 → T016 … T019, đường găng); 017 tasks.md:83 (T032 "Depends on T019"), :138 (mục 6), Dependencies "T019 → T032"; plan.md:227-230 (§4.5) | T015 chờ 017 T032 chỉ để có file token `figure-conversion.port.ts` (một `Symbol` và một interface). Nhưng T032 (API Cửa hàng) phụ thuộc T019 (kết quả lượt chơi) → T018 → T017 của 017. Thêm chuỗi tuyến tính T015 → T016 → T017 → T018 → T019 của 011 — trong khi T016 – T019 (web) không cần `FigureConversion` — toàn bộ phần web của 011 phải chờ API lượt chơi của 017, còn 017 T034 / T036 lại chờ 011 T019. Không có vòng phụ thuộc, nhưng đường găng ghi "[017 T003, T005, T010, T011, T032]" mà không thấy chuỗi bắc cầu T017 – T019 của 017. | 017 tạo `figure-conversion.port.ts` sớm (ví dụ trong T011 — `GameWalletModule` part 2, đã là cạnh "unblocks 011 T014"), rồi 011 T015 chờ task đó; và cho T016 phụ thuộc T014 thay vì T015. Cập nhật đường găng ở cả hai tasks.md. |
| N5 | LOW | ambiguity | plan.md:422-424 (§8 cách hiểu 7), :514-522 (§12 "Roll-forward … gifted"); data-model §5; ADR-0012 (`proposed`) "Legacy codes saved by the previous image are gifted"; decisions.md:126 (V26-31 không nhắc); product.md "Working rules" 5 | Plan quyết định rằng món HV chọn **miễn phí** trên image cũ trong thời gian rollback hay rolling deploy sẽ được tặng ("Quà chuyển đổi", không xu) khi roll-forward, dựa trên cách hiểu AC-19.1 ("WHEN quy tắc … bắt đầu áp dụng" được hiểu thành "bắt đầu áp dụng lại"). Lựa chọn này hợp lý — phương án khác để HV mặc món không sở hữu và mọi lần lưu bị từ chối — và được ghi rõ ở plan, ADR-0012. Tuy vậy đây là quyết định có giá trị kinh tế (món thường / Cao cấp không mất xu) mà spec chưa nói và chưa có trong `decisions.md`. Không vi phạm Hiến chương I vì chỉ xảy ra sau một lần rollback do người vận hành thực hiện và plan đã nêu như cách hiểu. | Product-analyst ghi một dòng vào `docs/steering/decisions.md` (hoặc thêm một edge case §8 qua /sdd-clarify) xác nhận việc tặng sau rollback; release-engineer thêm ghi chú vào runbook rollback (T021 đã nhắc). Duyệt ADR-0012 cùng lúc. |
| N6 | LOW | ambiguity | plan.md:180-182 (§4.3 FigurePreview `data-figure-code` "hidden colours included"), :347-348 (§7 "QA reads … `data-figure` (alt text) and `data-figure-code`"); tasks.md T007 (ca V26-31) ↔ spec AC-16.7, AC-19.2 | Sau một thay đổi chỉ ở màu bị che (ví dụ spec §8 V26-31: bỏ áo dài, "Màu áo" → Hồng, mặc lại), `data-figure-code` của hình xem trước **khác** mã đã lưu, trong khi AC-16.7 yêu cầu "không có thay đổi". Tương tự, mã v1 đã lưu (10 ký tự) khác `data-figure-code` 13 ký tự của cùng nhân vật (AC-19.2). Ca kiểm thử của T007 / QA so `data-figure-code` với mã đã lưu sẽ báo sai. | Ghi rõ trong T007 và plan §7: kiểm "nhân vật không đổi" bằng `data-figure` / `aria-label` (chỉ liệt kê màu nhìn thấy) và trạng thái nút "Lưu" / dòng "Có thay đổi chưa lưu"; `data-figure-code` chỉ dùng để kiểm mã được lưu (AC-17.1). |

<!--
Severity:  CRITICAL · HIGH · MEDIUM · LOW
Category:  coverage-gap · inconsistency · ambiguity · underspecification · duplication · constitution · terminology
-->

### Constitution check (reviewer)

- **I** — Plan không sửa spec. V26-31 được phản ánh đầy đủ (AC-16.7, AC-16.11, NFR-9, NFR-10). Các lựa chọn spec để ngỏ nằm
  ở plan §8 "Interpretations". Quyết định tặng sau rollback cần được ghi nhận ở tầng sản phẩm (N5). Phụ thuộc vào bản 008
  V26-29 chưa duyệt đã thành cổng phát hành (F5, còn mở).
- **II (v2)** — Foundation test-first: T008 → T009 (`chibi.ts`: `figureEquals` bỏ qua màu bị che, mã không đọc được → null),
  T010 → T011 (`profile.ts`, `tokens.css`). Code module (`modules/profile`, `features/{profile,chibi}`) không có test viết
  tay. T007 viết test-cases.md trước code, có ca V26-31 và ca chuyển đổi lại sau rollback. Replay 008 / 006 sau T009, T012
  và trong T022; script đã lưu không bị sửa.
- **III** — Mọi AC có task (trace). 79 AC giữ TC hiện có; 33 AC mới hoặc viết lại qua T007; script QA do QA tạo sau.
- **IV** — Không thêm dependency, collection hay biến môi trường. Bốn sai lệch đều nằm trong Complexity Tracking (§14): batch +
  safety net, dấu theo mã, đọc thô xuyên workspace, trạng thái hộp trên URL.
- **V** — `@Roles('HV')`, `userId` từ phiên, Zod strict + outfit rule + kiểm sở hữu phía server, endpoint dev chỉ khi
  `devHelpers`. Ngoại lệ tenancy đã được biện minh (plan §9, §14).
- **VI** — Log `profile.figure.save | reset | conversion_gift | conversion_batch`, chỉ có id.
- **VII** — Expand-only (`figureGiftCode` tùy chọn); mã cũ không bị ghi lại. Rollback / rolling deploy được bao bởi dấu theo
  mã. T009 có bảng giữ build xanh (§4.7); T014 còn rủi ro build đỏ (N2) — chỉ là rủi ro thứ tự task, chưa phải vi phạm.

Không có finding CRITICAL / HIGH.

### Giao diện 011 ↔ 017 (kiểm cả hai phía, sau đánh số lại 017)

| Điểm | 011 | 017 | Kết quả |
|------|-----|-----|---------|
| `OwnedItems.list / ownedIds / grantConversion` (thứ tự danh mục, idempotent, không xu, không ledger) | data-model §4 – §5, plan §4.2 | ports.ts §2, T011 | Khớp |
| `FIGURE_CONVERSION` / `FigureConversionApi.ensureConverted(ws, userId)` — 011 cung cấp trong `ProfileFiguresModule` toàn cục (`useExisting`), 017 inject `@Optional()` ở `GET /api/store`, `POST /api/store/purchases` | plan §4.2, §12; T015 | ports.ts §5; plan §4.1, §4.3, §14; T032, T035, T037 | Khớp về chữ ký và ngữ nghĩa (không ném lỗi khi thiếu hàng); vị trí file token gây chờ dài: N4 |
| `wornPurchasables`, `STORE_ITEMS` (28 id `<slot>:<option>`, thứ tự, hạng) | data-model §2.1 | data-model §1, T004 / T005 | Khớp |
| Hằng đường dẫn `STORE_PATH`, `WARDROBE_QUERY`, `WARDROBE_PATH` (một định nghĩa, `store.ts`) | plan §4.3, §6; T018, T019 | ports.ts §4; T005, T008 | Khớp (F7 đã xử lý) |
| Query `?hop=nhan-vat` giữ khi hộp mở, bỏ khi đóng | plan §4.3, §8 cách hiểu 4 | ports.ts §4, plan §4.3 | Khớp |
| Global modules, không vòng phụ thuộc (`FigureConversion → OwnedItems`, `StoreService → FIGURE_CONVERSION`) | plan §4.2 | plan §4.1, §14 | Khớp |
| Cạnh task: 017 T004 / T005 ← 011 T009; 011 T014 ← 017 T003, T005, T010, T011; 011 T015 ← 017 T032; 011 T017 / T018 / T019 ← 017 T005; 017 T015, T022, T033 ← 011 T012 / T013; 017 T049 ← 011 T013; 017 T034 / T036 ← 011 T019 | tasks.md Dependencies | tasks.md Cross-module 1 – 8 | Khớp hai phía (số task 017 sau đánh số lại đúng); chuỗi bắc cầu qua T032: N4 |
| Phát hành / rollback cùng nhau | plan §12 | plan §12 (thêm 012 + 016) | **Lệch: N1** |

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
| REQ-16 (AC-16.1 – AC-16.8, AC-16.11 – AC-16.21) | §4.3, §7 Rework + new (AC-16.7 và AC-16.11 theo V26-31) | T007, T008, T010 | T009, T011, T012, T013, T016, T017, T018, T019 |
| REQ-17 (AC-17.1 – AC-17.10) | §4.2, §4.3, §7 Rework + new | T007, T008, T010 | T009, T011, T014, T016, T017, T018, T019 |
| REQ-18 (AC-18.1 – AC-18.5) | §7 Exists + AC-18.5 new | T007, T010 (+ TC sẵn có cho AC-18.2 – AC-18.4) | T003, T005, T011, T014, T019 |
| REQ-19 (AC-19.1, AC-19.2) | §4.2, §7, §12, data-model §5, ADR-0011 / 0012 | T007, T008 | T009, T012, T015, T019 |
| NFR-1 – NFR-8 | §7 NFR table, Exists | test-cases.md | T002, T004, T006 |
| NFR-9 | §7 NFR table (28 ô, khớp spec V26-31) | T007 | T012, T016, T018, T019 |
| NFR-10 | §7 NFR table (giảm chuyển động theo AC-16.16) | T007, T008 | T009, T013, T016, T017, T018, T019 |
| NFR-11 | §7 NFR table | T007 | T014, T015 |

Không task nào làm việc ngoài yêu cầu, trừ quy tắc đồ cầm tay của S09 (thuộc 008, đã thành cổng phát hành — F5). Các phần
`data-fps` / mốc `fg:` phục vụ đo NFR-9, endpoint dev phục vụ QA của REQ-19, còn `ItemArt` được dùng chung cho 017 theo bảng
phân chia §4.4.

## Metrics

- Requirements / acceptance criteria: 19 REQ / 112 AC / 11 NFR (rework: 33 AC mới hoặc viết lại + NFR-9 – NFR-11; V26-31 sửa
  AC-16.7, AC-16.11, NFR-9, NFR-10, không thêm hay bỏ AC).
- ACs with test + impl tasks: 112 / 112 có task implement; 112 / 112 có test case (79 AC giữ TC hiện có trong
  test-cases.md — 97 AC đang được nhắc, trong đó 18 AC sẽ được T007 viết lại — và 33 AC qua T007). Trace chỉ thiếu script
  QA — dự kiến, không tính.
- Findings vòng 1: 13 / 13 đã xử lý (F5 chấp nhận như cổng phát hành còn mở).
- Findings by severity (vòng 2): CRITICAL 0 · HIGH 0 · MEDIUM 1 (N1) · LOW 5 (N2, N3, N4, N5, N6).

## V26-33 rework — Mode: lean — automated coverage check only (2026-11-03)

- `sdd check 011`: ✔ 011-student-profile [approved] — 0 error(s), 0 warning(s)
- test-cases.md: 88 TC (85 E2E / API, 3 Thủ công), every AC covered — 120 / 120 AC have at least one E2E or API case, NFR-1 – NFR-11
  covered (checked by script over the AC column). Rewritten for V26-33: TC-043, TC-044, TC-057 – TC-061, TC-064 – TC-069, TC-071,
  TC-076; new: TC-079 – TC-088 (AC-16.22 – AC-16.29, AC-17.4, AC-19.3, AC-19.4).
- tasks.md: T023 – T028 cover every new or reworded AC of V26-33 (AC-16.4, AC-16.7, AC-16.11, AC-16.22 – AC-16.29, AC-17.1,
  AC-17.4, AC-19.3, AC-19.4, NFR-9, NFR-10); T022 runs last.
- Earlier findings unchanged (N1 MEDIUM, release gate). Lean verdict for V26-33: PASS.
