# Perf run 2026-12-05-0106 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 5,6 s | 0,5 s | 53,9 / 30 | 3 | 350 / 697k | 15,4 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":265,"longTasksMs":[177]},{"backToS26ReadyMs":195,"longTasksMs":[137]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 5579 | ≤ 3000 | WARN |
| S26 | fpsMean | 53,9 | ≥ 55 | WARN |
| S26 | fpsP5 | 30 | ≥ 45 | WARN |
| S26 | jank100 | 3 | ≤ 0 | WARN |
| S26 | longTaskMax | 493 | ≤ 200 | WARN |
| S26 | backMs | 265 | ≤ 500 | PASS |
| S26 | heapGrowthMB | 3,7 | ≤ 2 | WARN |

1 within budget, 6 WARN.
