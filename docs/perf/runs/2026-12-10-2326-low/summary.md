# Perf run 2026-12-10-2326 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 9 s | 0,4 s | 51,7 / 30 | 6 | 118 / 487k | 14,3 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":405,"longTasksMs":[249,53,50]},{"backToS26ReadyMs":311,"longTasksMs":[192]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 8960 | ≤ 5000 | WARN |
| S26 | fpsMean | 51,7 | ≥ 30 | PASS |
| S26 | fpsP5 | 30 | ≥ 25 | PASS |
| S26 | jank100 | 6 | ≤ 1 | WARN |
| S26 | longTaskMax | 351 | ≤ 300 | WARN |
| S26 | backMs | 405 | ≤ 1000 | PASS |

3 within budget, 3 WARN.
