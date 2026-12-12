# Perf run 2026-12-05-1437 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S31 | 9,6 s | 0,3 s | 48,4 / 29,9 | 2 | 55 / 140k | 11,4 MB |
| S24 | 5,2 s | 0,4 s | 55,4 / 59,5 | 3 | 71 / 9k | 10,1 MB |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S31 | readyMs | 9550 | ≤ 3500 | WARN |
| S31 | fpsMean | 48,4 | ≥ 30 | PASS |
| S31 | fpsP5 | 29,9 | ≥ 25 | PASS |
| S31 | jank100 | 2 | ≤ 1 | WARN |
| S31 | longTaskMax | 287 | ≤ 300 | PASS |
| S24 | readyMs | 5228 | ≤ 3500 | WARN |
| S24 | fpsMean | 55,4 | ≥ 30 | PASS |
| S24 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S24 | jank100 | 3 | ≤ 1 | WARN |
| S24 | longTaskMax | 445 | ≤ 300 | WARN |

5 within budget, 5 WARN.
