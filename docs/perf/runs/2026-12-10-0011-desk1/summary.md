# Perf run 2026-12-10-0011 · desk1

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 3,1 s | 0,2 s | 59,9 / 59,9 | 0 | 122 / 413k | 13,8 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":167,"longTasksMs":[]},{"backToS26ReadyMs":74,"longTasksMs":[]}]}`

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 3113 | ≤ 1500 | WARN |
| S26 | fpsMean | 59,9 | ≥ 58 | PASS |
| S26 | fpsP5 | 59,9 | ≥ 55 | PASS |
| S26 | jank100 | 0 | ≤ 0 | PASS |
| S26 | longTaskMax | 221 | ≤ 100 | WARN |
| S26 | backMs | 167 | ≤ 300 | PASS |

4 within budget, 2 WARN.
