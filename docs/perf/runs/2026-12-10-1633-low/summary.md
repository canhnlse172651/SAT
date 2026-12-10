# Perf run 2026-12-10-1633 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 9,6 s | 0,9 s | 50,7 / 29,9 | 5 | 118 / 522k | 14,8 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":431,"longTasksMs":[207,56,51]},{"backToS26ReadyMs":411,"longTasksMs":[212,55,94,50]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 9647 | ≤ 5000 | WARN |
| S26 | fpsMean | 50,7 | ≥ 30 | PASS |
| S26 | fpsP5 | 29,9 | ≥ 25 | PASS |
| S26 | jank100 | 5 | ≤ 1 | WARN |
| S26 | longTaskMax | 866 | ≤ 300 | WARN |
| S26 | backMs | 431 | ≤ 1000 | PASS |

3 within budget, 3 WARN.
