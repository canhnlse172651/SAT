---
feature: 020
spec: ./spec.md
created: 2026-11-05
mode: lean
---

# Lean plan — 020 Thành phố trực tuyến (S26 layer)

**Shape.** Transport = **ADR-0013**: Server-Sent Events `GET /api/city/stream` (server → device) + JSON `POST`s (device →
server), no new dependency (`@Sse` of `@nestjs/common` + `rxjs`). New API module `apps/api/src/modules/city/`
(`@Roles('HV')` on every route → GV / foreign / missing = 404 A05, AC-10.3); in-memory `CityHub` per workspace (presence,
simulated positions, invitations, private chats — nothing of a private chat is stored); MongoDB `city_messages` (TTL 24 h),
`city_blocks`, `city_rules`. Web: new feature `apps/web/src/features/city/` mounted by 019's `VillagePage` (3D and 2D),
drawing other players through new scene hooks in 019's `city-scene.ts`. The walk surface moves to `@sat/shared` so the
server finds paths itself (NFR-5). No new screen id; no GV UI (AC-10.4).

| REQ | Where |
|-----|-------|
| [infra] shared | `packages/shared/src/city.ts` (test-first): 019 layout + walk grid + A* moved from `features/village/city-layout.ts`; `METRE` (= chibi height 1.656 units), `NEAR_METRES = 3`, `WALK_SPEED`; `visibleLength` (graphemes), `CITY_MESSAGE_MAX = 200`, request / event Zod schemas, `CITY_TEXT` (§7 wording), error codes `CITY_BUSY`, `CITY_LEFT`, `CITY_TOO_FAR`, `CITY_RATE_LIMITED`, `CITY_RULES`, `CITY_MESSAGE_INVALID`, `CITY_PARTNER_OFFLINE`, `CITY_REPLACED` |
| REQ-1 Presence | `city.controller.ts` `GET stream?tab&mode&x&z` (`@Sse`): join (spawn / door point, or resume within 8 s grace), `hello` snapshot, `join` / `leave` to others, 1 s `tick`; `POST beat` every 3 s (9 s without → leave, AC-1.5), `POST leave` (AC-1.4), second tab → `replaced` + "Dùng ở đây" (AC-1.7). Web `city-client.ts` (EventSource, beat, leave on unmount / `pagehide`), `city-store.ts`, `OnlineButton`; scene `setOthers` draws each other HV's 011 figure (run pose, still when standing) + DOM name pills, no own ring (AC-1.2); others never block (AC-1.8) |
| REQ-2 Movement | 019 scene reports own targets → `POST move {to}` / `{stop}`; server path from its simulated position at `WALK_SPEED`, broadcast `move {id, path, at}`; devices animate from `now − at` (AC-2.2), reduced motion jumps (AC-2.4) |
| REQ-3 Card / list | `PlayerCard` (tap on another chibi / name: no walk), `PlayersSheet` "Người chơi online" (near first, A→Z, "Ở gần", "Đang bận", "Trò chuyện", "Đi tới", "Chặn"); "Đi tới" walks to the walkable point nearest the other (019 scene) |
| REQ-4 Kênh chung | `GET channel` (≤ 50, 24 h, blocked senders hidden, current names), `POST channel {text}` → stored + `channel` event; TTL index 24 h + devices drop messages ≥ 24 h by server `tick` time (AC-4.8); `ChannelPanel` (collapsed < 1024 px, remembered in `localStorage sat.city.channel`, unread "99+", "Có tin nhắn mới", error + "Thử lại") |
| REQ-5 Rules | `city-filter.ts` (whole-word / phrase match, case- and diacritic-insensitive, `***`), length 1 – 200 graphemes, rate 1 / s and 20 / 60 s per HV in memory (both channels); web `ChatInput` (200 cap, counter, "Gửi" off when blank, plain text only) |
| REQ-6 Invitations | `POST invites {to}` (near ≤ 3 m + 0.5 m slack unless inviter is 2D, busy, left, blocked = silently dropped), `POST invites/:id/{accept,decline,cancel}`, 30 s timer; events `invite`, `inviteClosed`, `busy`; web `InviteDialog`, waiting line, floating "Trò chuyện" for the 3 nearest |
| REQ-7 Private chat | `POST chat/messages {text}` relayed as `chatMessage` to both (never stored or logged), `POST chat/end`; partner in grace → `CITY_PARTNER_OFFLINE`; web `PrivateChatPanel`, end confirm, bubbles 5 s / 60 chars only for the two (scene DOM bubble) |
| REQ-8 Rules + blocks | `GET me` (rules accepted, blocks with names), `POST rules`, `POST blocks {userId}`, `DELETE blocks/:userId`; `RulesNotice` (non-modal so "Quay lại" stays usable), `BlockedSheet`, block confirm from card / list / chat / sender name |
| REQ-9 Connection | client: no `tick` for 2.5 s or stream error → banner, others hidden, sends off; reconnect every 2 s, give up after 60 s with "Thử lại"; on reconnect refetch channel and merge by id; resume position sent as `x,z` (server checks walkable + reachable) |
| REQ-10 Access | `@Roles('HV')`, targets resolved in the caller's workspace city / `StudentDirectory`; lock → beats 401 → removed ≤ 9 s; delete → `CityPurge` (messages, blocks both ways, rules) via 003's `ClassStudentLinks.onStudentDeleted` + `purged` event + eviction; names from `StudentDirectory` at join / fetch (AC-10.7) |
| REQ-11 A11y / 2D | every control is a real button / input; invite dialog focuses "Đồng ý"; polite live region for new messages; 2D: list + channel + invites without proximity (`mode=2d`), standing at the spawn for others |
| [infra] QA | `POST /api/dev/city/bots {count, wander, reply}` / `DELETE` (dev / test only): virtual HV in the caller's city; `[data-city]` on S26 (connection, online, players with `near` / `busy` / position, invite, chat) |

**Data.** `city_messages {workspaceId, userId, text, createdAt}` index `{workspaceId, createdAt}` + TTL `createdAt` 86 400 s;
`city_blocks {workspaceId, userId, blockedId, createdAt}` unique; `city_rules {workspaceId, userId, acceptedAt}` unique.
Logs `city.*` with action, result, reason, length, filtered — never text, names or e-mails (NFR-7).

**New dependency:** none (ADR-0013). **Scaling note:** one API process holds the city (ADR-0013 consequences).

## Constitution Check

- I. Spec is the source of truth — every behaviour maps to an AC; §7 wording verbatim in `CITY_TEXT`.
- II. Verified behaviour — `@sat/shared` `city.ts` test-first (layout, grid, path, near, graphemes, schemas); module code via `/test-module 020`.
- III. Traceability — one task per REQ, all 74 AC listed; test-cases.md cites each AC.
- IV. Simplicity — no dependency, in-memory hub, three small collections; private chats never persisted.
- V. Security — Zod on every input, server-side path / speed / distance / busy / rate / filter checks, workspace-scoped everything, HV only, plain text rendering.
- VI. Observability — structured `city.*` logs for join, leave, message (no content), invite outcomes, chat start / end, blocks, evictions.
- VII. Small, reversible — no migration; collections are additive; the layer can be switched off by not mounting it.
- VIII. Toolchain — `node .sdd/scripts/sdd.mjs run …` only.
