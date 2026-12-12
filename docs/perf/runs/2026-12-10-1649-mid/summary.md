# Perf run 2026-12-10-1649 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 3,7 s | 0,2 s | 58,2 / 59,5 | 3 | 129 / 501k | 14,4 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":320,"longTasksMs":[191]},{"backToS26ReadyMs":254,"longTasksMs":[157]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 3664 | ≤ 3000 | WARN |
| S26 | fpsMean | 58,2 | ≥ 55 | PASS |
| S26 | fpsP5 | 59,5 | ≥ 45 | PASS |
| S26 | jank100 | 3 | ≤ 0 | WARN |
| S26 | longTaskMax | 245 | ≤ 200 | WARN |
| S26 | backMs | 320 | ≤ 500 | PASS |

3 within budget, 3 WARN.
