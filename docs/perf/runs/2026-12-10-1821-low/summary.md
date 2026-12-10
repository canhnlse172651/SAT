# Perf run 2026-12-10-1821 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 9,9 s | 0,5 s | 44,7 / 20 | 9 | 119 / 395k | 14,3 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":452,"longTasksMs":[267,60,50]},{"backToS26ReadyMs":417,"longTasksMs":[256,56]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 9871 | ≤ 5000 | WARN |
| S26 | fpsMean | 44,7 | ≥ 30 | PASS |
| S26 | fpsP5 | 20 | ≥ 25 | WARN |
| S26 | jank100 | 9 | ≤ 1 | WARN |
| S26 | longTaskMax | 525 | ≤ 300 | WARN |
| S26 | backMs | 452 | ≤ 1000 | PASS |

2 within budget, 4 WARN.
