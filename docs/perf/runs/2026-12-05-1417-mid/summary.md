# Perf run 2026-12-05-1417 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 4 s | 0,3 s | 58,4 / 59,5 | 2 | 128 / 402k | 13,4 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":253,"longTasksMs":[155]},{"backToS26ReadyMs":196,"longTasksMs":[122]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 3977 | ≤ 3000 | WARN |
| S26 | fpsMean | 58,4 | ≥ 55 | PASS |
| S26 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S26 | jank100 | 2 | ≤ 0 | WARN |
| S26 | longTaskMax | 266 | ≤ 200 | WARN |
| S26 | backMs | 253 | ≤ 500 | PASS |
| S26 | heapGrowthMB | 4,4 | ≤ 2 | WARN |

3 within budget, 4 WARN.
