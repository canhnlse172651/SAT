# Perf run 2026-12-05-0025 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 7 s | 3,3 s | 52,5 / 30 | 4 | 349 / 697k | 15,3 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":3598,"longTasksMs":[174,2542,701,116,105,102,91,300,80]},{"backToS26ReadyMs":2906,"longTasksMs":[181,2015,594,88,111,106,95,114,133,191]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 7043 | ≤ 3000 | WARN |
| S26 | fpsMean | 52,5 | ≥ 55 | WARN |
| S26 | fpsP5 | 30 | ≥ 45 | WARN |
| S26 | jank100 | 4 | ≤ 0 | WARN |
| S26 | longTaskMax | 3309 | ≤ 200 | WARN |
| S26 | backMs | 3598 | ≤ 500 | WARN |
| S26 | heapGrowthMB | 5,3 | ≤ 2 | WARN |

0 within budget, 7 WARN.
