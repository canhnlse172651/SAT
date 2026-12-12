# Perf run 2026-12-05-1143 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 5,7 s | 0,5 s | 53,1 / 29,9 | 3 | 350 / 697k | 15,9 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":191,"longTasksMs":[167,56]},{"backToS26ReadyMs":340,"longTasksMs":[210,61,71,61]}]}`
- **sse**: `{"rows":[{"bots":0,"sseEventsPerSec":1,"sseKBPerSec":0.03,"fps":59.7,"p5":59.5,"p95ms":16.8,"jank100":0,"longTaskMax":0,"mutPerSec":14.5,"draws":350,"scene":"3d","heapMB":28.4},{"bots":5,"sseEventsPerSec":1.9,"sseKBPerSec":0.2,"fps":56.1,"p5":30,"p95ms":33.3,"jank100":0,"longTaskMax":0,"mutPerSec":14.6,"draws":350,"scene":"3d","heapMB":18.7},{"bots":20,"sseEventsPerSec":4.5,"sseKBPerSec":0.66,"fps":48.7,"p5":29.9,"p95ms":33.4,"jank100":0,"longTaskMax":0,"mutPerSec":55.8,"draws":379,"scene":"3d","heapMB":34.1}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 5652 | ≤ 3000 | WARN |
| S26 | fpsMean | 53,1 | ≥ 55 | WARN |
| S26 | fpsP5 | 29,9 | ≥ 45 | WARN |
| S26 | jank100 | 3 | ≤ 0 | WARN |
| S26 | longTaskMax | 485 | ≤ 200 | WARN |
| S26 | backMs | 340 | ≤ 500 | PASS |

1 within budget, 5 WARN.
