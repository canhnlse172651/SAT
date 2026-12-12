# Perf run 2026-12-09-2218 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 5,8 s | 0,3 s | 58,5 / 59,5 | 1 | 129 / 410k | 14,3 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":252,"longTasksMs":[156]},{"backToS26ReadyMs":218,"longTasksMs":[134]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 5824 | ≤ 3000 | WARN |
| S26 | fpsMean | 58,5 | ≥ 55 | PASS |
| S26 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S26 | jank100 | 1 | ≤ 0 | WARN |
| S26 | longTaskMax | 261 | ≤ 200 | WARN |
| S26 | backMs | 252 | ≤ 500 | PASS |

3 within budget, 3 WARN.
