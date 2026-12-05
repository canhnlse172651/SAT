# Perf run 2026-12-05-0109 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 12 s | 0,8 s | 36 / 20 | 6 | 343 / 696k | 15,3 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":475,"longTasksMs":[324,67,67,55]},{"backToS26ReadyMs":423,"longTasksMs":[263,73,64]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 12009 | ≤ 5000 | WARN |
| S26 | fpsMean | 36 | ≥ 30 | PASS |
| S26 | fpsP5 | 20 | ≥ 25 | WARN |
| S26 | jank100 | 6 | ≤ 1 | WARN |
| S26 | longTaskMax | 761 | ≤ 300 | WARN |
| S26 | backMs | 475 | ≤ 1000 | PASS |
| S26 | heapGrowthMB | 3,8 | ≤ 2 | WARN |

2 within budget, 5 WARN.
