# Perf run 2026-12-05-0142 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 5,7 s | 0,5 s | 54,1 / 30 | 3 | 350 / 697k | 15,8 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":248,"longTasksMs":[184]},{"backToS26ReadyMs":231,"longTasksMs":[154]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 5694 | ≤ 3000 | WARN |
| S26 | fpsMean | 54,1 | ≥ 55 | WARN |
| S26 | fpsP5 | 30 | ≥ 45 | WARN |
| S26 | jank100 | 3 | ≤ 0 | WARN |
| S26 | longTaskMax | 476 | ≤ 200 | WARN |
| S26 | backMs | 248 | ≤ 500 | PASS |
| S26 | heapGrowthMB | 3,5 | ≤ 2 | WARN |

1 within budget, 6 WARN.
