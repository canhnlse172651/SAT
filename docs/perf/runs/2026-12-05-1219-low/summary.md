# Perf run 2026-12-05-1219 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S32 | 6,6 s | 0,9 s | 57,3 / 59,5 | 0 | 115 / 105k | 10,7 MB |
| S24 | 5,3 s | 0,4 s | 56 / 59,5 | 2 | 71 / 9k | 10 MB |
| S25 | 3,5 s | 0,5 s | 58,4 / 59,5 | 0 | 105 / 36k | 9,8 MB |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S32 | readyMs | 6594 | ≤ 3500 | WARN |
| S32 | fpsMean | 57,3 | ≥ 30 | PASS |
| S32 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S32 | jank100 | 0 | ≤ 1 | PASS |
| S32 | longTaskMax | 932 | ≤ 300 | WARN |
| S24 | readyMs | 5284 | ≤ 3500 | WARN |
| S24 | fpsMean | 56 | ≥ 30 | PASS |
| S24 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S24 | jank100 | 2 | ≤ 1 | WARN |
| S24 | longTaskMax | 364 | ≤ 300 | WARN |
| S25 | readyMs | 3474 | ≤ 3500 | PASS |
| S25 | fpsMean | 58,4 | ≥ 30 | PASS |
| S25 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S25 | jank100 | 0 | ≤ 1 | PASS |
| S25 | longTaskMax | 526 | ≤ 300 | WARN |

9 within budget, 6 WARN.
