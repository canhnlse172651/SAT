# Perf run 2026-12-05-1429 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S31 | 10,1 s | 0,3 s | 35,5 / 15 | 4 | 55 / 140k | 11,3 MB |
| S24 | 5,6 s | 0,5 s | 53,6 / 30,1 | 3 | 71 / 9k | 10,1 MB |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S31 | readyMs | 10116 | ≤ 3500 | WARN |
| S31 | fpsMean | 35,5 | ≥ 30 | PASS |
| S31 | fpsP5 | 15 | ≥ 25 | WARN |
| S31 | jank100 | 4 | ≤ 1 | WARN |
| S31 | longTaskMax | 316 | ≤ 300 | WARN |
| S24 | readyMs | 5577 | ≤ 3500 | WARN |
| S24 | fpsMean | 53,6 | ≥ 30 | PASS |
| S24 | fpsP5 | 30,1 | ≥ 25 | PASS |
| S24 | jank100 | 3 | ≤ 1 | WARN |
| S24 | longTaskMax | 545 | ≤ 300 | WARN |

3 within budget, 7 WARN.
