---
feature: 025
spec: ./spec.md
created: 2026-12-04
mode: lean
---

# Lean plan — 025 Ứng dụng cài đặt (PWA)

**Shape.** No new dependency, no PWA library (decision 2026-12-04, constitution IV). Static files in `apps/web/public/`
(Vite copies them to the dist root, the API serves them from `/`): `manifest.webmanifest`, `icons/*.png` (generated once
from the 汉 logo mark, committed), `sw.js` (hand-written), `offline.html` + `offline.css` + `offline.js` (CSP: no inline
script). Web code in `apps/web/src/features/pwa/`; foundation edits in `app/`, `layouts/`, `lib/` (test-first). One small
public API endpoint for NFR-8 counts. No new screen id, no data model.

**Service worker = navigations only.** `sw.js` answers only same-origin `mode: 'navigate'` requests outside `/api/`:
network first (the SPA `index.html` stays `no-cache`, so every online launch gets the current release — REQ-7), aborted after
10 s or failing → the cached `offline.html` at the same URL (REQ-5). It caches only `offline.*` + icons (≈ 20 kB, one cache
`sat-shell-v<n>`, older caches deleted on `activate`). Hashed `/assets/*` stay with the HTTP cache (`immutable`) exactly as in
the browser, so no 3D / PDF chunk is ever stored by the worker and nothing from `/api` is touched (REQ-6, NFR-2, NFR-3).
`skipWaiting` + `clients.claim` are safe because the worker never serves app code.

| REQ | Backend | Frontend |
|-----|---------|----------|
| REQ-1 Identity / launch | `app.ts` `serveSpa`: `Cache-Control: no-cache` for `sw.js`, `manifest.webmanifest`, `offline.*`; `application/manifest+json` | `public/manifest.webmanifest` (`id`/`start_url`/`scope` `/`, `display: standalone`, `theme_color` `--brand` #c0362c, `background_color` `--bg` #f6f3ec, icons 192 / 512 / maskable 512); `index.html` `<link rel="manifest">`, `apple-touch-icon`, `apple-mobile-web-app-title` "SAT"; `/` → existing `HomeRedirect` (T01 / S01 / A01) |
| REQ-2 Button | — | `features/pwa/pwa-store.ts` (Zustand: `prompt`, `standalone`, `ios`, `guideOpen`; `install()`, `openGuide()`, `closeGuide()`), `InstallButton.tsx` (`variant: 'side' \| 'head'`), placed in `layouts/TeacherShell.tsx` (above `.side-foot`) and `layouts/StudentShell.tsx` (header, left of the cart; hidden with the header in focus mode = S22 – S32); `AuthLayout` untouched |
| REQ-3 Prompt | — | `pwa-init.ts`: `beforeinstallprompt` captured in `main.tsx` before any route renders (`preventDefault`, kept in the store), `appinstalled` → clear + toast; `install()` → `prompt()` / `userChoice`; a throw → hide + warn toast |
| REQ-4 iOS guide | — | `IosInstallGuide.tsx` (UI kit `Dialog`, 3 numbered steps, Share glyph SVG, AC-4.2 / AC-4.3 lines, "Đã hiểu"); iOS = iPhone/iPod UA or `MacIntel` + touch points > 1 |
| REQ-5 Offline | — | `public/offline.*` (logo, texts, "Thử lại" → `GET /api/health` no-store → reload or "Vẫn chưa có kết nối mạng.", `online` → reload, `role="alert"`, system fonts); in-app `OfflineState.tsx` + `LoadFailure.tsx` for a lazy screen chunk that fails (AC-5.6) via `lib/chunk-error.ts` `isChunkLoadError` used by `app/ErrorBoundary.tsx` `ErrorFallback` (route errors and render errors alike); data requests keep their module handling (AC-5.7) |
| REQ-6 No device data | — | `sw.js` rules above; nothing else stores anything new |
| REQ-7 Updates | — | `LoadFailure.tsx`: chunk failure while `/api/health` answers → "Đã có phiên bản mới của SAT." + "Tải lại" (`location.reload()`, same URL); no update banner otherwise |
| REQ-8 Same behaviour / nav | — | `ShellBackButton.tsx` in both shell headers only while standalone and only on screens that are not a nav root and not in `OWN_BACK` (S03, S05, S06, S11, S12); target = history back when `history.state.idx > 0`, else the nearest parent path matching `SCREENS`; external `<a>` clicks in standalone → `window.open(…, '_blank', 'noopener')` (`pwa-init.ts`); `.hv-tabbar` bottom padding `env(safe-area-inset-bottom)`; no `viewport-fit=cover` (iOS keeps the page inside the safe area) |
| NFR-8 Counts | `modules/app-events/` `POST /api/app-events` `@Public()`, body `appEventSchema` (strict enums, no free text) → one pino line `app.event`, `204`; Origin rule applies | `features/pwa/app-events.ts` via `apiRequest` (errors ignored): launch (mode, platform, version), prompt outcome, iOS guide opened; version = `__SAT_VERSION__` (`vite.config.ts` `define`, `SAT_VERSION` env or build time) |

Shared: `packages/shared/src/app-events.ts` (`appEventSchema`, `APP_RUN_MODES`, `APP_PLATFORMS`) + test.

## Constitution Check

- I Spec: every behaviour maps to an AC of the approved spec 025; 001 – 024 behaviour untouched (AC-8.1).
- II Verified: foundation edits (`packages/shared`, `app/`, `layouts/`, `lib/`, `apps/api/src/app.ts`) get Vitest tests first; module code (`features/pwa`, `public/*`, `modules/app-events`) is covered by `test-cases.md` → `/test-module 025`.
- III Traceability: one task per REQ, every AC in a task and in ≥ 1 E2E / API case.
- IV Simplicity: no library; the worker handles navigations only; one tiny endpoint.
- V Security: worker never sees `/api`, cookies or responses with data; endpoint public but strict enum schema, ≤ 1 kB, Origin-checked, no PII logged.
- VI Observability: `app.event` log lines (NFR-8); existing health endpoints unchanged.
- VII Small changes: one task per commit; removing `sw.js` registration + the worker's self-unregister path is the rollback.
- VIII Toolchain: only `node .sdd/scripts/sdd.mjs run …`.
