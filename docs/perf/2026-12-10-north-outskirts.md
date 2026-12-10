# Hiệu năng S26 sau khi vẽ thêm ngoại ô phía bắc và biển hồ — 2026-12-10

Đo bằng `node .sdd/scripts/sdd.mjs run perf -- --profile <mid|low> --screens S26` (máy đo như [2026-12-09](2026-12-09-measurement.md)).
Phần vẽ thêm từ V26-107 đến V26-115 (núi, sông, bản làng, ruộng, biển hồ to gấp đôi).

## Đo trước khi sửa (`runs/2026-12-10-1632-mid`, `1633-low`)

| Hồ sơ | readyMs | Tác vụ dài nhất | Tam giác vẽ | So với trước khi có làng (`2026-12-09-0645-low`, `2026-12-10-0009-mid`) |
|-------|---------|-----------------|-------------|------|
| mid | 4 410 | 345 ms | 523k | 5 782 / 286 ms / 457k |
| low | 9 647 | 866 ms | 522k | 10 834 / 357 ms / 374k |

CPU profile (low, bản build có source map): tác vụ 1 071 ms là lúc trang nạp `@sat/shared` `city.ts` — các hằng số tính ngay khi nạp:
vật cản của biển hồ (dò từng 10 cm trong hình chữ nhật bao hồ ≈ 166 000 lần `farmLakeRadius`, ≈ 360 ms), kế hoạch trang trí
`TOWN_DECOR` (≈ 240 ms), `BLOCKERS`. Trang không cần những thứ này (lưới đi bộ và thị trấn dựng trong worker). Tam giác: bụi cây của
bản làng ≈ 115k (mỗi bông hoa một hình cầu 60 tam giác).

## Sửa

- `city.ts`: `TOWN_DECOR` dựng khi đọc lần đầu (getter), `allFurniture()` và `cityBlockers()` thay `ALL_FURNITURE` / `BLOCKERS`
  (dựng một lần khi cần — worker, API city hub, test); `cityPlansBuilt()` cho test. Vật cản của hồ tính từ 4 096 điểm trên bờ
  (hồ hình sao quanh tâm) thay cho dò lưới. Test trước: `city-lazy.test.ts` (đã thấy đỏ).
- `city-river.ts`: bụi cây hình cầu 6 cạnh (thay 7), hoa trên bụi và bông lúa chín là khối nhỏ (12 tam giác thay 60).

## Đo sau khi sửa (`runs/2026-12-10-1647-low`, `1649-mid`)

| Hồ sơ | readyMs | Tác vụ dài nhất | Tam giác vẽ | FPS (mean / p5) |
|-------|---------|-----------------|-------------|-----------------|
| mid | 3 664 | 245 ms | 501k | 58,2 / 59,5 |
| low | 8 547 | 403 ms | — | 50,7 / 29,9 |

Nhanh hơn cả trước khi có làng; ngân sách `readyMs`, `longTaskMax`, `jank100` vẫn WARN như ngày 09 (xem phần "Còn mở" ở đó) —
tác vụ dài còn lại là nạp các chunk Zod / trang (không thuộc phần vẽ thêm) và khung hình đầu tiên trên GPU.

## Lần 2 — sau QA 2026-12-10-1002 (TC-131 Fail: low 542 – 595 ms)

CPU profile + Chrome trace trên luồng chính (hồ sơ `low`, mở thẳng `/giai-tri`):

| Tác vụ | Trước | Nguyên nhân | Sửa |
|--------|-------|-------------|-----|
| Dựng nước sông | ≈ 525 ms (có profiler) | `riverWaterMeshes` gọi `terrainAt` → dựng cả lưới độ cao núi ≈ 11 000 điểm `mountainAt` trên luồng chính chỉ để đặt mặt nước | `terrainAt` đọc từng góc ô (`corner`, có nhớ) khi lưới chưa dựng — vài trăm góc, cùng giá trị Float32 |
| Biển hiệu cổng | ≈ 165 ms trong cùng tác vụ | vẽ chữ lên canvas ngay sau nước và vòng quay ngựa gỗ | nhường luồng (`cut(true)`) sau mặt nước và trước biển hiệu |
| Ô chat (ẩn) | ≈ 117 ms | `visibleLength('')` tạo `Intl.Segmenter('vi')` mới mỗi lần đếm | `@sat/shared`: segmenter tạo một lần; chữ ASCII không cần segmenter (test trước, đã thấy đỏ) |

Còn lại (không thuộc phần vẽ thêm): lần bố cục đầu tiên của trang (`refreshChrome` → `getBoundingClientRect`, ≈ 400 – 500 ms
trong trace dù chỉ 215 phần tử; bố cục lại sau đó 1 ms — không do font web, ô chat ẩn hay canvas), nạp các chunk Zod / trang
(≈ 350 – 420 ms) và biên dịch shader / tải bộ đệm lên GPU (≈ 300 ms).

**Đối chứng cùng máy, cùng lúc** (bản build của commit `13a31aac` — trước V26-107 — so với bản hiện tại, hồ sơ `low`, S26):

| Bản | Tác vụ dài nhất (harness) | Bố cục đầu tiên (trace) |
|-----|---------------------------|-------------------------|
| Trước V26-107 (`runs/2026-12-10-1844-low`, `1846-low`) | 559 / 585 ms | 555 / 516 ms |
| Hiện tại (`runs/2026-12-10-1821-low`, `1822-low`, `1824-low`) | 525 / 549 / 475 ms | 413 – 484 ms |

→ phần vẽ thêm không làm tác vụ dài hơn; con số 357 ms của `2026-12-09-0645-low` là một lần đo khi máy rảnh hơn (lịch sử `low`:
400 – 456 ms ngày 05/12). mid `runs/2026-12-10-1825-mid` 302 ms, desk1 `1827-desk1` 293 ms.
