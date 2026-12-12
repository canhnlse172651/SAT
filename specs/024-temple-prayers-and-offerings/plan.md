---
feature: 024
spec: ./spec.md
created: 2026-11-30
mode: lean
---

# Lean plan — 024 Chùa — cầu nguyện và cúng dường (S32, T29)

**Shape.** A new Nest module `apps/api/src/modules/temple/` with two controllers: `/api/temple` (`@Roles('HV')`: state, prayers,
offerings, the live hall over SSE) and `/api/temple-prayers` (`@Roles('GV')`: the T29 table). Offerings debit the 017 wallet
through the global `WalletService` (one compare-and-set, like 021). The live hall is an in-memory `TempleHub` of the one API
process (same model as 020's `CityHub`, ADR-0013). Web: `apps/web/src/features/temple/` (S32 `/giai-tri/chua`, static path ranked
before S27's `/giai-tri/:game`) and T29 `/gv/kho-tu-hoc/loi-cau-nguyen` in the Kho tự học navigation. 019 / 022 map code gets
building #17 and "Chỉ đường" row #10. No new dependency.

| REQ | Backend | Frontend (`features/temple/…` unless noted) |
|-----|---------|--------------------------------------------|
| REQ-1 Access / S32 | `GET /temple` → `{ now, day, balance, offered, prayersToday }` | `app/screens.ts` S32 + T29, `app/screen-pages.ts`; `TemplePage.tsx` full window, bar ("Quay lại", "Chùa · 寺庙 sìmiào", area name, "Lời cầu nguyện của tôi"), load error + "Thử lại"; `temple-store.ts` |
| REQ-2 Map building | — | `@sat/shared` `city.ts`: `CITY_ITEM_IDS` + `temple`, `ITEM_PLANS.temple` (compound south of the forecourt road, between the platform and the airside), "Đường lên chùa" (walkable path from the forecourt road to the gate), compound blockers, trees kept clear, `DESTINATION_IDS` + `temple`; `village/city-places.ts` temple builder (§7 map table: base + steps, 3-bay gate with flying eaves + 安乐寺, red walls, double-eave hall with yellow tiles and red columns, 7-storey pagoda, bronze censer with smoke, pines, stone lanterns, 2 red lanterns swaying); `city-town.ts` stone path; `village-items.ts` item #17 kind `temple`; `VillagePage.tsx` opens S32 at once, `lastItem = 'temple'`; `VillageGrid.tsx` 2D picture |
| REQ-3 "Chỉ đường" #10 | — | `village-items.ts` destination "Chùa"; `city-scene.ts` icon points (gate + hall roof); `DirectionsMenu` / `village.css` 10 rows without scrolling from 680 px tall |
| REQ-4 Courtyard | `@sat/shared` `temple.ts`: the plan of both areas (boxes, blockers, gate / hall door points, cushions) walkable through 022's `buildGrid` / `roomPath` (parameter type widened to the plan fields) | `temple-scene.ts` (lazy `three`): courtyard per §7 table, HV chibi, tap to walk, fade between areas, camera follows; bottom panel line + "Vào chánh điện" |
| REQ-5 Main hall | same plan: hall area, Buddha / altar / merit box / columns as blockers, 24 cushions 4 × 6 | `temple-art.ts` hall per §7 table (golden Buddha on a lotus with halo, altar with candles, censer, flowers and fruit, 功德箱, red columns, lanterns / banners, warm light, wooden floor) |
| REQ-6 Sit / bow | `POST /temple/live/sit { cid, seat }` (atomic in the hub; taken → 409 `TEMPLE_SEAT_TAKEN`), `POST /temple/live/stand`, `POST /temple/live/bow` | kneel / bow poses, buttons per state, "Bồ đoàn này đã có người ngồi…", all-full standing mode |
| REQ-7 Prayer box | `POST /temple/prayers { requestId, text }` → 201 `{ prayer, today }` | `PrayerDialog.tsx`: counter, today line, the teacher line, "Hủy" / Esc / outside → "Bỏ lời cầu nguyện đang viết?" |
| REQ-8 Prayer rules / mine | `temple_prayers` (unique ws + user + requestId; `day`, `searchKey`, `read`); `temple_prayer_days` counter (unique ws + user + day, conditional `$inc` < 10) → 409 `TEMPLE_PRAYER_LIMIT`; `GET /temple/prayers?before=` (20, newest first) | `MyPrayers.tsx`; length counted in visible characters (`visibleLength`) on both sides, `maxLength` cut on paste |
| REQ-9 Offering mode | — | `OfferingSheet.tsx` quick amounts, "Số xu khác", validation lines, `ConfirmOffering` |
| REQ-10 Wallet | `POST /temple/offerings { requestId, amount }` → `WalletService.offering` (`@sat/shared` `applyOffering`: one CAS — debit, `offered` total, request id kept, outbox row `offering:<userId>:<requestId>`, kind `offering`); short → 409 `INSUFFICIENT_COINS { balance }` | `features/game/CoinHistorySheet.tsx` label "Cúng dường ở chùa" |
| REQ-11 Others in the hall | `TempleHub`: `GET /temple/live/stream?tab` (SSE: hello / join / move / sit / stand / bow / leave / replaced), `POST /temple/live/{beat,leave,move}`; beat 3 s, gone after 9 s; account re-check 3 s (locked / deleted evicted); a newer tab replaces the older one | `use-temple-live.ts`; other chibis + floating Họ tên, walk / sit / bow; "Bạn đang ở chùa trên một thẻ hoặc thiết bị khác." + "Dùng ở đây" |
| REQ-12 T29 table | `GET /temple-prayers?page&q&student&from&to` → `{ items[{ id, at, studentId, studentName, text, read }], page, limit 20, total, workspaceTotal, unread, students[] }` | `features/temple/PrayersPage.tsx` (T29) with `LibraryNav` (+ T29 entry), `DataTable`, `Pagination`, plain text `white-space: pre-wrap` |
| REQ-13 Managing | search over `searchKey` (folded content) or HV ids whose `users.searchKey` match; filters HV / VN days (from > to ignored); `PATCH /temple-prayers/:id { read }` → `{ read, unread }` | search box, "Học viên" select, "Từ ngày" / "Đến ngày" (`DatePicker`), "Xóa bộ lọc", "Đánh dấu đã đọc / chưa đọc", "Chưa đọc: {u}" |
| REQ-14 Privacy | everything `scoped()`; foreign / malformed id → `notFound()`; GV routes never read wallets; `GamePurge` also deletes `temple_prayers`, `temple_prayer_days` (registered in `GameWalletModule`) | `RequireRole` rules of S* / T* |
| REQ-15 2D / a11y | — | `Temple2D.tsx` (picture of the hall, 3 buttons), keyboard order, live region messages, dialogs focus their title (prayer: the field), Esc, focus back; reduced motion / < 20 fps for 5 s → still scene |

**Data.** `temple_prayers { workspaceId, userId, requestId, text, searchKey, day 'YYYY-MM-DD' (VN), at, read }` (indexes: ws +
user + requestId unique; ws + at; ws + user + at); `temple_prayer_days { workspaceId, userId, day, count }` (unique ws + user +
day); wallet `offered` (total) + `offerings` (latest 20 request ids) — debit, total and replay marker in one document (ADR-0009).

**Observability.** `temple.open` (source, mode), `temple.area`, `temple.sit` / `temple.stand`, `temple.prayer` (length / refusal),
`temple.offering` (amount, result), `temple.admin.list` (page) — ids only, never names or prayer text.

**Dev / test only.** `POST /api/dev/temple/bots { count, seated }` fills cushions with bot HVs of the caller's workspace (QA of
AC-6.6, AC-6.7, AC-11.1); `DELETE /api/dev/temple/bots`.

## Constitution Check

- I Spec is truth: every REQ maps to spec ACs; positions of §7 "Gợi ý" are suggestions only.
- II Verified behaviour: `packages/shared` (`temple.ts`, `city.ts`, `game.ts`, `conversation/place.ts`) and `apps/web/src/app` test-first; module code via test-cases.md + `/test-module 024`.
- III Traceability: tasks list every AC; test-cases.md has ≥ 1 E2E / API case per AC.
- IV Simplicity: no new dependency; reuses the wallet CAS, 020's SSE hub pattern, 022's room grid and the 019 map builders.
- V Security: Zod at the boundary, amounts / limits server-side, prayer text rendered as plain text, uniform 404, no prayer text in logs.
- VI Observability: structured logs above.
- VII Small changes: one task per commit; data additive (new collections, optional wallet fields).
- VIII Toolchain: `node .sdd/scripts/sdd.mjs run <task>` only.
