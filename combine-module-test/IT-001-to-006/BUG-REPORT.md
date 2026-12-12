# Bug report — IT Round 1 (SAT 001–006 + 008, `develop` @ `d1979fa`, 30/10/2026)

Dành cho agent sửa lỗi. Mỗi bug tự đủ thông tin: spec bị vi phạm, cách tái hiện, nguyên nhân gốc đã xác minh trong code,
hướng sửa và cách kiểm lại. Thống kê đầy đủ: [test-results/TEST-REPORT.md](test-results/TEST-REPORT.md).

## Quy tắc khi sửa (theo CLAUDE.md / constitution)

- Spec (`specs/NNN-*/spec.md`) là nguồn sự thật. Không sửa spec, `test-cases.md`, script QA module
  (`specs/NNN-*/testing/e2e/`) hay script IT (`combine-module-test/IT-001-to-006/e2e/`) để làm test xanh.
- Một bug = một commit Conventional Commits theo module sở hữu code, ví dụ `fix(005): BUG-01 S05 refusal redirects`.
- Kiểm bằng toolchain: `node .sdd/scripts/sdd.mjs run lint|typecheck|test|build`, rồi chạy lại script QA của module
  (`node .sdd/scripts/sdd.mjs run test:modules -- NNN`) và các TC IT liên quan.
- Cần Node 24 (`.nvmrc`). Máy này mặc định Node 20.
- Chạy lại TC IT (Git Bash, ở gốc repo, sau `run build`):
  `NODE24_DIR=<thư mục node 24> combine-module-test/IT-001-to-006/run-it.sh <IT-X> <port> "TC0xx\b"`.
  Mỗi lần chạy dựng một server riêng: MongoDB in-memory, seed GV `lan@sat.dev` / `LanHSK2026`, HV `hv1…hv3@sat.dev` / `HocVien2026`.

## Tổng quan

| ID | Mức độ | Module sửa | TC NG | Tóm tắt |
|---|---|---|---|---|
| BUG-01 | High | 005 (web) | TC014, TC039, TC062, TC079 | S05: lỗi từ chối khi bắt đầu, lưu hoặc nộp không điều hướng về S01/S11 |
| BUG-02 | Critical | 006 (api) | TC077, TC078 | Lượt thi quá giờ chưa settle không chặn xóa HV/lớp → mất bài làm |
| BUG-03 | High | 006 (api) | TC109 | Không thể gỡ lớp khỏi bài thi một khi đề đã khóa |
| BUG-04 | Medium | 001 + 008 (api) | TC112 | HV "Đang gửi email" lúc hết hạn không bị tính 0 cho bộ quá hạn |
| BUG-05 | Low | 004 (web) | TC037 | A05 của S03/S04 quay về S01 thay vì S02 của lớp |
| BUG-06 | Low | 002/004 (web) | TC064 | T07 không làm mới "Bài tập luyện tập" sau khi lưu liên kết bộ ↔ bước |
| BUG-07 | Medium | 001 (web) | TC074 (TC016 cũng đi qua) | "Khóa tài khoản" từ thông báo "không thể xóa" khóa ngay, bỏ qua hộp thoại xác nhận |
| BUG-08 | Low | 006 (api) | — (phát hiện phụ) | Settle dùng `createdAt` (giờ thật) thay vì Clock khi xét thành viên tại Giờ đóng |
| SPEC-01 | — | spec 005/006 | TC094 | Cần chốt định dạng điểm T14 cho bài thi — **không sửa code** |

Hai case NG còn lại là màn chưa được xây, ngoài phạm vi sửa: TC001 (T23, module 016) và TC047 (T15, module 009).

---

## BUG-01 — S05 không điều hướng khi lượt làm bị từ chối (005, web) · High

**Spec bị vi phạm**
- 003 AC-18.2: khi HV lưu hoặc nộp bài thuộc phần vừa bị ẩn, hệ thống phải từ chối, hiển thị "Bài tập này hiện không khả dụng. Câu trả lời đã lưu của bạn được giữ lại." **và đưa HV về S11 của Bài, hoặc về S02 nếu Bài không còn hiển thị**.
- 005 AC-21.9 + 003 AC-14.5 (quyết định V19-2): HV không còn là thành viên lớp → "Bạn không thuộc lớp này hoặc lớp không còn tồn tại" **và về S01**.

**Tái hiện (TC079)**
1. hv1 là thành viên "Lớp A"; bộ "Bộ 1" đã có hạn nộp. hv1 mở S05 (`/hv/lop/<lớp>/bai-tap/<bộ>`), bấm "Bắt đầu làm" và chọn một đáp án.
2. Ở trình duyệt khác, GV mở T04 tab Học viên và chọn "Gỡ khỏi lớp: Học viên Một".
3. hv1 chọn đáp án câu tiếp theo (autosave chạy).
- **Thực tế:** khung cảnh báo "Bạn không thuộc lớp này…" hiện ngay trong S05; tiêu đề bộ và câu hỏi vẫn hiển thị.
- **Mong đợi:** toast cảnh báo và chuyển về S01 `/hv`.
- TC014: tương tự nhưng HV bấm "Bắt đầu làm" sau khi đã bị gỡ.
- TC039/TC062: GV bật "Ẩn với lớp: Bài tập của <Bài>" ở T04 tab Nội dung → thông báo đúng, nhưng HV vẫn ở S05 (mong đợi về S11).

**Nguyên nhân gốc (đã xác minh)**
- [apps/web/src/features/exercises/exercise-store.ts:144](../../apps/web/src/features/exercises/exercise-store.ts#L144) (`start`), `:188` (autosave `flush`) và `:205` (`submit`) đều chỉ làm `set({ refusal: err })`.
- [apps/web/src/features/exercises/ExercisePage.tsx:58](../../apps/web/src/features/exercises/ExercisePage.tsx#L58) gọi `useHvRefusal(error)`. Hook này chỉ nhận `error` của lần tải trang, nên lỗi nằm trong `refusal` không bao giờ đến nó. `refusal` chỉ được vẽ thành khung `role="alert"` ở `:97`.
- `useHvRefusal` ([apps/web/src/features/classes/use-hv-refusal.ts](../../apps/web/src/features/classes/use-hv-refusal.ts)) chỉ xử lý `CLASS_NOT_MEMBER` → toast rồi về `/hv`. Không có nhánh nào cho `WORK_UNAVAILABLE` (`packages/shared/src/classes.ts:94`).

**Hướng sửa**
- Trong `ExercisePage`, cho `refusal` đi qua cùng cơ chế điều hướng:
  - `CLASS_NOT_MEMBER` → `useHvRefusal(refusal)`, tức là toast rồi về S01.
  - `WORK_UNAVAILABLE` (phần bị ẩn, bộ bị lưu trữ) → toast với `refusal.message` rồi `navigate(myLessonPath(classId, lessonId) + '?tab=bai-tap', { replace: true })`. Nếu Bài không còn hiển thị thì S11 sẽ trả A05/404 → khi đó về `myClassPath(classId)` (S02), đúng vế "hoặc về S02" của AC-18.2. Lấy `lessonId` từ `view`.
- Giữ nguyên các mã khác vẫn hiện tại chỗ: `ALREADY_SUBMITTED` kèm link "Xem lại bài làm", hết hạn, …
- Câu trả lời đã lưu phải còn nguyên: TC039/TC062 kiểm "Tiếp tục làm" thấy lại câu cũ sau khi phần được hiện lại.

**Kiểm lại:** IT `IT-B TC014`, `IT-D TC039`, `IT-E TC062`, `IT-G TC079`; module `test:modules -- 005` (TC-130 của 005 phải chuyển Pass) và `-- 003`.

---

## BUG-02 — Lượt thi quá giờ chưa settle không được coi là bài nộp khi xóa HV/lớp (006, api) · Critical

**Spec bị vi phạm**
- 001 AC-13.3: HV đã có Bài nộp thì không xóa được. Bài thi đã nộp, kể cả nộp tự động, tính là Bài nộp (đã chốt ở 006 §10).
- 003 AC-11.3: lớp đã có bài nộp thì không xóa được ("Không thể xóa lớp đã có bài nộp của học viên.").
- 006 AC-12.1: hết thời lượng thì bài thi được nộp tự động.
- Hậu quả: mất dữ liệu học tập, trái nguyên tắc "Never lose learning data".

**Tái hiện (TC077)**
1. Bài thi giao "Lớp G", Giờ mở 09:00, thời lượng 30 phút. hv "Hồ Tâm" bắt đầu lúc 09:00:30, trả lời 1 câu rồi đóng trình duyệt.
2. `POST /api/dev/clock` tới 09:31. Không ai mở T10/T16/S07/S08, nên chưa có gì gọi settle.
3. GV ở T11 chọn "Xóa Hồ Tâm" rồi "Xóa".
- **Thực tế:** "Đã xóa học viên Hồ Tâm."; T16 không còn dòng của Hồ Tâm, lượt thi và câu trả lời mất hẳn.
- **Mong đợi:** từ chối với "Học viên đã có bài nộp nên không thể xóa…"; T16 hiện "Đã nộp" 50/100 "Nộp tự động".
- TC075 (cùng luồng nhưng mở T16 trước khi xóa) thì OK. Điều đó cô lập được nguyên nhân là thiếu settle.
- TC078: cùng điều kiện, GV bấm "Xóa lớp" ở T04 → lớp bị xóa và bị gỡ khỏi "Lớp được giao" của T22.

**Nguyên nhân gốc (đã xác minh)** trong [apps/api/src/modules/exams/exam-links.ts](../../apps/api/src/modules/exams/exam-links.ts):
- `studentHasSubmissions` (`:78-84`) và `classesWithSubmissions` (`:44-46`) chỉ đếm `status: 'submitted'`.
- Lượt `doing` đã quá `endsAt` chỉ thành `submitted` khi `ExamSettleService.settle()` chạy, mà settle chỉ chạy lúc có người đọc màn bài thi ([exam-results.service.ts:81,209,254](../../apps/api/src/modules/exams/exam-results.service.ts#L81)) hoặc khi job chạy.
- Chuỗi gọi:
  - Xóa HV: `accounts/students.service.ts:314` → `classes/class-links.ts:105-108` → `studentHasSubmissions`.
  - Xóa lớp: `classes/classes.service.ts:299-300, :336` → `classesWithSubmissions`.
- Sau đó `purgeStudent` (`:97-104`) xóa luôn lượt thi, và `removeClass` (`:87-95`) gỡ lớp khỏi bài thi.

**Hướng sửa** (chọn một, ưu tiên cách 1)
1. Inject `ExamSettleService` vào `ExamLinks` (cùng `exams.module.ts`) và gọi `await this.settle.settle(workspaceId)` ở đầu `studentHasSubmissions`, `classesWithSubmissions`, `purgeStudent` và `removeClass`. Cách này đúng với "settle trước mọi lần đọc/ghi" ghi ở `exam-settle.service.ts:47`.
2. Hoặc coi lượt `{ status: 'doing', endsAt: { $lte: now − grace } }` là đã nộp trong hai hàm đếm (dùng `CLOCK`, không dùng `new Date()`).

Thêm test API co-located cho cả hai đường: xóa HV và xóa lớp khi có lượt chưa settle.

**Kiểm lại:** IT `IT-G TC075 TC077 TC078`, `IT-H`; module `test:modules -- 006`, `-- 003`, `-- 001`.

---

## BUG-03 — Không gỡ được lớp khỏi bài thi sau khi đề đã khóa (006, api) · High

**Spec bị vi phạm**
- 006 AC-4.2: khi đề đã khóa, GV vẫn "sửa được tên, hướng dẫn, **lớp được giao** và lùi giờ đóng".
- 006 AC-5.5: GV bỏ được một lớp **không có HV nào đã có lượt làm**.

**Tái hiện (TC109)**
1. Bài thi giao "Lớp Sáng" và "Lớp Chiều". hv1 (Lớp Sáng) làm và nộp, nên đề bị khóa.
2. GV gỡ hv1 khỏi Lớp Sáng; Lớp Sáng không còn HV nào đã làm.
3. GV mở T22, bỏ chọn "Lớp Sáng" và lưu.
- **Thực tế:** "Đề thi vừa bị khóa vì học viên đã bắt đầu làm bài. Thay đổi câu hỏi và lịch không được lưu."; vẫn giao cả 2 lớp.
- **Mong đợi:** lưu được, chỉ còn Lớp Chiều.
- Phần 008 AC-4.9 ("Bài thi đã gỡ" giữ điểm đã nộp) của TC109 chỉ kiểm được sau khi sửa bug này.

**Nguyên nhân gốc (đã xác minh)** trong [apps/api/src/modules/exams/exams.service.ts](../../apps/api/src/modules/exams/exams.service.ts):
- `:384-390`: nếu đề đã khóa và chỉ đổi lớp thì `assertRemovable` cho qua (đúng).
- `:397` đặt `guardLock = questionsChanged || openChanged || durChanged || removed.length > 0`, nên `:403` thêm `locked: false` vào bộ lọc của `findOneAndUpdate`. Đề đã `locked: true` nên lệnh cập nhật không bao giờ khớp.
- `:419-425`: nhánh không cập nhật được gọi lại `assertRemovable` (pass), nhưng sau đó vẫn luôn `throw EXAM_LOCKED`.

**Hướng sửa:** chỉ dùng điều kiện `locked: false` để chặn race khi đề **chưa** khóa:
`const guardLock = questionsChanged || openChanged || durChanged || (removed.length > 0 && !locked);`.
Khi đề đã khóa, `assertRemovable` ở `:390` đã kiểm tra lớp bị bỏ không có lượt làm. Race kiểu "một HV của lớp bị bỏ vừa bắt đầu làm" đã được `version` chặn. Nếu muốn chặt hơn: ở nhánh `!updated` (`:419-425`), khi đề khóa, chỉ đổi lớp và `assertRemovable(now2)` pass, thì thử lại cập nhật với version mới thay vì ném `EXAM_LOCKED`.

Thêm test service: đề đã khóa + bỏ lớp không có lượt → 200; bỏ lớp có lượt → lỗi `assertRemovable`.

**Kiểm lại:** IT `IT-J TC109` (cả phần "Bài thi đã gỡ"), `IT-H`; module `test:modules -- 006`, `-- 008`.

---

## BUG-04 — HV "Đang gửi email" lúc hết hạn không bị tính 0 (001 + 008, api) · Medium

**Spec bị vi phạm**
- 008 AC-1.8: bộ có hạn, hạn đã qua trong lúc HV là **thành viên đã kích hoạt (§7)** mà chưa nộp → tính 0.
- 008 §7 (spec.md:327): "đã kích hoạt" **gồm "Đang gửi email"**, "Đã kích hoạt", "Đã khóa".

**Tái hiện (TC112)**
1. HV mới "j.vu.thu.ha@sat.dev" thuộc Lớp J; bộ có hạn 30/10/2026 23:59.
2. GV bấm "Kích hoạt" lúc 23:59:5x. Thư đang gửi (dev mất khoảng 1,5 s) thì đồng hồ qua 00:00.
- **Thực tế:** S09 "Điểm của tôi" hiện bộ đó "Chưa làm", "Hạn nộp 30/10/2026", "—", "0 bộ được tính".
- **Mong đợi:** "Quá hạn" "0/100" và "1 bộ được tính".
- Phần bài thi thì đúng ("Không làm bài" 0/100). 006 và 008 đang xét trạng thái này khác nhau.

**Nguyên nhân gốc (đã xác minh)**
- [apps/api/src/modules/accounts/student-mail.service.ts:254-256](../../apps/api/src/modules/accounts/student-mail.service.ts#L254): `activatedAt` chỉ được ghi khi thư được **chấp nhận** (`markAccepted`), tức là sau hạn.
- [apps/api/src/modules/scoring/scoring.service.ts:381](../../apps/api/src/modules/scoring/scoring.service.ts#L381) lấy `activeSince = activatedAt`. Sau đó [scoring.engine.ts:97-98](../../apps/api/src/modules/scoring/scoring.engine.ts#L97) `zeroApplies` trả `false` khi `at < activeSince`.

**Hướng sửa:** mốc "đã kích hoạt" theo §7 phải là lúc HV vào trạng thái "Đang gửi email" lần đầu, tức là lúc GV bấm Kích hoạt và tài khoản được tạo, không phải lúc thư được nhận.
- Cách A (001): ghi `activatedAt` khi chuyển `pending → sending` lần đầu (`$exists: false`). Kiểm xem 001 có dùng `activatedAt` vào việc khác không (T11, thống kê) trước khi đổi.
- Cách B (008): thêm trường riêng, ví dụ `sendingSince`, và cho 008 dùng `min(sendingSince, activatedAt)`.
- Cần thống nhất với 006: settle hiện coi những ai là "đã kích hoạt"? Hai module phải xét cùng một tập HV.

**Kiểm lại:** IT `IT-J TC112`, `IT-J` cả nhóm; module `test:modules -- 008`, `-- 001`.

---

## BUG-05 — A05 của bước học/flashcard quay về S01 (004, web) · Low

**Spec bị vi phạm:** 003 AC-17.5: HV là thành viên mở link nội dung không hiển thị → A05 "Không tìm thấy nội dung bạn yêu cầu." **kèm nút quay về S02 của lớp**.

**Tái hiện (TC037):** GV ẩn "Bài học" của Bài 1 với Lớp A. HV của Lớp A mở link S03 `/hv/lop/<lớp>/buoc/<bước>`, hoặc S04 `…/the-tu?khoi=<id>`.
- **Thực tế:** A05 đúng nội dung, nhưng nút "Về trang lớp" trỏ tới `/hv`.
- **Mong đợi:** nút trỏ tới `/hv/lop/<lớp>`.

**Nguyên nhân gốc (đã xác minh):**
- [apps/web/src/features/steps/StepViewPage.tsx:57](../../apps/web/src/features/steps/StepViewPage.tsx#L57) và [FlashcardsPage.tsx:64, :70](../../apps/web/src/features/steps/FlashcardsPage.tsx#L64) render `<NotFoundPage />` không có prop `back`, nên `NotFoundPage` rơi về `homePath(role)`.
- Các trang S05/S06/S11 làm đúng: `ExercisePage.tsx:78`, `ReviewPage.tsx:113`, `LessonUnitPage.tsx:100` đều truyền `back`.

**Hướng sửa:** truyền `back={{ to: myClassPath(classId), label: 'Về trang lớp' }}` ở cả 3 chỗ, làm giống `LessonUnitPage`.

**Kiểm lại:** IT `IT-D TC037`; module `test:modules -- 004`.

---

## BUG-06 — T07 không làm mới "Bài tập luyện tập" sau khi lưu bộ (002/004, web) · Low

**Spec bị vi phạm:** 004 AC-10.1: tab Bài học của T07 hiển thị ở cuối mỗi bước mục chỉ đọc "Bài tập luyện tập", liệt kê mọi bộ đang liên kết với bước.

**Tái hiện (TC064):**
1. GV ở T07 tab Bài tập, đặt "Bước học liên kết" = "Chào hỏi" cho Bộ 1 và Bộ 2, rồi bấm "Lưu nháp"/"Xuất bản".
2. Chuyển sang tab Bài học.
- **Thực tế:** bước "Chào hỏi" vẫn hiện "Chưa có bộ bài tập nào liên kết với bước này…" cho tới khi tải lại trang. Dữ liệu liên kết thì đã được lưu đúng.

**Nguyên nhân gốc (đã xác minh):** [apps/web/src/features/curriculum/ManualEditorPage.tsx:346-352](../../apps/web/src/features/curriculum/ManualEditorPage.tsx#L346): handler lưu/xuất bản **bộ bài tập** không gọi `void loadInfo(lessonId)`. Handler lưu bước (`:285`) và handler xóa (`:418`) thì có gọi.

**Hướng sửa:** thêm `void loadInfo(lessonId);` vào `.then` của nhánh lưu/xuất bản bộ. Chỉ cần gọi khi liên kết thay đổi, nhưng gọi luôn cũng chấp nhận được.

**Kiểm lại:** IT `IT-F TC064`; module `test:modules -- 004` và `-- 005` (T09).

---

## BUG-07 — "Khóa tài khoản" từ thông báo "không thể xóa" bỏ qua hộp thoại xác nhận (001, web) · Medium

**Spec bị vi phạm:**
- 001 AC-12.5: khi GV chọn "Khóa tài khoản", hệ thống phải hiện hộp thoại xác nhận nêu Họ tên, Email và câu "Học viên sẽ bị đăng xuất khỏi mọi thiết bị." "Thông tin, bài nộp, điểm và các lớp của học viên được giữ nguyên." **trước khi thực hiện**.
- AC-13.3 chỉ quy định nút "Khóa tài khoản" xuất hiện, không miễn hộp thoại.

**Tái hiện (TC074):** HV "Đỗ Quỳnh" đã có bài nộp. GV ở T11 chọn "Xóa Đỗ Quỳnh", rồi "Xóa", rồi bấm "Khóa tài khoản" trong thông báo "Học viên đã có bài nộp nên không thể xóa…".
- **Thực tế:** toast "Đã khóa tài khoản Đỗ Quỳnh." xuất hiện ngay, HV bị khóa.
- **Mong đợi:** mở hộp thoại khóa. Bấm "Hủy" thì không khóa.
- TC016 đi qua cùng đường này. TC016 pass chỉ vì nó không kiểm hộp thoại.

**Nguyên nhân gốc (đã xác minh):**
- [apps/web/src/features/students/StudentsPage.tsx:172](../../apps/web/src/features/students/StudentsPage.tsx#L172) xử lý chung `confirm.type === 'lock' || confirm.type === 'blocked'` và gọi `lock(s.id)` ngay.
- Thông báo "không thể xóa" chính là `confirm.type = 'blocked'` (đặt ở `:189`), nên nút xác nhận của nó khóa luôn.

**Hướng sửa:** với `'blocked'`, nút "Khóa tài khoản" phải chuyển sang hộp thoại khóa thông thường: `setConfirm({ type: 'lock', student: s })`, không gọi `lock()`. Chỉ nhánh `'lock'` mới gọi `lock(s.id)`.

**Kiểm lại:** IT `IT-G TC074`, `IT-B TC016`; module `test:modules -- 001`.

---

## BUG-08 — Settle xét "thành viên tại Giờ đóng" bằng giờ thật (006, api) · Low (phát hiện phụ)

- [apps/api/src/modules/exams/exam-settle.service.ts:147](../../apps/api/src/modules/exams/exam-settle.service.ts#L147) lọc `createdAt: { $lte: closesAt }`. `createdAt` là timestamp Mongo, tức giờ thật, trong khi `closesAt` theo `CLOCK`. Điều này trái quy tắc tech.md "Never `new Date()` / `Date.now()` in business rules".
- **Ảnh hưởng:** production không bị, vì ở đó hai đồng hồ là một. Nhưng mọi QA có dời đồng hồ đều sai: HV được tính là "Vào lớp sau khi bài thi đóng" thay vì "Không làm bài · 0/100". Thêm một lỗi tiềm ẩn: HV bị gỡ trước Giờ đóng rồi thêm lại sau Giờ đóng có thể bị tính sai, vì membership dùng `createdAt` của lần đầu.
- **Hướng sửa:** dùng `addedAt`/`history` của bản ghi thành viên, là các mốc theo Clock mà 008 đã dùng ([scoring.service.ts:373-380](../../apps/api/src/modules/scoring/scoring.service.ts#L373)), thay cho `createdAt`.
- **Kiểm lại:** `test:modules -- 006`; IT `IT-H`, `IT-J` (TC101/108/111/113 với dữ liệu ngày gốc).

---

## SPEC-01 — Định dạng điểm T14 cho bài thi: "50/100" hay "50 / 100" (TC094) · cần quyết định, không sửa code

- 005 AC-20.7: T14 mở từ T16 hiển thị điểm "<điểm> / 100".
- 006 AC-15.5: hiển thị "<điểm>/100".
- App làm theo 006 ([apps/web/src/features/exams/ExamSubmissionView.tsx:61](../../apps/web/src/features/exams/ExamSubmissionView.tsx#L61)).
- Việc cần làm: chốt bằng `/sdd-clarify` ở module sở hữu (đề xuất: 006 sở hữu nội dung T14 cho bài thi), sửa spec còn lại cho khớp, ghi vào `docs/steering/decisions.md`. Code chỉ đổi nếu quyết định chọn "50 / 100".

## Ngoài phạm vi sửa (màn chưa xây)

- **TC001:** T23 "Kho tự học" (module 016, đang draft). Sidebar đã đúng, nhưng `/gv/kho-tu-hoc` vẫn là "Đang xây dựng · T23…".
- **TC047:** T15 "Chi tiết học viên" (module 009, đang draft). Đây là "Đang xây dựng · T15…".
