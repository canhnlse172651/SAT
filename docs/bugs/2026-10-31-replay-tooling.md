# Bug log — replay saved module scripts (`test:modules`), 2026-10-31

Found while checking the HV desktop shell (V26-1). Tooling only; no app behaviour involved.

| ID | Mức | Mô tả | Tái hiện | Trạng thái |
|----|-----|-------|----------|------------|
| TOOL-01 | Trung bình | Trên Windows, replay với **nhiều** test case (`run test:modules -- 005 TC-072 TC-119`) không chạy test nào: in "The system cannot find the path specified." rồi "Replay 005: 0/0 Pass". `scripts/replay-module-tests.mjs` gọi `npx.cmd` với `shell: true` và `-g "TC-072\b\|TC-119\b"`; cmd hiểu `\|` là pipe. Một test case mỗi lần thì chạy đúng. | Windows 11, Node 24: lệnh trên → 0/0, thư mục `runs/<stamp>-replay/` chỉ có `report.md` rỗng | Mở — cách tạm: chạy từng TC một |
| TOOL-02 | Thấp | Replay toàn bộ 008 cho kết quả khác nhau giữa các lần (30/10: 50/64, 31/10 23:24: 44/64; danh sách fail khác nhau). Lỗi gần như toàn là API 401 `expired` (script dời đồng hồ server chung → phiên GV 8 h hết hạn) hoặc `CLASS_NOT_STARTED` khi chạy sát nửa đêm giờ VN. TC-014, TC-019, TC-028, TC-057 fail khi chạy gộp nhưng pass khi chạy riêng. | `run test:modules -- 008` lúc 23:24 VN | Mở — cần cô lập đồng hồ / phiên giữa các script (QA / test-engineer) |
