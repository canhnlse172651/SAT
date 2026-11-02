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
- xu must not be farmable with forged results (AC-7.5, AC-7.6, NFR-5); in Chế độ đơn giản the device must not receive a
  question's correct answer before answering, the server grades every answer and each answer must come ≥ 1,5 s after the
  start / previous answer (AC-7.9, AC-12.8, AC-12.9 — V26-31);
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
  with the seed; `POST /game/runs/:id/result` rejects results outside the bounds of `GAME_RULES` (unknown / duplicate /
  out-of-order question, more answers than active time allows, > 2 coins per active second, > 60 min, distance above the
  speed profile, active time longer than the wall-clock time since the start, received more than 25 h after the server
  start — AC-7.11, V26-32) with a logged reason, then grades
  and credits once (ADR-0009). The request schema is deliberately loose (any non-negative integer, up to 1,000 answers)
  so that these forgeries reach the plausibility check and get a 422 with a reason instead of a 400 (analysis F03).
- **3D vs. Chế độ đơn giản (revised 2026-11-02, V26-31 / analysis F02):**
  - *3D:* the correct answers are sent to the device with the deck, because the gate turns green / red at once and the
    run continues offline (AC-5.3, AC-5.4, AC-7.7). The server grades the submitted choices against its stored deck.
  - *Chế độ đơn giản:* the start response carries only each question's prompt and the displayed option texts — no
    correct index, no word details (AC-12.8). Each answer is sent to `POST /game/runs/:id/answers` and graded by the
    server, which returns the correct option and the word for the feedback (AC-12.2) and stores the answer with its
    **server receive time**. An answer received less than 1,5 s after the run start (question 1) or after the previous
    answer is marked `tooFast`; the run continues normally and its result is refused at the end (422 `tooFast`, logged,
    AC-7.9). The result body of a simple run carries no answers; correctness comes only from the stored, server-graded
    answers. A lost connection or system error while an answer is graded (no response, 5xx, 408, 429, 403) keeps the
    question unanswered with "Thử lại" (AC-12.9); 401 goes to sign-in; any other 4xx ends the run with the AC-7.6
    message (017 plan §4.2, round-2 analysis F29).
  - *Switching from a slow 3D run (AC-12.7):* the simple run is started **before** the 3D run is ended, so a refused
    start (AC-7.10) leaves the paused 3D run untouched (round-2 analysis F24).
- **What a cheater can still gain (corrected wording):** in 3D, a modified client knows every answer and can declare the
  maximum coin rate, but only within the time-based bounds (≤ 2 coins per active second, ≤ 1 question per 25 s of active
  time, active time ≤ wall-clock time since the start, ≤ 60 min); in Chế độ đơn giản a script must wait ≥ 1,5 s per answer
  (≥ 15 s per 10-question run) and learns a correct answer only after answering, so it must first build an answer table
  from the revealed feedback. In both modes the total is capped at 300 xu per HV per Vietnam day (AC-7.2) and run starts
  at 120 per hour (AC-7.10). Reaching the daily cap by a script remains possible; the spec's metric for this goal is
  "0 credits above the cap or from invalid results" (spec §2), which these rules enforce.
- **No new dependency.** tech.md's `three` line is widened to "lazy-loaded 3D: S09 podium, S10 figure, S08 cheer, S22 –
  S24 game and Store".

### Consequences

- Good: zero new packages; the 3D chunk is the existing `figure` chunk (136 KB gzip) plus the runner scene; the 3D run
  works offline after start; deterministic under Playwright's fake clock; xu farming bounded server-side (time bounds,
  per-answer timing in Chế độ đơn giản, daily cap).
- Good: Chế độ đơn giản reuses the deck and the result / credit path, with no 3D code loaded; its grading moves to the
  server per answer, so the device never holds the answer key.
- Bad: game feel (collisions, speed tuning) is hand-written and needs device testing; no physics niceties.
- Bad: a determined cheater with a modified 3D client can still answer every question correctly and collect the maximum
  coin rate within the time bounds — capped at 300 xu per day by design (the spec's own anti-farming limit).
- Bad: Chế độ đơn giản needs a connection for every answer (one small request per question); offline it shows
  "Chưa gửi được câu trả lời. Vui lòng thử lại." (AC-12.9). Accepted by V26-31.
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
