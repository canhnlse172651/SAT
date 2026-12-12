# Perf run 2026-12-10-1844 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 10,3 s | 0,6 s | 48,1 / 29,9 | 8 | 117 / 390k | 13,3 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":569,"longTasksMs":[298,70,57,52]},{"backToS26ReadyMs":419,"longTasksMs":[241,50,54,69]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 10295 | ≤ 5000 | WARN |
| S26 | fpsMean | 48,1 | ≥ 30 | PASS |
| S26 | fpsP5 | 29,9 | ≥ 25 | PASS |
| S26 | jank100 | 8 | ≤ 1 | WARN |
| S26 | longTaskMax | 559 | ≤ 300 | WARN |
| S26 | backMs | 569 | ≤ 1000 | PASS |

3 within budget, 3 WARN.
