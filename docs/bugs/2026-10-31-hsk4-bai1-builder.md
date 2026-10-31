# Bug log — soạn lại HSK4 Bài 1 qua UI + góp ý UI (2026-10-31)

Nguồn:
- Phiên soạn lại "Bài 1 · 简单的爱情 (ôn tập)" từ `Bài 1-HSK4.pptx` qua Playwright MCP như GV thật. Dữ liệu dev: workspace của GV "canhminh", giáo trình `6ae48f299628dbb1ab749655`, Bài `6ae509e12ab1abd999a56d34`.
- Góp ý UI của chủ dự án ngày 2026-10-31.

Bản gốc của log (`scratchpad/hsk4-rebuild/BUGLOG.md`) đã mất khi dọn ổ C. Các dòng dưới đây khôi phục từ lịch sử hội thoại. BUG-05 … BUG-13 (mức Thấp / Góp ý UX) không còn chi tiết; ghi lại khi gặp lại.

Từ nay mọi bug log nằm trong `docs/bugs/` và được commit.

Mức: Chặn / Cao / Trung bình / Thấp / Góp ý UX. Trạng thái: Mở / Chờ duyệt spec / Đã sửa (commit).

## Lỗi khi soạn bài (builder)

| ID | Màn hình | Mức | Mô tả | Trạng thái |
|----|----------|-----|-------|------------|
| BUG-01 | T07/T09 | Cao | Nút "Đánh dấu chỗ trống" không làm gì khi một bộ phía trên có câu điền chỗ trống ở cùng số thứ tự câu (đường dẫn dữ liệu của câu bị trùng giữa các bộ). Cách tránh tạm: tạo bộ ở vị trí khác rồi chuyển về. | Đã sửa (chờ QA, TC-156 của 005) |
| BUG-02 | T07 | Cao | Trình soạn chậm hẳn khi bộ lớn: khoảng 250 câu thì mỗi phím gõ mất khoảng 0,75 s, thêm một câu mất 1,6 s; trang có khoảng 26.500 nút DOM. | Đã sửa (028255d; dev build 1,5 s → 0,12 s mỗi phím; chờ QA, TC-157 của 005) |
| BUG-03 | T07 | Trung bình | Chuyển sang tab Bài tập không đổi URL, nên tải lại trang luôn về tab Bài học. | Đã sửa (chờ QA, TC-094 của 002) |
| BUG-04 | T07 | Trung bình | File Excel mẫu nhập từ vựng thiếu các cột chi tiết (phải điền tay 132 ô sau khi nhập). Spec 004 hiện cố ý chỉ có 5 cột (AC-12.1) và để trống "Chi tiết" (Bộ thủ, Cụm từ, Nghĩa ví dụ — AC-4.8) khi nhập, nên cần đổi spec 004. | Chờ spec |
| BUG-05 … BUG-13 | — | Thấp / Góp ý UX | Mất chi tiết khi dọn ổ C. | Mở |
| BUG-14 | T09 | Thấp | Điểm các câu trong một bộ không đều. Cần chủ dự án nói rõ cách tính điểm mong muốn. | Chờ làm rõ |
| BUG-15 | T09 | Góp ý UX | Chưa có cách nhập câu hỏi hàng loạt. Đổi thứ tự bộ phải bấm "Lên" / "Xuống" từng bước, khoảng 6 s mỗi lần. Đây là tính năng mới, cần đưa vào spec. | Chờ spec |

## Góp ý UI (2026-10-31)

| ID | Màn hình | Mức | Mô tả | Trạng thái |
|----|----------|-----|-------|------------|
| UI-01 | T21 (Web) | Trung bình | "Xem như học viên" không full page: nội dung nằm trong một khung viền giới hạn 1100 px. Quyết định: giữ khung GV, bỏ viền và giới hạn (V25-3). | Đã sửa (0d501eb) |
| UI-02 | T21 (Mobile), S03 | Cao | Cuộn ngang được trong khung điện thoại: nút "Luyện tập: {tên bộ}" cuối bước không xuống dòng (443 px trong khung 360 px). Ảnh hưởng cả S03 thật của HV. | Đã sửa (dd1b14a) |
| UI-03 | T07 | Góp ý UX | "Thêm bước học" / "Thêm bộ bài tập" / "Thêm sau" phải mở modal giữa màn hình. Hiện mục mới nằm cuối danh sách dài, phải cuộn xuống tìm. Quyết định: mục được tạo Nháp ngay, soạn trong modal (V25-1). | Đã làm (c3d4258), chờ QA |
| UI-04 | T07 | Góp ý UX | Thêm tab "Nháp" để quản lý các mục Nháp của Bài: Sửa trong modal, Xuất bản, Xóa, xuất bản nhiều mục (V25-2). | Đã làm (c3d4258), chờ QA |

Thứ tự làm theo chủ dự án: UI-03, UI-04 (modal, tab Nháp) trước, sau đó BUG-01 … BUG-04.
