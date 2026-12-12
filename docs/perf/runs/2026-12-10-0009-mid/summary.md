# Perf run 2026-12-10-0009 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 5,8 s | 0,3 s | 58,4 / 59,5 | 2 | 129 / 457k | 14,4 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":271,"longTasksMs":[171]},{"backToS26ReadyMs":198,"longTasksMs":[121]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 5782 | ≤ 3000 | WARN |
| S26 | fpsMean | 58,4 | ≥ 55 | PASS |
| S26 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S26 | jank100 | 2 | ≤ 0 | WARN |
| S26 | longTaskMax | 286 | ≤ 200 | WARN |
| S26 | backMs | 271 | ≤ 500 | PASS |

3 within budget, 3 WARN.
