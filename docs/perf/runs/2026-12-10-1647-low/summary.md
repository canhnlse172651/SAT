# Perf run 2026-12-10-1647 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 8,5 s | 0,4 s | 50,7 / 29,9 | 9 | 118 / 501k | 14,4 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":443,"longTasksMs":[261,64]},{"backToS26ReadyMs":292,"longTasksMs":[184]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 8547 | ≤ 5000 | WARN |
| S26 | fpsMean | 50,7 | ≥ 30 | PASS |
| S26 | fpsP5 | 29,9 | ≥ 25 | PASS |
| S26 | jank100 | 9 | ≤ 1 | WARN |
| S26 | longTaskMax | 403 | ≤ 300 | WARN |
| S26 | backMs | 443 | ≤ 1000 | PASS |

3 within budget, 3 WARN.
