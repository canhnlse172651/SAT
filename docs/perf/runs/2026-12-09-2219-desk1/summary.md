# Perf run 2026-12-09-2219 · desk1

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 3,2 s | 0,2 s | 59,8 / 59,9 | 0 | 131 / 404k | 13,7 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":63,"longTasksMs":[]},{"backToS26ReadyMs":57,"longTasksMs":[]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 3154 | ≤ 1500 | WARN |
| S26 | fpsMean | 59,8 | ≥ 58 | PASS |
| S26 | fpsP5 | 59,9 | ≥ 55 | PASS |
| S26 | jank100 | 0 | ≤ 0 | PASS |
| S26 | longTaskMax | 224 | ≤ 100 | WARN |
| S26 | backMs | 63 | ≤ 300 | PASS |

4 within budget, 2 WARN.
