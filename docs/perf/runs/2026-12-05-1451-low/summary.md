# Perf run 2026-12-05-1451 · low

GPU: ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E92) Direct3D11 vs_5_0 ps_5_0, D3D11)

| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |
|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|
| S26 | 9,1 s | 0,4 s | 52,1 / 29,9 | 6 | 117 / 374k | 13,3 MB |
| S27 | 3,4 s | 0,4 s | 59,6 / 59,5 | 0 | 29 / 8k | 7,3 MB |
| S23 | 3,4 s | 0,3 s | 58,6 / 59,5 | 0 | 63 / 6k | 9,9 MB |
| S24 | 5,2 s | 0,5 s | 55,6 / 59,5 | 1 | 71 / 9k | 10,1 MB |
| S25 | 3,2 s | 0,4 s | 57,3 / 59,5 | 0 | 105 / 36k | 9,8 MB |
| S31 | 9,5 s | 0,3 s | 52,9 / 30 | 2 | 55 / 140k | 11,4 MB |
| S32 | 6,6 s | 0,5 s | 56,4 / 59,5 | 0 | 118 / 105k | 10,6 MB |

## Other suites

- **back**: `{"rows":[{"backToS26ReadyMs":461,"longTasksMs":[280,52,52]},{"backToS26ReadyMs":333,"longTasksMs":[207]}]}`

### Warm loads (second visit, HTTP cache warm)

| Screen | Cold ready | Warm ready | Cold KB | Warm KB | Warm requests from cache | Warm longest task |
|--------|------------|------------|---------|---------|--------------------------|-------------------|
| S26 | 9,3 s | 6,4 s | 791 | 12 | 70 / 86 | 0,5 s |
| S27 | 3,3 s | 2,1 s | 464 | 145 | 57 / 63 | 0,3 s |
| S23 | 3,2 s | 2,1 s | 464 | 145 | 57 / 63 | 0,3 s |
| S24 | 5,3 s | 3,2 s | 592 | 4 | 58 / 63 | 0,5 s |
| S25 | 3,5 s | 2,8 s | 598 | 4 | 57 / 62 | 0,8 s |
| S31 | 9 s | 6,3 s | 826 | 6 | 77 / 85 | 0,3 s |
| S32 | 6,6 s | 4 s | 612 | 6 | 65 / 72 | 0,4 s |

## Budgets

| Screen | Metric | Value | Budget | |
|--------|--------|-------|--------|---|
| S26 | readyMs | 9079 | ≤ 5000 | WARN |
| S26 | fpsMean | 52,1 | ≥ 30 | PASS |
| S26 | fpsP5 | 29,9 | ≥ 25 | PASS |
| S26 | jank100 | 6 | ≤ 1 | WARN |
| S26 | longTaskMax | 443 | ≤ 300 | WARN |
| S26 | backMs | 461 | ≤ 1000 | PASS |
| S27 | readyMs | 3437 | ≤ 3500 | PASS |
| S27 | fpsMean | 59,6 | ≥ 30 | PASS |
| S27 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S27 | jank100 | 0 | ≤ 1 | PASS |
| S27 | longTaskMax | 373 | ≤ 300 | WARN |
| S23 | readyMs | 3356 | ≤ 3500 | PASS |
| S23 | fpsMean | 58,6 | ≥ 30 | PASS |
| S23 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S23 | jank100 | 0 | ≤ 1 | PASS |
| S23 | longTaskMax | 283 | ≤ 300 | PASS |
| S24 | readyMs | 5227 | ≤ 3500 | WARN |
| S24 | fpsMean | 55,6 | ≥ 30 | PASS |
| S24 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S24 | jank100 | 1 | ≤ 1 | PASS |
| S24 | longTaskMax | 467 | ≤ 300 | WARN |
| S25 | readyMs | 3218 | ≤ 3500 | PASS |
| S25 | fpsMean | 57,3 | ≥ 30 | PASS |
| S25 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S25 | jank100 | 0 | ≤ 1 | PASS |
| S25 | longTaskMax | 415 | ≤ 300 | WARN |
| S31 | readyMs | 9490 | ≤ 3500 | WARN |
| S31 | fpsMean | 52,9 | ≥ 30 | PASS |
| S31 | fpsP5 | 30 | ≥ 25 | PASS |
| S31 | jank100 | 2 | ≤ 1 | WARN |
| S31 | longTaskMax | 253 | ≤ 300 | PASS |
| S32 | readyMs | 6614 | ≤ 3500 | WARN |
| S32 | fpsMean | 56,4 | ≥ 30 | PASS |
| S32 | fpsP5 | 59,5 | ≥ 25 | PASS |
| S32 | jank100 | 0 | ≤ 1 | PASS |
| S32 | longTaskMax | 510 | ≤ 300 | WARN |

25 within budget, 11 WARN.
