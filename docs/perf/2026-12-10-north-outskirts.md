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

## Lần 3 — mở S26 nhanh hơn (TC-055 / TC-116 Fail: NFR-1, NFR-11)

Mốc trước khi sửa: các lần đo sau Lần 2 (`runs/2026-12-10-1821…1824-low`, `1825-mid`, `1827-desk1`).

Phân tích (waterfall mạng + CPU profile, mở thẳng `/giai-tri`):

- `low` bị giới hạn bởi băng thông. Trang tải về ≈ 890 KB:
  - worker dựng thị trấn 119 KB gz (trong đó có một bản `three` riêng);
  - `three` + hình chibi 141 KB;
  - font 182 KB.

  HTTP/1.1 chỉ có 6 kết nối, nên 22 modulepreload lúc khởi động xếp hàng trước mọi file trang xin sau đó. Worker chỉ được tải khi trang S26 đã chạy, và với mức ưu tiên VeryLow.
- `mid` và desk bị giới hạn bởi luồng chính. Đo trên mid (CPU ×4):

  | Việc trên luồng chính | Thời gian |
  |---|---|
  | Phân tích + biên dịch JS | ≈ 840 ms |
  | Vẽ lại atlas biển hiệu | 373 ms |
  | Chờ link shader | 259 ms |
  | `createBuffer` | 124 ms |
  | `setSize` | 100 ms |

  Worker dựng phần tĩnh của bản đồ mất ≈ 0,83 s trên desk và ≈ 1,06 s trên mid.

Sửa:

- `app/boot-screen.ts`. Viết test trước (`boot-screen.test.ts`) và đã thấy đỏ.
  - Khi app mở thẳng ở một màn hình có bộ khởi động riêng (hiện chỉ S26), `main.tsx` gọi bộ đó trước khi nạp font.
  - Không gọi khi trang vừa tự tải lại vì lỗi chunk.
- `features/village/village-boot.ts` + `town-worker-start.ts`: ngay khi app khởi động,
  - bắt đầu tải script worker bằng `fetch` ưu tiên cao (worker dùng lại bản đã tải) và tạo worker luôn;
  - song song đó nạp trang S26 và gọi `prefetchTown()`.

  `town-prefetch.ts` nhận worker này qua `takeEarlyTownWorker()`. Nếu không ai nhận, worker tự kết thúc sau 60 s.

  Cảnh 3D **không** nạp ở đây: đã thử, nhưng trên `low` nó giữ trang và phiên lại vài giây.
- `vite.config.ts` `BOOT_MODULES`: `village-boot` trở thành modulepreload của `index.html`, cùng `start`, `router`, `mount`.
- `public/boot-splash.js`: màn tĩnh "Đang tải Giải trí…" nay hiện ở mọi lần mở S26 bằng địa chỉ, không chỉ sau lần tự tải lại.
  - Không hiện trên thiết bị không có WebGL (AC-4.7).
  - Đặt ở đầu `<head>` dưới dạng script chặn, nên là request đầu tiên của trang. Hai vị trí đã thử trước đều không được:
    - cuối `<body>`: giữ các script của app đến ≈ 1,6 s;
    - `async`: bị xếp sau các file của app, nên trang trống sau lần tự tải lại (TC-099 Fail ở lần chạy thử, nay 4/4).

Đo sau khi sửa (`runs/2026-12-10-2326-low`, `2325-mid`, `2324-desk1`):

| Hồ sơ | readyMs trước → sau (ngân sách) | Tác vụ dài nhất khi tải | jank100 | Quay lại bản đồ |
|-------|---------------------------------|-------------------------|---------|-----------------|
| low | 10 210 (9 871 – 10 759) → **8 960** (≤ 5 000) | 475 – 549 → **351** ms (≤ 300) | 6 – 9 → 6 (≤ 1) | 452 – 575 → 405 ms (≤ 1 000) |
| mid | 4 921 → **4 096** (≤ 3 000) | 302 → **256** ms (≤ 200) | 4 → 4 (≤ 0) | 305 → 259 ms (≤ 500) |
| desk1 | 2 115 → **1 692** (≤ 1 500) | 293 → **252** ms (≤ 100) | 0 → 0 | 173 → 65 ms (≤ 300) |

FPS không đổi. Màn tải hiện ngay từ khung hình đầu tiên khi mở thẳng `/giai-tri`.

Rò bộ nhớ (`--suite leak`, desk1, `runs/2026-12-10-2347-desk1`):

- 12,3 MB lúc đầu → 15,2 MB sau vòng 1, rồi +0,7 MB mỗi vòng sau → tăng tổng **4,3 MB** (ngân sách ≤ 2 MB).
- Số node DOM và listener không tăng sau vòng 1.
- Trong lúc chạy có cảnh báo WebGL "Mismatch between texture format and sampler type".

**Còn mở.** NFR-1 / NFR-11 vẫn chưa đạt ở cả ba hồ sơ (readyMs, tác vụ dài, jank, bộ nhớ). Muốn đạt cần những thay đổi lớn hơn:

1. Vẽ atlas biển hiệu trong worker (OffscreenCanvas, phải nạp font trong worker): bớt ≈ 370 ms luồng chính trên mid.
2. Worker không mang bản `three` riêng (dựng hình học bằng mảng thuần): bớt ≈ 60 KB gz trên `low`.
3. Hoãn các font không dùng ở màn tải (≈ 140 KB). Đổi lại, chữ sẽ đổi font khi tải xong.
4. Ghi IndexedDB sau khi đã gửi kết quả về trang (0,11 – 0,16 s).
5. Biên dịch shader song song (`KHR_parallel_shader_compile`).
6. Tìm chỗ rò +0,7 MB mỗi vòng.

Riêng `low` (1,6 Mbps): chỉ truyền ≈ 890 KB đã mất ≈ 4,5 s. Vì vậy ngân sách ≤ 5 s gần như không còn chỗ cho việc dựng cảnh, trừ khi tải về ít hơn hẳn.
