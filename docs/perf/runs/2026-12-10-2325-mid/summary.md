# Perf run 2026-12-10-2325 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 4,1 s | 0,3 s | 58,2 / 59,5 | 4 | 129 / 501k | 14,4 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":248,"longTasksMs":[150]},{"backToS26ReadyMs":259,"longTasksMs":[168]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 4096 | ≤ 3000 | WARN |
| S26 | fpsMean | 58,2 | ≥ 55 | PASS |
| S26 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S26 | jank100 | 4 | ≤ 0 | WARN |
| S26 | longTaskMax | 256 | ≤ 200 | WARN |
| S26 | backMs | 259 | ≤ 500 | PASS |

3 within budget, 3 WARN.
