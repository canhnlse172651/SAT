# Progress — 025 Ứng dụng cài đặt (PWA)

## Handoff 2026-12-04 12:10 — /module 025 (implementer)
- Status: 025-pwa-install [implementing] 9/9 tasks   Branch: feat/024-temple-prayers-and-offerings @ 9db070b (spec on the 024 branch by owner decision 2026-12-04 — 024 has uncommitted work; split into feat/025 later)
- Done this session: T001 (1039bc3), T010 (444aeea), T020 (53a14d3), T030 (29ba6ad), T040 (c4bdec8), T050 (25110ee), T060 (1af9ffd), T070 (c490363), T080 (9db070b)
- In progress: none
- Next: `/test-module 025` trong phiên mới (agent QA, Playwright MCP) — run on the production build (service worker registers there); simulation recipes for the install offer, standalone mode, iPhone and offline are in test-cases.md "Dữ liệu và tài khoản dùng chung"
- Evidence: foundation tests — app-events 4/4, app.test 13/13, chunk-error 2/2, ErrorBoundary 4/4, StudentShell (incl. GV) 23/23; full `run test` 2032/2035 — the 3 failures are not 025: `packages/shared/src/api/session.test.ts` (uncommitted 024 change adds `too_many_attempts`) and 2 timing-flaky cases of `apps/web/src/app/routes.test.tsx` under full-suite load (that file passes 65/65 three times alone); `run test:e2e` 10 passed; `run build` ok (dist has sw.js, manifest, offline.*, icons); lint / typecheck: 0 problems in 025 files (the 174 lint / 34 TS errors are in specs/*/testing QA scripts and untracked .playwright-mcp / combine-module-test folders).
- Manual walk on the production build (Playwright, not saved): cache = only offline.html/css/js + icon-192; offer → HV header button → prompt + appinstalled toast; offline reload → "Không có kết nối mạng", "Thử lại" → "Vẫn chưa có kết nối mạng.", back online → /hv reopens; offline tab "Xếp hạng" → in-app offline state; iPhone guide opens, Esc returns focus; GV standalone T15 shows "Quay lại", no install button; 4 app-events posted.
- Notes for QA: `sdd task` resolves the feature from the branch (024) — use `SDD_FEATURE=025`. AC-8.5 relies on iOS keeping the page in the safe area (no `viewport-fit=cover`) + a standalone-only tab-bar inset — confirm on a real iPhone (TC-053).
- Blockers / questions: none
- Verify with: NODE_OPTIONS="--require C:/Users/CanhLN/.sat/node20-shim.cjs" node .sdd/scripts/sdd.mjs run test -- apps/web/src/layouts/StudentShell.test.tsx apps/web/src/app/ErrorBoundary.test.tsx apps/web/src/lib/chunk-error.test.ts packages/shared/src/app-events.test.ts apps/api/src/app.test.ts

## Handoff 2026-12-09 — V26-105 (T090)

- Done: the HV "Cài ứng dụng" button is the rightmost button of the header (no cart; StudentShell test-first); TC-009 / TC-010 rewritten.
- QA: [runs/2026-12-09-0656-v105](testing/runs/2026-12-09-0656-v105/report.md) TC-009, TC-010, TC-037, TC-052 Pass. Summary 56 Pass / 0 not run / 4 manual. `sdd trace 025`: Gaps None → back to `verified`.
