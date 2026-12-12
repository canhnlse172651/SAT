# Perf run 2026-12-10-1825 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 4,9 s | 0,3 s | 57,6 / 59,5 | 4 | 129 / 501k | 14,4 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":305,"longTasksMs":[199]},{"backToS26ReadyMs":238,"longTasksMs":[151]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 4921 | ≤ 3000 | WARN |
| S26 | fpsMean | 57,6 | ≥ 55 | PASS |
| S26 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S26 | jank100 | 4 | ≤ 0 | WARN |
| S26 | longTaskMax | 302 | ≤ 200 | WARN |
| S26 | backMs | 305 | ≤ 500 | PASS |

3 within budget, 3 WARN.
