# Perf run 2026-12-05-1242 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 5,4 s | 0,5 s | 58,2 / 59,5 | 3 | 128 / 402k | 15,2 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":256,"longTasksMs":[179]},{"backToS26ReadyMs":205,"longTasksMs":[149]}]}`
- **sse**: `{"rows":[{"bots":0,"sseEventsPerSec":1,"sseKBPerSec":0.03,"fps":60,"p5":59.5,"p95ms":16.8,"jank100":0,"longTaskMax":0,"mutPerSec":12.9,"draws":122,"scene":"3d","heapMB":23.7},{"bots":5,"sseEventsPerSec":1.9,"sseKBPerSec":0.17,"fps":59.9,"p5":59.9,"p95ms":16.7,"jank100":0,"longTaskMax":0,"mutPerSec":13.9,"draws":122,"scene":"3d","heapMB":15.6},{"bots":20,"sseEventsPerSec":4.7,"sseKBPerSec":0.62,"fps":59.9,"p5":59.9,"p95ms":16.7,"jank100":0,"longTaskMax":0,"mutPerSec":27.2,"draws":132,"scene":"3d","heapMB":20.8}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 5390 | ≤ 3000 | WARN |
| S26 | fpsMean | 58,2 | ≥ 55 | PASS |
| S26 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S26 | jank100 | 3 | ≤ 0 | WARN |
| S26 | longTaskMax | 534 | ≤ 200 | WARN |
| S26 | backMs | 256 | ≤ 500 | PASS |
| S26 | heapGrowthMB | 4,3 | ≤ 2 | WARN |

3 within budget, 4 WARN.
