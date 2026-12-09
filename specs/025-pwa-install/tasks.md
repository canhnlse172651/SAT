---
feature: 025
plan: ./plan.md
created: 2026-12-04
---

# Tasks — Installable web app (PWA)

<!--
Line format (machine-parsed by sdd):
  - [ ] T### [tags] <imperative description> (AC-x.y, AC-x.z) — files: `path/a`, `path/b`

State:  [ ] todo · [~] in progress · [x] done · [!] blocked
Tags:   [test] failing foundation tests first · [infra] setup / tooling with no AC of its own · [docs] documentation only

Testing model (constitution II v2): foundation code (`packages/shared`, `apps/web/src/{app,layouts,lib}`, `apps/api/src/app.ts`)
is test-first inside its task (Vitest, seen failing). Module code (`apps/web/src/features/pwa`, `apps/web/public/*`,
`apps/api/src/modules/app-events`) has no hand-written tests: test-cases.md is run by `/test-module 025` after the last task.
-->

- [x] T001 [infra] Add the app-event contract, the public POST /api/app-events endpoint and no-cache headers for the worker, manifest and offline files (NFR-8) — files: `packages/shared/src/app-events.ts`, `packages/shared/src/app-events.test.ts`, `packages/shared/src/index.ts`, `apps/api/src/modules/app-events/app-events.module.ts`, `apps/api/src/modules/app-events/app-events.controller.ts`, `apps/api/src/app.module.ts`, `apps/api/src/app.ts`, `apps/api/src/app.test.ts`
- [x] T010 REQ-1 Add the web app manifest, the 汉 icons and the index.html links so SAT installs and launches to the role home (AC-1.1, AC-1.2, AC-1.3, AC-1.4, AC-1.5) — files: `apps/web/public/manifest.webmanifest`, `apps/web/public/icons/`, `apps/web/index.html`
- [x] T020 REQ-6 Write the navigation-only service worker and register it at start-up (AC-6.1, AC-6.2, AC-6.3, AC-6.4, AC-6.5, AC-6.6) — files: `apps/web/public/sw.js`, `apps/web/src/features/pwa/pwa-init.ts`, `apps/web/src/main.tsx`
- [x] T030 REQ-5 Show "Không có kết nối mạng" offline at launch, on a 10 s timeout and when a screen's code cannot load (AC-5.1, AC-5.2, AC-5.3, AC-5.4, AC-5.5, AC-5.6, AC-5.7) — files: `apps/web/public/offline.html`, `apps/web/public/offline.css`, `apps/web/public/offline.js`, `apps/web/src/lib/chunk-error.ts`, `apps/web/src/lib/chunk-error.test.ts`, `apps/web/src/app/ErrorBoundary.tsx`, `apps/web/src/app/ErrorBoundary.test.tsx`, `apps/web/src/features/pwa/OfflineState.tsx`, `apps/web/src/features/pwa/LoadFailure.tsx`, `apps/web/src/features/pwa/pwa.css`
- [x] T040 REQ-7 Run the new release on the next online launch and offer "Tải lại" when an old part no longer loads (AC-7.1, AC-7.2, AC-7.3) — files: `apps/web/src/features/pwa/LoadFailure.tsx`, `apps/web/vite.config.ts`, `apps/web/src/features/pwa/version.ts`
- [x] T050 REQ-2 Show the "Cài ứng dụng" button in the GV sidebar footer and the HV header only when installing is possible (AC-2.1, AC-2.2, AC-2.3, AC-2.4, AC-2.5, AC-2.6) — files: `apps/web/src/features/pwa/pwa-store.ts`, `apps/web/src/features/pwa/InstallButton.tsx`, `apps/web/src/layouts/TeacherShell.tsx`, `apps/web/src/layouts/TeacherShell.test.tsx`, `apps/web/src/layouts/StudentShell.tsx`, `apps/web/src/layouts/StudentShell.test.tsx`, `apps/web/src/layouts/layouts.css`
- [x] T060 REQ-3 Open the browser's install prompt from the button and handle accepted / cancelled / refused (AC-3.1, AC-3.2, AC-3.3, AC-3.4) — files: `apps/web/src/features/pwa/pwa-store.ts`, `apps/web/src/features/pwa/pwa-init.ts`, `apps/web/src/features/pwa/app-events.ts`
- [x] T070 REQ-4 Open the 3-step iPhone / iPad install guide (AC-4.1, AC-4.2, AC-4.3, AC-4.4) — files: `apps/web/src/features/pwa/IosInstallGuide.tsx`, `apps/web/src/features/pwa/InstallButton.tsx`
- [x] T080 REQ-8 Keep behaviour identical and navigable without browser controls: header "Quay lại" while installed, external links outside, safe areas (AC-8.1, AC-8.2, AC-8.3, AC-8.4, AC-8.5, AC-8.6, AC-8.7) — files: `apps/web/src/features/pwa/ShellBackButton.tsx`, `apps/web/src/features/pwa/standalone.ts`, `apps/web/src/features/pwa/pwa-init.ts`, `apps/web/src/layouts/TeacherShell.tsx`, `apps/web/src/layouts/StudentShell.tsx`, `apps/web/src/layouts/StudentShell.test.tsx`, `apps/web/src/layouts/layouts.css`
- [~] T090 REQ-2 V26-105: the HV "Cài ứng dụng" button is the rightmost button of the header (no cart icon any more), test-cases updated (AC-2.2) — files: `apps/web/src/layouts/StudentShell.tsx`, `apps/web/src/layouts/StudentShell.test.tsx`, `specs/025-pwa-install/test-cases.md`
