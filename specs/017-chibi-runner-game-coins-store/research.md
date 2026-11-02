---
feature: 017
created: 2026-11-02
---

# Research — 017 Chibi Runner Game, Coins, Store

Findings that the plan relies on. Each item: question → finding → consequence for the plan.

## R1. Can the wallet use MongoDB multi-document transactions?

- **Finding (repo):** every MongoDB the project runs is a **standalone** `mongod`: `docker-compose.yml` (`mongo:8`, no
  `--replSet`), `scripts/dev-db.mjs`, `apps/api/src/test/create-test-app.ts`, `with-mongo.ts` and `tests/e2e/server.mjs`
  all use `MongoMemoryServer.create()` (not `MongoMemoryReplSet`). Nothing in the codebase calls `startSession` /
  `withTransaction`. Hosting is undecided (ADR-0003 pending).
- **Finding (docs):** multi-document transactions need a replica set or sharded cluster; on a standalone server the driver
  fails with "Transaction numbers are only allowed on a replica set member or mongos". A single-node replica set is the
  usual dev workaround.
- **Consequence:** the plan must not depend on transactions. Switching every environment (compose, dev-db, test app, e2e,
  future hosting) to replica sets is a cross-cutting infrastructure change for one module. **Decision (ADR-0009):** one
  wallet document per HV holds everything that must change together (balance, daily earnings, owned items, record,
  not-yet-copied ledger rows); every change is one single-document atomic write (compare-and-set on `version`).
  Single-document writes are atomic on a standalone server.
- Sources: [MongoDB — Transactions](https://www.mongodb.com/docs/manual/core/transactions/),
  [DEV — why transactions fail on standalone Docker MongoDB](https://dev.to/silentwatcher_95/why-your-mongodb-transactions-arent-working-in-docker-and-how-to-fix-it-3d83),
  [laravel-mongodb #1874 (same error text)](https://github.com/mongodb/laravel-mongodb/issues/1874),
  [mongodb-memory-server — replica set guide](https://typegoose.github.io/mongodb-memory-server/docs/guides/quick-start-guide).

## R2. Mongoose 9 and update pipelines

- **Finding:** Mongoose 9 **rejects update pipelines** (array updates) unless `updatePipeline: true` is passed per query
  or set globally (breaking change in 9.0, PR #15586); the 9.x type definitions default it to `false`.
- **Consequence:** the daily-cap arithmetic is done in TypeScript on a read copy and written back with a version-guarded
  `$set` (compare-and-set), not with a server-side pipeline. No global Mongoose option is changed.
- Sources: [Mongoose — Migrating from 8.x to 9.x](https://mongoosejs.com/docs/migrating_to_9.html),
  [Automattic/mongoose #14424](https://www.GitHub.com/Automattic/mongoose/issues/14424),
  [mongoose 9.6.1 options typings](https://cdn.jsdelivr.net/npm/mongoose@9.6.1/types/mongooseoptions.d.ts).

## R3. three.js: version, cost, reuse

- **Finding (repo):** `three` **0.186.1** and `@types/three` 0.186.0 are installed and pinned (approved by 008's plan for
  S09; also used by 011's S10 preview and 006's S08 cheering chibi). The chibi figure is **procedural** —
  `apps/web/src/features/chibi/figure.ts` `buildFigure(palette, ramp, figure, { pose })` returns `{ root, tick(t) }`; no
  model files. Scenes are loaded with dynamic `import()` (`preview-scene.ts`, `cheer-scene.ts`, `podium-scene.ts`); WebGL
  detection is `features/chibi/webgl.ts` `canWebGL()`; S09 already has a low-fps watchdog (3 s under 20 fps).
- **Measured (local production build, `apps/web/dist/assets`):** the shared `figure` chunk (three + figure builder) is
  548 KB raw / **136 KB gzip**; S10 `preview-scene` is a separate small chunk. A runner scene of the same style adds tens
  of KB. NFR-2's "≤ 3 MB extra data for the first play" is therefore met with a wide margin without any new asset.
- **Finding (registry):** public snapshots show three r183–r184 in early/mid 2026; the repo's 0.186.1 is newer than those
  snapshots. No upgrade is needed or planned for 017 (pin unchanged).
- **Consequence:** no new dependency. 017 reuses `buildFigure` (adds a `run` pose) and `mountPreview`; no game or physics
  engine — a three-lane runner needs lane positions, a jump arc and box overlap tests, all a few lines of arithmetic.
- Sources: [packages.ecosyste.ms — three](https://packages.ecosyste.ms/api/v1/registries/npmjs.org/packages/three),
  [depscope — three](https://depscope.dev/pkg/npm/three).

## R4. Making a real-time 3D game testable by the QA agent (Playwright MCP)

- **Finding:** Playwright's clock (`page.clock.install()`) fakes `Date`, timers, **`requestAnimationFrame`**,
  `requestIdleCallback` and `performance`; `runFor(ms)` ticks through time firing every due timer / frame,
  `fastForward(ms)` jumps and fires due callbacks once, `pauseAt` freezes time.
- **Consequence:** the run loop is driven only by `requestAnimationFrame` timestamps and `performance.now()` (no Web
  Worker, no `setInterval` physics), so QA can step a run deterministically. The track is generated from a seeded PRNG
  (seed returned by the server at run start), and the stage host exposes `data-game-state` (lane, lives, coins, distance,
  current question with options, upcoming obstacles) next to the HTML HUD — the same approach as 011's `data-figure` /
  `data-rotation`. The low-fps watchdog (AC-12.7) uses raw frame deltas, so QA can provoke it with repeated
  `fastForward(200)` (5 fps) while the simulation clamps its step.
- Source: [Playwright — Clock](https://playwright.dev/docs/clock).

## R5. Playing pronunciation audio in a run

- **Finding:** Chrome allows audio with sound once the user has interacted with the domain (click, tap…); muted autoplay
  is always allowed.
- **Consequence:** the "Chơi" tap on S22 is the user gesture; S23 primes one shared `HTMLAudioElement` on that gesture and
  reuses it for every listening question (AC-5.5). When `play()` is still refused, or the audio has not reached
  `canplaythrough` within 2 s of the banner, the question switches to "Nghĩa → Chữ Hán" before the gates (AC-5.6). The
  next question's audio is preloaded as soon as the previous one is answered (≥ 20 s ahead) for NFR-3's ≤ 500 ms start.
- Source: [Chrome — Autoplay policy](https://developer.chrome.com/blog/autoplay).

## R6. What 017 needs from modules that are not built yet

- **016 Kho tự học** (`draft`): no vocabulary collection exists. 016's spec (Key entities) defines "Mục từ vựng" with
  Chữ Hán, Pinyin, ordered Vietnamese meanings, level, optional pronunciation audio, status; unique by Chữ Hán + Pinyin per
  library; changes reach HV within 5 min (016 NFR-3). **Consequence:** 017 declares a port `SELF_STUDY_VOCABULARY`
  (`contracts/ports.ts`) with exactly what it reads (counts per level, a random sample of a level); 016 binds it. Until
  then 017 uses the project's existing pattern for unbuilt upstream modules — a dev/test-only stand-in (like 003's
  `DevClassExams` over `dev_class_links`), and in production an empty source (every level "Chưa đủ từ", AC-2.5).
- **012 S13** (`draft`): 012's spec already lists the fifth card "Trò chơi" with 017's wording (012 AC-2.1, AC-2.4,
  AC-2.9). 017 does not build S13; it exports the card text constant.
- **016 nav** (`draft`): 016 AC-1.1 lists six entries, the sixth being "Giá Cửa hàng" (T28, module 017) — added by V26-29
  (re-checked 2026-11-02, analysis F06). The GV sidebar item "Kho tự học" (`/gv/kho-tu-hoc`, `end: false`) already
  highlights for any `/gv/kho-tu-hoc/*` path.
- **Release order** (V26-31, spec §10): 011 + 017 are built and QA'd first on the dev stand-in; 017 is `verified` and
  released only after 012 + 016 (plan §4.4, §12).
- **011** (`approved`, built before V26-25): `packages/shared/src/chibi.ts` has 7 groups, no skin colour, no "Bộ trang
  phục", no premium items; the figure is stored as a 10-character base-36 code whose digits are **indexes into the option
  lists** — so options can only be **appended** (re-ordering would change every saved figure). `FiguresReader` /
  `ProfilePurge` live in the global `ProfileFiguresModule`; 003's `ClassStudentLinks.onStudentDeleted` calls
  `ProfilePurge` — the purge chain 017 joins.

## R8. Remediation after `/sdd-analyze` (2026-11-02) — facts checked in the repo

- **Answer timing (AC-7.9):** time is measured with the API's `CLOCK` port at receipt (`clock.now()`), never with a device
  timestamp. Playwright's `page.clock` fakes only the browser (research R4), so it cannot make a real answer "too fast"
  or "slow enough"; `POST /api/dev/clock { advanceMs }` moves the server clock forward only. Hence: boundary cases
  (1,499 / 1,500 ms) are unit cases of the pure `isTooFast`; QA's `tooFast` case sends two answers back to back.
- **Body size:** `apps/api/src/app.ts` keeps the default JSON limit at 100 kB; 1,000 answers of `{ i, choice, variant }`
  are ≈ 40 kB, so the loosened result schema (≤ 1,000 answers) stays below it.
- **Optional injection:** `@Optional() @Inject(TOKEN)` is already used for cross-module hooks (`STEP_HOOKS` in
  `modules/curriculum/ai-replace.service.ts`, `DEV_EMAIL_OPTIONS` in `common/ports/email.ts`) — the pattern used for
  `FIGURE_CONVERSION`.
- **Hermetic server for the NFR-10 script:** `tests/e2e/server.mjs` listens on `PORT` (default 4173) with
  `APP_ORIGIN = http://127.0.0.1:<port>`; the load script sends that `Origin` for writes.
- **016 / 012 status:** both specs are still `draft`; 016 AC-1.1 already contains "Giá Cửa hàng" (T28).

## R7. Existing building blocks reused

| Need | Existing piece |
|------|----------------|
| Full-window S23 without tab bar | `StudentShell` focus mode (`useShellFocus`, V26-4) |
| GV on S22–S24 → A05, signed-out → A01 with `returnTo` | `screens.ts` area `selfStudy` + `RequireRole` (routes.tsx) |
| HV on T28 → S01 | area `gv` |
| Leave-with-unsaved prompt (AC-15.4), back-button pause (AC-6.1) | React Router `useBlocker` (precedent: `CreateClassPage`, `ExamEditorPage`) |
| Concurrent-edit 409 with `updatedAt` (AC-14.6) | `updateWithVersion` (`common/persistence/version.ts`) |
| Per-HV hourly limit (AC-7.10, NFR-5) | start times of the last 60 min kept in the wallet and checked in the start's compare-and-set (exact under parallel starts; no new throttle table) |
| VN day boundaries (AC-7.2) | `toVnParts`, `startOfVnDay` (`@sat/shared` time) |
| "1.250 xu" (AC-8.2) | `formatNumber(v)` |
| Reduced motion | `usePrefersReducedMotion` (`lib/use-media-query.ts`) |
| Pronunciation button in "Ôn lại từ" | `AudioButton` (UI kit) |
| Dev/QA helpers | module dev controllers registered only with `devHelpers` (`dev/classes`, `dev/profile`) + `/api/dev/clock` |
