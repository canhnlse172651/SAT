---
status: proposed
date: 2026-11-02
deciders: architect
feature: 017
---

# ADR-0010: Chibi runner game — client-simulated run on the existing three.js chibi pipeline, server-issued questions and plausibility-checked results

## Context and Problem Statement

017 adds a 3D endless runner (S23) in which the HV's own chibi figure (011) runs three lanes, collects coins and answers
Chinese questions by running through one of three gates; finished runs earn xu (REQ-4 – REQ-7). Constraints:

- mid-range Android phone, ≥ 30 fps median, ≤ 100 ms input response, ≤ 3 MB first-play download (NFR-2, NFR-3);
- the run continues offline and the result is sent later (AC-7.7); a closed tab abandons the run (AC-6.7);
- xu must not be farmable with forged results (AC-7.5, AC-7.6, NFR-5);
- a "Chế độ đơn giản" without 3D (REQ-12); reduced motion; no WebGL;
- the QA agent must be able to read the run state as text and drive a repeatable run with Playwright (spec §10).

The repository already draws the chibi procedurally with `three` 0.186.1 (`features/chibi/figure.ts`, used by S09, S10,
S08), lazy-loaded; `three` is approved (008 plan) but its scope line in tech.md says "S09 podium only".

## Decision Drivers

- Reuse the one chibi pipeline (no second character model, no assets to author).
- Smallest possible download and dependency surface (Constitution IV, V).
- Server stays authoritative over what can earn xu without simulating the game.
- Deterministic, observable game state for QA.

## Considered Options

1. **three.js only (already installed), a hand-written lane runner (kinematics + box overlap), the run simulated in the
   browser from a server seed; the server issues the question deck at start and checks the submitted result against
   the deck and time-based bounds.**
2. A game engine (Babylon.js, PlayCanvas) or physics engine (cannon-es, Rapier).
3. `@react-three/fiber` (+ drei) on top of three.
4. Server-simulated or streamed run (every input sent to the server).

## Decision Outcome

Chosen option: **1**.

- **Rendering:** `features/game/runner-scene.ts` (lazy chunk) builds the HV's figure with `buildFigure` (new `run` pose
  added to `figure.ts`; jump and slide are root transforms), a pooled three-lane track, instanced coins, simple obstacle
  meshes, gates; pixel ratio ≤ 1.5, no shadow maps (blob shadow), fog to bound draw distance. Answer labels and the HUD are
  HTML over the canvas (crisp Hanzi ≥ 28 px, `lang="zh-Hans"`, readable by screen readers — NFR-6, NFR-7); the canvas is
  `aria-hidden`.
- **Simulation:** a pure TypeScript engine (`features/game/engine/`) advanced from `requestAnimationFrame` timestamps:
  lanes, jump / slide, collisions, 2 s hit grace, speed ramp to 2×, coin and obstacle rows from a seeded PRNG with "always
  one way through" and the empty band around gates (AC-4.4, AC-5.2), question timing on active time only. The same engine
  feeds the HUD, `data-game-state` (QA) and the result.
- **Server role:** `POST /game/runs` stores the run and a **content snapshot** of its question deck (AC-3.6) and returns it
  with the seed; `POST /game/runs/:id/result` grades the submitted choices against the stored deck and rejects results
  outside the bounds of `GAME_RULES` (unknown / duplicate / out-of-order question, more answers than time allows, > 2
  coins per active second, > 60 min, distance above the speed profile, too late) before crediting once (ADR-0009). The
  correct answers are sent to the device (instant feedback offline is required); what a modified client can gain is
  bounded by the time-based limits and the 300 xu daily cap.
- **No new dependency.** tech.md's `three` line is widened to "lazy-loaded 3D: S09 podium, S10 figure, S08 cheer, S22 –
  S24 game and Store".

### Consequences

- Good: zero new packages; the 3D chunk is the existing `figure` chunk (136 KB gzip) plus the runner scene; works offline
  after start; deterministic under Playwright's fake clock; xu farming bounded server-side.
- Good: Chế độ đơn giản reuses the deck, grading and result path, with no 3D code loaded.
- Bad: game feel (collisions, speed tuning) is hand-written and needs device testing; no physics niceties.
- Bad: a determined cheater with a modified client can still answer every question correctly and collect the maximum
  coin rate — capped at 300 xu per day by design (the spec's own anti-farming limit).
- Follow-up: if a later phase needs physics (ragdolls, slopes), a new ADR evaluates a physics engine then.

## Pros and Cons of the Options

### 1. three.js + hand-written runner + server-checked results

- Good: reuse, tiny footprint, full control, testable.
- Bad: hand-tuned gameplay.

### 2. Game / physics engine

- Good: richer tooling.
- Bad: 0.5–2 MB extra, a second scene graph or a WASM module, unrelated to the existing chibi builder; physics is not
  needed for lane changes and jumps.

### 3. React Three Fiber

- Good: declarative scenes.
- Bad: two more dependencies for one scene; React reconciliation in a 60 Hz loop; the existing scenes are imperative.

### 4. Server-side simulation

- Good: strongest anti-cheat.
- Bad: impossible offline (AC-7.7 requires offline play), latency kills ≤ 100 ms input response (NFR-3), server cost for
  1,000 concurrent players (NFR-10).
