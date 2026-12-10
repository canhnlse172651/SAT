# Perf run 2026-12-10-1827 · desk1

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 2,1 s | 0,3 s | 59,7 / 59,5 | 0 | 122 / 426k | 13,8 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":173,"longTasksMs":[]},{"backToS26ReadyMs":168,"longTasksMs":[]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 2115 | ≤ 1500 | WARN |
| S26 | fpsMean | 59,7 | ≥ 58 | PASS |
| S26 | fpsP5 | 59,5 | ≥ 55 | PASS |
| S26 | jank100 | 0 | ≤ 0 | PASS |
| S26 | longTaskMax | 293 | ≤ 100 | WARN |
| S26 | backMs | 173 | ≤ 300 | PASS |

4 within budget, 2 WARN.
