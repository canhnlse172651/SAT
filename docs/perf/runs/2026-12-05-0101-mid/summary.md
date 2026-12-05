# Perf run 2026-12-05-0101 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 6,8 s | 0,9 s | 38,7 / 20 | 8 | 350 / 697k | 15,4 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":438,"longTasksMs":[211,66,75,58,62,95]},{"backToS26ReadyMs":464,"longTasksMs":[284,108,72,69]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 6834 | ≤ 3000 | WARN |
| S26 | fpsMean | 38,7 | ≥ 55 | WARN |
| S26 | fpsP5 | 20 | ≥ 45 | WARN |
| S26 | jank100 | 8 | ≤ 0 | WARN |
| S26 | longTaskMax | 927 | ≤ 200 | WARN |
| S26 | backMs | 464 | ≤ 500 | PASS |
| S26 | heapGrowthMB | 3,7 | ≤ 2 | WARN |

1 within budget, 6 WARN.
