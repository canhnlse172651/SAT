# Kế hoạch tối ưu hiệu năng tab Giải trí (2026-12-04)

| | |
|---|---|
| Yêu cầu | Owner canh, 2026-12-04: «tối ưu code và performance của tab giải trí — render map, trò chơi 3D, luyện nói 3D… tất cả hoạt động user tương tác trong map phải thật tối ưu và mượt, không giựt lag và lỗi giữa chừng, trên web và di động; đặc biệt học viên dùng điện thoại phải thật mượt và không bị hạn chế bất kỳ tính năng nào trong phần trò chơi» |
| Phạm vi | S23 chạy cùng chibi, S24 Cửa hàng 3D, S25 AI là triệu phú, S26 bản đồ (020 thành phố, 021 – 024 công trình, 023 nhiệm vụ), S27 sảnh chờ, S31 giao tiếp 3D, S32 Chùa |
| Làm trước | Chạy lại QA 8 module (017 – 024) — plan này đổi QA hook và vài hành vi, nên QA chạy **sau** khi plan xong |
| Bằng chứng | Đo runtime (Playwright + CDP) và rà code tĩnh ngày 2026-12-04; số liệu thô: `scratchpad/perf/out/` (xem §7) |

---

## 1. Mục tiêu (đề xuất — owner xác nhận ở §8)

**Thiết bị chuẩn**

| Hạng | Ví dụ | Mạng |
|------|-------|------|
| Điện thoại tầm trung | iPhone XR / 11 (iOS 15+), Android 4 GB RAM (Snapdragon 680, Helio G85) | 4G nhanh |
| Điện thoại yếu | Android 3 GB RAM (Helio G35, Unisoc T606) | 4G chậm |
| Máy tính | Laptop chip đồ hoạ tích hợp, 1280 – 1920 px | Wi-Fi |

**Ngân sách**

| Chỉ số | Tầm trung | Yếu | Máy tính |
|--------|-----------|-----|----------|
| Mở S26 lần đầu → 3D sẵn sàng | ≤ 3 s | ≤ 5 s | ≤ 1,5 s |
| Quay lại S26 từ S27 / S31 / S32 | ≤ 0,5 s | ≤ 1 s | ≤ 0,3 s |
| Mở S31 / S32 / S24 / S25 → 3D sẵn sàng | ≤ 2 s | ≤ 3,5 s | ≤ 1 s |
| FPS khi tương tác (trung bình / p5) | ≥ 55 / ≥ 45 | ≥ 30 / ≥ 25 | 60 / ≥ 55 |
| Khung hình > 100 ms khi tương tác | 0 | ≤ 1 / phút | 0 |
| Long task trên main thread | ≤ 200 ms | ≤ 300 ms | ≤ 100 ms |
| Bộ nhớ sau 3 vòng S26 ↔ S31 / S32 / S27 | không tăng quá 2 MB | như tầm trung | như tầm trung |
| Ngữ cảnh 3D bị mất (app chạy nền, thiếu bộ nhớ) | tự khôi phục ≤ 2 s, giữ nguyên trạng thái | như tầm trung | như tầm trung |

**Nguyên tắc "không hạn chế tính năng trên điện thoại":** mọi chức năng (đi bộ, chỉ đường, chat, nhiệm vụ, game, cúng dường, hội thoại…) đều có đủ trên điện thoại. Máy yếu chỉ được hạ **chất lượng hình vô hình với người dùng**: độ phân giải render động, độ nét bóng, tần số vẽ vật trang trí. Không được bỏ chuyển động, không được thay đi bộ bằng nhảy chỗ, không được ẩn nhân vật. Riêng tuỳ chọn "giảm chuyển động" của hệ điều hành là lựa chọn của người dùng, vẫn giữ.

---

## 2. Hiện trạng (đo 2026-12-04)

Máy đo: i5-9400 + Intel UHD 630, mỗi ô chạy 1 lần. Profile điện thoại chỉ giả lập CPU chậm (4× / 6×) và mạng; GPU vẫn là GPU máy tính, nên số FPS trên điện thoại thật **có thể còn thấp hơn** (nhất là ở DPR 2 – 3).

| Màn | Hồ sơ | 3D sẵn sàng | Long task dài nhất | FPS (tb / p5) | Khung > 100 ms | Lệnh vẽ / tam giác |
|-----|-------|-------------|--------------------|---------------|----------------|--------------------|
| **S26** | tầm trung | **6,1 s** | **2,9 s** | **40 / 30** | 5 | 349 / 697k |
| **S26** | yếu | **13,1 s** | **4,7 s** | **26 / 15** | **11** (115 khung > 50 ms) | 343 / 696k |
| S26 quay lại từ S31 | tầm trung / yếu | **2,6 – 3,0 s / 4,7 – 5,0 s** (dựng lại toàn bộ) | 1,8 – 3,5 s | — | — | — |
| **S31** | tầm trung / yếu | 3,0 s / 4,6 s | 0,6 / 0,9 s | 48 / 30 · **32 / 15** | 2 · 3 | **402 – 558** / 104k |
| S32 | tầm trung / yếu | 3,5 s / **7,9 s** | 0,9 / 1,8 s | 59,5 · 55 | 0 | 128 / **337k** |
| S24 | tầm trung / yếu | 2,3 s / 6,1 s | **0,8 / 1,5 s khi mặc thử** | 56 · 52 | 4 · 6 | 68 / 9k |
| S23 | tầm trung / yếu | 0,9 s / 1,4 s | 0,5 / 0,9 s | 60 · 55 | 0 · 1 | 62 / 6k |
| S25 | tầm trung / yếu | 2,3 s / 6,1 s | 0,5 / 0,8 s | 60 · 56 | 0 | 105 / 36k |
| S27 | tầm trung / yếu | 2,7 s / 5,7 s | 0,6 / 0,9 s | 60 · 59 | 0 | 47 / 14k |

Ngoài bảng:
- **Lỗi giữa chừng:** mất ngữ cảnh 3D hoặc tải chunk lỗi ở S26 / S31 → màn "Không tải được hình 3D", không tự phục hồi. Chạy nền 10 s rồi quay lại: không lỗi.
- **Bộ nhớ:** +1 MB heap, +12 nút DOM và +6 listener mỗi vòng S26 ↔ màn con; mỗi lần vào màn tạo một ngữ cảnh WebGL mới (20 cái sau 3 vòng, chỉ một cái được giải phóng chủ động).
- **Thành phố trực tuyến:** 20 người chơi khác làm điện thoại tầm trung tụt 46 → 38,5 FPS; 5 người chơi: không đáng kể.
- **Dung lượng tải:** `three` 137 KB gz (mọi màn Giải trí), cả gói `@sat/shared` 93 KB gz (mọi trang, kể cả đăng nhập), **font chữ 330 – 1 155 KB** — nặng hơn cả JS (384 – 463 KB gz); riêng CSS của Google Fonts 182 KB.

---

## 3. Nguyên nhân gốc

| # | Nguyên nhân | Bằng chứng | Ảnh hưởng |
|---|-------------|------------|-----------|
| R1 | **S26 vẽ lại mỗi khung hình kể cả khi đứng yên** (vật trang trí luôn chuyển động → `dirty` mỗi khung), ~350 lệnh vẽ, 700k tam giác, bóng mềm + khử răng cưa ở DPR 2 | `city-scene.ts:1384-1418, 287`; profile: three.js chiếm 63 % CPU (`updateMatrixWorld` 900 ms, `projectObject` 845 ms / 12,5 s) | FPS 26 – 40 trên điện thoại, máy nóng → bộ canh FPS hạ DPR rồi tắt chuyển động |
| R2 | **Ma trận của vật tĩnh được tính lại mỗi khung** (`matrixAutoUpdate` mặc định) | `updateMatrixWorld` 900 ms / 12,5 s | CPU lãng phí |
| R3 | **QA hook chạy trên bản thật**: mỗi 150 ms đo hộp bao mọi bộ phận mọi toà nhà + `JSON.stringify` 6 KB + đọc layout; khi camera đi theo thì mỗi khung | `VillageMap.tsx:250-270, 313, 352-355`; `city-scene.ts:1545-1581, 1743-1798`; `CityLayer.tsx:322-365` | Giật đều đặn, layout thrash |
| R4 | **Làm mờ `backdrop-filter` đè lên canvas đang chạy** (nút tròn, menu, chat) + `will-change` thường trực trên 29 nhãn và ≤ 100 tag người chơi | `village.css:97-98, 172, 423-424`; `city.css:46-47, 83` | Rất tốn trên iOS / Android tầm trung, tốn bộ nhớ lớp |
| R5 | **Dựng bản đồ một lèo trên main thread** (29 công trình, ~40 bảng chữ canvas 512 px, lưới đi 810 × 810 + BFS, biên dịch shader) và **dựng lại mỗi lần quay lại** | long task 2,9 / 4,7 s; `city-art add` 461 ms, `signMesh` 437 ms; `packages/shared/src/city.ts:2079-2167` | Đơ 6 – 13 s lần đầu, 2,6 – 5 s mỗi lần quay lại |
| R6 | **Icon menu "Chỉ đường"** đọc ngược từ GPU + `toDataURL` đồng bộ, kích thước theo DPR không giới hạn | `city-scene.ts:1121, 1299-1352` | Long task khi mở bản đồ |
| R7 | **Người chơi khác:** mỗi chibi ~116 mesh / ~26 material, dựng đồng bộ khi vào; mỗi lần di chuyển đẩy lại cả danh sách + `JSON.stringify` mọi figure (O(n²)) | `city-scene.ts:1011-1047`; `CityLayer.tsx:176-192`; `chibi/figure.ts:186` | 40 – 100 lệnh vẽ / chibi, tụt FPS khi đông người |
| R8 | **S31 / S32 vẽ mọi khung, bóng cập nhật mỗi khung**; S31 không có bộ canh FPS; S32 hình học dày (337k tam giác cho 128 lệnh vẽ) | `story-scene.ts:137-158, 494-597`; `temple-scene.ts:334-358, 687-769`; `TemplePage.tsx:162-172` | S31 32 FPS trên máy yếu |
| R9 | **Ngữ cảnh 3D mất → không phục hồi**; chunk lỗi → không thử lại (cả trường hợp chunk cũ sau deploy); `runner-scene` / `preview-scene` không bắt sự kiện mất ngữ cảnh | `city-scene.ts:294-298`, `VillagePage.tsx:244`, `temple-scene.ts:339`, `story-scene.ts:142`, `studio-scene.ts:103`, `booth-scene.ts:132`, `VillageMap.tsx:344`, `Run3d.tsx:117` | "Lỗi giữa chừng" trên iPhone khi chuyển app |
| R10 | **Rò rỉ GPU / DOM:** map, chùa, story không `forceContextLoss`; `CanvasTexture` bảng chữ không dispose; chùa dispose cả ramp dùng chung; biển cổng 2048 × 512 | `city-scene.ts:1812-1819`, `city-places.ts:77-98`, `temple-scene.ts:888, 931`, `story-scene.ts:788`, `city-town.ts:966-990` | iOS có thể tải lại tab sau vài vòng |
| R11 | **React render mỗi khung**: `setZoom` trong `onView` render lại cả bản đồ khi pinch / lăn chuột | `VillageMap.tsx:314` | Giật khi zoom |
| R12 | **Cấp phát mỗi khung** (Vector3, Quaternion, object) → GC dừng hình trên Android | `city-scene.ts:677, 858, 1058, 1093-1105`; `runner-scene.ts:219-220`; `temple-scene.ts:714`; `story-scene.ts:350-354`; `studio-scene.ts:392` | Giật ngắt quãng |
| R13 | **Tải:** gói `@sat/shared` tải ở mọi trang; chunk 3D chỉ bắt đầu sau khi trang mount (thác nước); font Trung 4 họ chữ, không subset | `vite.config.ts`; `src-*.js` 93 KB gz; font 330 – 1 155 KB | FCP 3,2 – 4,7 s trên máy yếu |
| R14 | **S24 mặc thử** dựng lại figure đồng bộ | long task 0,8 / 1,5 s | Giật khi bấm món |
| R15 | **Thời gian thực:** SSE thử lại cố định 2 s không jitter, `SILENCE_MS` 2,5 s dễ báo "mất kết nối" trên mạng di động, không dừng khi ẩn tab; server `findPath` đồng bộ trên lưới 810² không giới hạn tần suất, serialize mỗi người nhận một lần | `city-client.ts:26-29`, `temple-live.ts:26-29`; `city-hub.ts:166-169, 426-439` | Lỗi giữa chừng, tải server khi đông |
| R16 | **Tính năng bị cắt khi máy chậm** (trái nguyên tắc §1): S26 tắt mọi chuyển động trang trí; S32 bỏ lạy, người khác nhảy chỗ; S31 nhân vật nhảy chỗ; S24 / S25 dừng chuyển động; runner DPR ≤ 1,5 không bóng | `city-scene.ts:1405-1416`, `temple-scene.ts:755-766, 843, 875`, `story-scene.ts:583-594`, `booth-scene.ts:324-333`, `studio-scene.ts:394-400` | Điện thoại yếu bị mất tính năng |

Đã làm tốt, **giữ nguyên**: bóng tĩnh của bản đồ (`autoUpdate=false`), gộp hình học theo material (`Builder`), token instanced cho người chơi ở xa, pan gộp 1 lần / khung, nhãn chỉ ghi DOM khi đổi, giới hạn DPR, runner (pool vật cản, coin instanced, không shadow map, HUD ≤ 10 lần/s, dừng khi ẩn tab), `three` tách chunk lazy, font tải sau `load`, chat theo `visualViewport`.

---

## 4. Giải pháp theo giai đoạn

Mỗi việc = một task, một commit, test trước với code nền (`packages/*`, `components/*`). Cột "Đo" = chỉ số §1 dùng để xác nhận.

### P0 — Thắng nhanh, tác động lớn nhất (≈ 2 – 3 ngày)

| ID | Việc | Sửa | Đo |
|----|------|-----|----|
| P0-1 | **Vẽ theo nhu cầu cho S26** (R1): vẽ đủ 60 FPS chỉ khi pan / zoom / đi bộ / có người khác đi; vật trang trí (đài phun, cờ, đu quay, đèn) cập nhật 30 FPS; đứng yên hoàn toàn → không vẽ | `city-scene.ts` vòng lặp + cờ `dirty` | FPS / CPU khi đứng yên ≈ 0 %, FPS khi đi ≥ 55 (tầm trung) |
| P0-2 | **Đóng băng vật tĩnh** (R2): `matrixAutoUpdate = false` + `updateMatrix()` một lần cho mọi nhóm tĩnh; `scene.matrixWorldAutoUpdate` chỉ cho nhóm động | `city-scene.ts`, `story-scene.ts`, `temple-scene.ts`, `studio-scene.ts`, `booth-scene.ts` | `updateMatrixWorld` < 5 % CPU |
| P0-3 | **QA hook chỉ chạy khi có cờ QA** (R3): `data-village`, `data-city`, `qaPlaces`, `refreshChrome` chỉ khi `window.__SAT_QA__` (Playwright `addInitScript`) hoặc `?qa=1`; tính khi được hỏi | `VillageMap.tsx`, `city-scene.ts`, `CityLayer.tsx`, các màn có `data-*` hook | 0 lần `JSON.stringify` / s trên bản thật; **helpers QA** đặt cờ |
| P0-4 | **Bỏ blur trên canvas động** (R4): nền mờ pha sẵn (rgba) đạt cùng tương phản AA; bỏ `will-change` thường trực, chỉ bật lúc đang chạy animation | `village.css`, `city.css`, `missions.css` | Paint / composite time; lớp GPU < 20 |
| P0-5 | **Bóng & khử răng cưa theo thiết bị** (R1, R8): `PCFShadowMap` (three 0.186 đã bỏ PCFSoft — đang có cảnh báo), tắt antialias khi DPR ≥ 2, shadow map 2048 → 1024 trên điện thoại | các `*-scene.ts` | Lệnh vẽ / thời gian GPU |
| P0-6 | **Hết render React mỗi khung** (R11): zoom giữ trong ref, chỉ `setState` khi trạng thái nút đổi; vị trí nhãn / tag ghi thẳng `transform` khi đổi | `VillageMap.tsx`, `CityLayer.tsx`, `TemplePage.tsx` | DOM mutation / s khi pinch |
| P0-7 | **Hết cấp phát mỗi khung** (R12): vector / quaternion dùng lại | file ở R12 | GC pause trong profile |

### P1 — Tải & quay lại tức thì (≈ 3 – 4 ngày)

| ID | Việc | Sửa | Đo |
|----|------|-----|----|
| P1-1 | **Giữ bản đồ S26 sống trong cả phiên Giải trí** (R5): S27 / S31 / S32 / S24 / S25 mở bên trên, bản đồ chỉ tạm dừng vòng vẽ + giải phóng bớt GPU; quay lại = tiếp tục, không dựng lại; rời hẳn Giải trí mới dispose. Cần ADR (vòng đời scene) | `VillagePage.tsx`, routes Giải trí (layout giữ `VillageMap`), `city-scene.ts` pause / resume | Quay lại ≤ 0,5 s (tầm trung) |
| P1-2 | **Dựng bản đồ từng phần, nhường main thread** (R5): mỗi công trình / khu một lát (`scheduler.yield` / `requestIdleCallback`), `renderer.compileAsync`; hiện bản đồ sớm với khu trung tâm rồi thêm dần | `city-scene.ts`, `city-art.ts` (`Builder` dùng typed array cấp trước) | Long task ≤ 200 ms; 3D sẵn sàng ≤ 3 s |
| P1-3 | **Atlas bảng chữ** (R5): ~40 canvas 512 px → 1 – 2 texture atlas; biển cổng ≤ 1024 | `city-places.ts`, `city-town.ts`, `signMesh` | `signMesh` 437 ms → < 50 ms |
| P1-4 | **Lưới đi tính sẵn** (R5, R15): lưới 810² + BFS tính lúc build (nén RLE) hoặc trong Web Worker; dùng chung web / API | `packages/shared/src/city.ts` (test trước) | `buildWalkGrid` khỏi main thread |
| P1-5 | **Icon "Chỉ đường" lười** (R6): vẽ khi mở menu lần đầu, 1 icon / khung, `toBlob` / `createImageBitmap` + object URL, kích thước theo DPR ≤ 2 | `city-scene.ts`, `DirectionsMenu.tsx` | Không long task khi mở S26 |
| P1-6 | **Chia gói & tải trước** (R13): tách `city` / `conversation` / `temple` khỏi barrel `@sat/shared` (như alias `conversation-scripts`), prefetch chunk 3D khi rảnh ở S01 / S13 và khi chạm tab "Giải trí"; `three` + `city-scene` tải song song với route | `vite.config.ts`, `packages/shared` exports, `routes.tsx` | FCP trang khác giảm 93 KB gz; 3D sẵn sàng sớm hơn |
| P1-7 | **Font** (R13): tự host, subset Noto Sans SC theo bộ chữ thật dùng (từ vựng + nội dung tĩnh) + `unicode-range`, bỏ Noto Serif SC nếu không cần, `font-display: swap` + preload font Latin chính | `styles/`, `index.html` | Font ≤ 250 KB / màn |

### P2 — Từng màn 3D (≈ 4 – 5 ngày)

| ID | Việc | Sửa | Đo |
|----|------|-----|----|
| P2-1 | **S31:** gộp hình học tĩnh theo material cho mỗi nơi chốn (558 → < 150 lệnh vẽ), vẽ theo nhu cầu, bóng cập nhật khi nhân vật di chuyển, bộ điều chỉnh chất lượng (P2-6), bong bóng thoại chỉ ghi DOM khi đổi | `story-scene.ts`, `*-place.ts`, `*-art.ts`, `StoryStage.tsx` | ≥ 55 FPS tầm trung, ≥ 30 yếu |
| P2-2 | **S32:** giảm tam giác (337k → < 120k: mái, tre, lan can instanced / ít đoạn hơn), bóng theo nhu cầu, sửa dispose ramp | `temple-model.ts`, `temple-art.ts`, `temple-scene.ts` | 3D sẵn sàng ≤ 3,5 s máy yếu |
| P2-3 | **Chibi dùng chung** (R7, R14): cache figure theo mã, material dùng chung qua bảng màu, gộp mesh theo material (116 → ~10 lệnh vẽ / chibi), dựng 1 – 2 chibi / khung; S24 mặc thử chỉ thay phần đồ | `chibi/figure.ts` (code nền? — ghi rõ trong plan), `city-scene.ts`, `booth-scene.ts` | 20 người chơi: tầm trung ≥ 55 FPS; mặc thử không long task > 100 ms |
| P2-4 | **Thành phố — cập nhật theo id** (R7): store chỉ đẩy người thay đổi, không `JSON.stringify` cả danh sách | `CityLayer.tsx`, `city-store.ts` | DOM mutation / s với 20 bot |
| P2-5 | **S25 / S27 / S23:** vẽ theo nhu cầu cho studio và sảnh, bóng VSM của sảnh → blob / PCF, `gate-labels` cache độ rộng | `studio-scene.ts`, `chibi/preview-scene.ts`, `gate-labels.ts` | CPU khi đứng yên |
| P2-6 | **Chất lượng thích ứng thay cho cắt tính năng** (R16): một bộ điều chỉnh chung (`features/chibi/quality.ts`) đo thời gian khung thật và hạ dần **độ phân giải render (DPR 2 → 1,5 → 1,25 → 1)**, độ nét bóng, tần số vẽ vật trang trí (30 → 20 FPS) — **không bao giờ** tắt chuyển động, bỏ lạy hay cho nhân vật nhảy chỗ; nâng lại khi máy rảnh. Thay cho chế độ "still" ở S26 / S31 / S32 / S24 / S25 | các `*-scene.ts`, `frame-watchdog.ts` | FPS ≥ 30 máy yếu mà đủ tính năng — **cần spec change** (§6) |

### P3 — Không lỗi giữa chừng (≈ 2 ngày)

| ID | Việc | Sửa | Đo |
|----|------|-----|----|
| P3-1 | **Khôi phục ngữ cảnh 3D** (R9): bắt `webglcontextlost` (cả runner, sảnh), chờ `webglcontextrestored` rồi dựng lại scene, giữ vị trí / camera / chặng / lượt chơi; chỉ hiện màn lỗi nếu sau 3 s chưa khôi phục | mọi `*-scene.ts`, các trang | Mô phỏng `loseContext` + `restoreContext` → tiếp tục được |
| P3-2 | **Thử lại chunk** (R9): `import()` thử lại 2 lần (backoff 0,5 s / 1,5 s); 404 do chunk cũ sau deploy → tải lại trang một lần (cờ trong `sessionStorage`) | helper chung `lib/` (code nền, test trước) | Chặn chunk 1 lần → vẫn vào được |
| P3-3 | **Ghi log màn lỗi 3D** với lý do (`noWebGL`, `chunk`, `contextLost`, `init`) + thiết bị (UA rút gọn, DPR, kích thước) — không PII | `Scene3DError` + endpoint log hiện có | Có số liệu tỉ lệ lỗi thật |
| P3-4 | **Dọn rò rỉ** (R10): `forceContextLoss` + dispose texture `map` khi rời màn, chùa giữ ramp dùng chung | `city-scene.ts`, `temple-scene.ts`, `story-scene.ts`, `city-places.ts` | 3 vòng: heap ±0,5 MB, 1 ngữ cảnh WebGL sống |
| P3-5 | **SSE bền** (R15): backoff mũ có jitter (≤ 10 s), `SILENCE_MS` 4 – 5 s, dừng khi ẩn tab và nối lại khi hiện | `city-client.ts`, `temple-live.ts` | Mạng 4G chậm 5 phút: 0 lần "mất kết nối" giả |
| P3-6 | **Server thành phố** (R15): giới hạn & gộp lệnh đi (≤ 5 / s / người), serialize sự kiện một lần cho mọi người nhận, `findPath` dùng tem thế hệ thay vì `fill` 6 MB | `city-hub.ts`, `city.controller.ts`, `packages/shared/src/city.ts` | CPU server với 50 bot |

---

## 5. Đo lường & kiểm chứng

1. **Đưa bộ đo vào repo**: chuyển script đo (`scratchpad/perf/*.mjs`) thành `tests/perf/` (code nền) với 3 hồ sơ của §2 và ngân sách §1; lệnh `node .sdd/scripts/sdd.mjs run perf` (thêm vào toolchain contract — architect). Chạy trước / sau mỗi giai đoạn, lưu kết quả vào `docs/perf/runs/<ngày>/`.
2. **Thiết bị thật** — giả lập không hạ GPU: trước khi đóng P2, đo trên ít nhất 1 iPhone (iOS 15+) và 1 Android tầm trung / 1 Android yếu (máy thật hoặc dịch vụ cloud device); Safari Web Inspector / Chrome remote debugging.
3. **Không lùi**: thêm số FPS / thời gian tải vào CI ở dạng cảnh báo (không chặn) cho tới khi số ổn định.
4. **QA**: sau P0 – P3 mới chạy lại `/test-module` 017 – 024 — QA helpers phải đặt cờ `__SAT_QA__` (P0-3) và đọc hành vi mới (P2-6, P3-1).

---

## 6. Quy trình & thay đổi spec

- **Quyết định V26-99** (ghi `decisions.md`): ngân sách §1, nguyên tắc "không cắt tính năng trên điện thoại", khôi phục ngữ cảnh / thử lại chunk / log lỗi, giữ bản đồ sống trong phiên Giải trí.
- **Spec change** (product-analyst) cho: 019 AC-11.6 và các AC "still" của 022 / 024 / 017 / 018 (thay bằng chất lượng thích ứng — P2-6); AC màn lỗi 3D của 017 – 024 (chỉ sau 3 s không khôi phục — P3-1); NFR hiệu năng của từng module theo §1.
- **ADR**: (a) vòng đời scene Giải trí — giữ bản đồ sống, pause / resume (P1-1); (b) chiến lược vẽ theo nhu cầu + chất lượng thích ứng (P0-1, P2-6); (c) lưới đi tính sẵn dùng chung web / API (P1-4).
- Code nền (`packages/shared`, `apps/web/src/lib`, `components`) viết test trước; module dùng `/module NNN` như thường lệ.

## 7. Thứ tự & ước lượng

| Bước | Nội dung | Ước lượng | Phụ thuộc |
|------|----------|-----------|-----------|
| 0 | Owner duyệt §1 / §8, ghi V26-99, spec change, ADR | 0,5 ngày | — |
| 1 | P0-1 … P0-7 + đo lại | 2 – 3 ngày | 0 |
| 2 | P3-1 … P3-6 (an toàn trước, vì chạm cùng file P1) | 2 ngày | 1 |
| 3 | P1-1 … P1-7 + đo lại | 3 – 4 ngày | 1 |
| 4 | P2-1 … P2-6 + đo trên thiết bị thật | 4 – 5 ngày | 3 |
| 5 | Sửa QA helpers / script, chạy lại `/test-module` 017 – 024 | 1 – 2 ngày | 4 |

Số liệu thô (scratchpad, không commit): `C:\Users\CanhLN\AppData\Local\Temp\claude\36e93095f8df208a\457b3020-60b1-4d34-8c1f-e89702e05ccf\scratchpad\perf\out\` — `summary-table.txt`, `screens-*.json`, `back-*.json`, `leak-*.json`, `sse-*.json`, `robust-*.json`, `cpu-*.cpuprofile`, `steadyprof-*.json`, `static-chunks.json`, `shots/`.

## 8. Cần owner quyết

1. Thiết bị chuẩn và ngân sách ở §1 có đúng kỳ vọng không (đặc biệt "điện thoại yếu ≥ 30 FPS")?
2. Đồng ý **thay chế độ "still" (tắt chuyển động / nhảy chỗ) bằng chất lượng thích ứng** (hạ độ phân giải, không cắt tính năng)?
3. Đồng ý **giữ bản đồ sống** trong phiên Giải trí (tốn thêm bộ nhớ GPU khi đang ở màn con, đổi lại quay lại tức thì)?
4. Có máy thật / dịch vụ thiết bị đám mây để đo không (iPhone + Android tầm trung + Android yếu)?
5. Font: có được bỏ Noto Serif SC và chỉ subset chữ Hán đang dùng không?
