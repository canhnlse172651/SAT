# Perf run 2026-12-10-1632 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 4,4 s | 0,3 s | 57,5 / 59,5 | 2 | 129 / 523k | 14,8 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":293,"longTasksMs":[169]},{"backToS26ReadyMs":253,"longTasksMs":[164]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 4410 | ≤ 3000 | WARN |
| S26 | fpsMean | 57,5 | ≥ 55 | PASS |
| S26 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S26 | jank100 | 2 | ≤ 0 | WARN |
| S26 | longTaskMax | 345 | ≤ 200 | WARN |
| S26 | backMs | 293 | ≤ 500 | PASS |

3 within budget, 3 WARN.
