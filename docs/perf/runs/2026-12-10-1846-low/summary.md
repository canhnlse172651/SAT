# Perf run 2026-12-10-1846 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 10,4 s | 0,6 s | 48,3 / 29,9 | 8 | 117 / 385k | 13,4 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":597,"longTasksMs":[332,71,64,54]},{"backToS26ReadyMs":403,"longTasksMs":[213,54]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 10388 | ≤ 5000 | WARN |
| S26 | fpsMean | 48,3 | ≥ 30 | PASS |
| S26 | fpsP5 | 29,9 | ≥ 25 | PASS |
| S26 | jank100 | 8 | ≤ 1 | WARN |
| S26 | longTaskMax | 585 | ≤ 300 | WARN |
| S26 | backMs | 597 | ≤ 1000 | PASS |

3 within budget, 3 WARN.
