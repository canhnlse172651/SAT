---
status: proposed
date: 2026-12-05
deciders: architect
feature: 019
---

# ADR-0014: The S26 map stays alive for the whole Giải trí visit — parked, not rebuilt, and built in slices

## Context and Problem Statement

Decision V26-99 (plan `docs/perf/2026-12-04-giai-tri-performance-plan.md`, §1, R5, P1-1 – P1-3, P1-5) asks for "back to
S26 ≤ 0,5 s" on a mid-range phone, S26 3D-ready ≤ 3 s and no main-thread task over 200 ms. Measured 2026-12-05 (perf
harness, profile `mid`): S26 ready 7 s, longest task 3,3 s, **back to S26 from S31 2,9 – 3,6 s** and +5,3 MB heap after
three S26 ↔ S31 / S32 / S27 cycles. Every child screen of the map — S27 lobbies, S28, S31 (all topics), S32, and S23 /
S24 / S25 under `/tu-hoc/…` — is a separate route, so leaving S26 unmounts `VillagePage` and disposes the scene, and
every return builds the whole town again (29 buildings, ~40 canvas signs, the walk grid, shader programs, GPU uploads).
The build itself ran as one synchronous task.

The return must still behave as specified: 019 AC-12.2 / AC-4.3 (the chibi stands at the door of the building the HV
came back from, the view opens at 50 % on it), AC-4.7 (the loading screen closes on the first drawn frame), 020 AC-1.4
(leaving S26 for any screen leaves the online city; the HV is not shown to others until S26 opens again).

## Decision Drivers

- Back to S26 ≤ 0,5 s (mid), with exactly the same visible behaviour on return (019, 020, 021 – 024).
- No main-thread task > 200 ms while S26 opens; the loading screen must keep animating.
- GPU memory: a phone must not hold a second large scene forever (iOS reloads tabs that hold too much).
- Simplicity (constitution IV): no new dependency, page code (focus, stores, 020 city layer, 023 missions) unchanged.

## Considered Options

1. **Keep the scene object, not the page**: on unmount `VillageMap` *parks* the scene handle in a small keeper
   (`apps/web/src/lib/scene-keeper.ts`); the next `VillageMap` mount *takes* it and re-attaches its canvas.
2. A Giải trí layout route that keeps `VillagePage` mounted (hidden) while child routes render over it.
3. Keep rebuilding, but faster (progressive build only).

## Decision Outcome

Chosen option 1, combined with a progressive build (option 3) for the first open.

**Keep-alive (P1-1).** `VillageHandle.park()` stops the render loop, drops the page's callbacks, ends a walk, removes
the other HVs (the HV left the city — the city layer itself still unmounts with the page, so 020's leave rules are
untouched), shrinks the drawing buffer to 1 × 1 and detaches the canvas; the town, its GPU buffers, textures, the static
shadow map and the "Chỉ đường" icons stay. `attach(host, options)` puts the canvas in the new page, takes the new
callbacks and opens the map exactly like a first visit — chibi at `startPoint(start)` facing `startFacing(start)`
(AC-12.2), view at 50 % on it (AC-4.3), `onDrawn` after the first frame (AC-4.7) — without building anything. The keeper
holds one value per key with a `keep(path)` predicate: the root layout calls `noteRoute(pathname)` on every navigation and
a parked value whose predicate rejects the new path is disposed (leaving the visit = S01, Tự học hub, any GV / HV screen,
sign-out). The visit is `/giai-tri/…` (S26 – S32), `/tu-hoc/tro-choi/…` (S22 redirect, S23, S25) and `/tu-hoc/cua-hang`
(S24). A parked value is also disposed after the page has been hidden for 60 s (app in the background), and a parked map
whose WebGL context was lost is rebuilt instead of reused. Unchanged figures are not rebuilt on return.

**Progressive build (P1-2, P1-3, P1-5).** `mountVillage` became `buildVillage(host, options, gone)`: the town, the civic
layouts and the forecourts are step generators, every item is its own step, and the build gives the main thread back
(`yieldToMain`: `scheduler.yield()`, else a `MessageChannel` task) after ~40 ms of work. Before the first frame each
texture is uploaded in its own task, shader programs are compiled with `renderer.compileAsync`, and the geometry is
uploaded part by part (the whole map seen from above into a 1-px viewport, ≤ 150 k vertices per task, the shadow pass
included) under the loading screen; the first visible frame only draws. The `Builder` writes typed arrays read straight
from the shared shapes, pooled between batches, with bounds computed in one pass. The ~40 signs and the clock faces are
drawn into one or two 2048² atlases (`sign-atlas.ts`, 496-px drawings, 16-px gutters, mipmaps) instead of a canvas
each. The walk grid stays one task of its own before the first frame (NFR-2: the first tap must walk at once; P1-4
precomputes it). The "Chỉ đường" icons are rendered a few per frame after the map shows (a small CPU budget), taken as
one `ImageBitmap` per frame and encoded to PNG data URLs by a worker (`icon-encoder.worker.ts`, OffscreenCanvas; the CSP
allows `data:` images; `toBlob` fallback), at a pixel ratio ≤ 2 (NFR-10 states 1 × and 2 ×).

### Consequences

- Good: back to S26 is an attach + one frame (0,23 – 0,27 s on the mid profile, 0,42 – 0,48 s on low, was 2,9 – 5,2 s);
  no rebuild long tasks on return; heap growth over 3 visits 5,3 → 3,5 MB; the build's slices stay under ~200 ms (mid)
  apart from the walk grid.
- Good: the keeper is generic, tested foundation code; page components keep their lifecycle (focus, stores, SSE).
- Bad: while a child screen of the visit shows, the town's GPU buffers (~tens of MB) stay allocated next to the child's
  own scene — the trade-off V26-99 accepted ("tốn thêm bộ nhớ GPU khi đang ở màn con"). Mitigated: 1 × 1 drawing buffer
  while parked, disposal after 60 s in the background and on leaving the visit.
- Bad: the first S26 open still costs the whole build (now sliced, ~5,6 s ready on the mid profile against a 3 s
  budget); the rest depends on the chunk download (P1-6), the walk grid (P1-4, still one ~0,5 s task) and the build's
  CPU cost. Showing the map before the outskirts are built was not done: QA and taps on far buildings expect every
  building to exist once the loading screen closes.
- Follow-up: P1-4 (precomputed walk grid) removes the last long task; P1-6 prefetches the 3D chunks; if devices run out
  of memory with a parked map, lower `hiddenMs` or dispose on `pagehide`.

## Pros and Cons of the Options

### Keep the scene object (chosen)

- Good: covers S23 / S24 / S25 under `/tu-hoc/…` without restructuring routes; page behaviour (focus on return,
  `lastItem`, 020 leave / rejoin, 023 box) stays exactly as it is.
- Bad: needs `park` / `attach` in the scene and a route hook in the root layout.

### Layout route keeping `VillagePage` mounted

- Good: nothing to re-attach.
- Bad: S23 – S25 live under `/tu-hoc/…`, outside such a layout; a hidden page keeps its effects (SSE city connection,
  timers, focus management, document title) — 020 AC-1.4 would need explicit "leave while hidden" logic, and every
  mount-time behaviour of S26 (fresh balance AC-6.3, focus, missions box) would need re-triggering on show.

### Rebuild faster only

- Good: no lifecycle change.
- Bad: even sliced, the build takes seconds on a mid phone — the ≤ 0,5 s return budget is out of reach.

## Note 2026-12-05 (round 2): the static map is built in the worker and kept in IndexedDB

- `town.worker.ts` now builds everything static (`scene-build.ts`): the town, the civic places, the farm, the forecourts,
  all buildings, the merge per material class and sixteenth, world-space tap geometry (buildings per material side; civic
  places per side and area), the walk grid. The kept objects (moving parts, signs, transparent parts) come back as a
  described tree (`NodeDesc`, materials by key / atlas page / plain parameters); the main thread only creates three
  objects in slices. Signs are recorded in the worker (a recording 2D context) and replayed on real canvases by the page;
  the recording is sent early (before the merge) so the page draws the atlas while the worker merges.
- Cache: IndexedDB `sat-s26` (`scene-store.ts`), one entry per store under `jobHash|workerURL` (the worker URL carries
  the build's content hash, so a release never reads an old copy): `scene` = the build (written by the worker before it
  transfers the buffers; skipped above 120 MB or without quota room), `atlas` = the atlas pages as PNGs, written by
  `atlas-keeper.worker.ts` from ImageBitmap snapshots 4 s after the map shows, only when every sign font was loaded when
  drawn. A warm visit gets the build and the decoded pages (ImageBitmaps) from the worker; every storage failure falls
  back to building / drawing. Disabled in dev builds.
- Before the first warm-up draw the page waits (non-blocking WebGL 2 fence) for the GPU to finish the atlas mipmaps and
  the shader programs; warm-up batches carry ≤ 50 k vertices and ≤ 3 new materials, without a partial shadow pass.
- `@sat/shared` `city.ts` no longer builds zod schemas (moved to `city-api.ts`, re-exported by the barrel), so the worker,
  missions and temple load the town plan without zod.
- Measured (mid, harness host, noisy): S26 3D ready cold 5,7 → ~4,0 s, warm (cached) ~1,8 – 2,5 s; low cold 11,3 →
  ~8,5 s, warm ~3,8 – 4,5 s. Still above the 3 / 5 s budgets: page boot before the S26 route (~1,4 s mid), the scene
  chunk evaluation, the worker's own ~0,5 s (cold) and the page's first layout (~0,25 s mid) remain.
