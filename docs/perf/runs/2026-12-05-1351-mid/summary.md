# Perf run 2026-12-05-1351 · mid

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 4,4 s | 0,4 s | – / – | – | – / – | – |
| S27 | 1,8 s | 0,3 s | – / – | – | – / – | – |
| S23 | 1,6 s | 0,3 s | – / – | – | – / – | – |
| S24 | 2,3 s | 0,2 s | – / – | – | – / – | – |
| S25 | 1,9 s | 0,4 s | – / – | – | – / – | – |
| S31 | 4 s | 0,3 s | – / – | – | – / – | – |
| S32 | 2,5 s | 0,3 s | – / – | – | – / – | – |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 4407 | ≤ 3000 | WARN |
| S26 | longTaskMax | 393 | ≤ 200 | WARN |
| S27 | readyMs | 1752 | ≤ 2000 | PASS |
| S27 | longTaskMax | 275 | ≤ 200 | WARN |
| S23 | readyMs | 1626 | ≤ 2000 | PASS |
| S23 | longTaskMax | 286 | ≤ 200 | WARN |
| S24 | readyMs | 2262 | ≤ 2000 | WARN |
| S24 | longTaskMax | 196 | ≤ 200 | PASS |
| S25 | readyMs | 1941 | ≤ 2000 | PASS |
| S25 | longTaskMax | 367 | ≤ 200 | WARN |
| S31 | readyMs | 4031 | ≤ 2000 | WARN |
| S31 | longTaskMax | 305 | ≤ 200 | WARN |
| S32 | readyMs | 2481 | ≤ 2000 | WARN |
| S32 | longTaskMax | 269 | ≤ 200 | WARN |

4 within budget, 10 WARN.
