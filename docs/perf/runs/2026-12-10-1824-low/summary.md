# Perf run 2026-12-10-1824 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 10,2 s | 0,5 s | 46,7 / 29,9 | 6 | 118 / 439k | 14,4 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":526,"longTasksMs":[297,97,55,52]},{"backToS26ReadyMs":455,"longTasksMs":[263,57]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 10210 | ≤ 5000 | WARN |
| S26 | fpsMean | 46,7 | ≥ 30 | PASS |
| S26 | fpsP5 | 29,9 | ≥ 25 | PASS |
| S26 | jank100 | 6 | ≤ 1 | WARN |
| S26 | longTaskMax | 475 | ≤ 300 | WARN |
| S26 | backMs | 526 | ≤ 1000 | PASS |

3 within budget, 3 WARN.
