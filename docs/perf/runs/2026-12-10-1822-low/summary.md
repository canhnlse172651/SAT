# Perf run 2026-12-10-1822 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 10,8 s | 0,5 s | 45,2 / 20 | 9 | 118 / 427k | 14,4 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":575,"longTasksMs":[324,69,63,66,55]},{"backToS26ReadyMs":496,"longTasksMs":[270,57,66]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 10759 | ≤ 5000 | WARN |
| S26 | fpsMean | 45,2 | ≥ 30 | PASS |
| S26 | fpsP5 | 20 | ≥ 25 | WARN |
| S26 | jank100 | 9 | ≤ 1 | WARN |
| S26 | longTaskMax | 549 | ≤ 300 | WARN |
| S26 | backMs | 575 | ≤ 1000 | PASS |

2 within budget, 4 WARN.
