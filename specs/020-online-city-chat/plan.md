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

## V26-48 — glass chat panels, the larger map (2026-11-05)

No endpoint, schema or dependency change. 019 V26-48 moves the town's blocking layout into `@sat/shared` `city.ts` and widens
the walk grid to the forest edge (019 plan V26-48); `CityHub` already builds that grid, so server-side paths, the position check
on resume and the "Đi tới" target follow the new surface by themselves (NFR-5).

| REQ | Where |
|-----|-------|
| REQ-12 glass panels (AC-12.1 – AC-12.3), NFR-8 | `styles/tokens.css` glass tokens, test-first in `tokens.test.ts` (panel tint 20 – 50 %, no-blur fallback 50 – 70 %, backing ≥ 85 %, solid ≥ 95 %, text / icon contrast on the backing ≥ 4.5 / 3 against the darkest and lightest map colours); `features/city/city.css`: "Kênh chung" (open + the collapsed button), the private chat, "Người chơi online", the player card, the invitation box and the waiting line get a translucent tint with `backdrop-filter: blur()`, radius ≥ 16 px, a thin light rim; every text, icon, input and button sits on its own ≥ 85 % backing (head bar, message bubbles, input row, buttons, list rows); `@supports not (backdrop-filter …)` → the 50 – 70 % tint; `prefers-reduced-transparency: reduce`, `prefers-contrast: more`, `forced-colors: active` → ≥ 95 % (layout unchanged). Rules box, block list, confirmations, banner, speech bubbles and the 2D layer keep their opaque look |
| AC-12.4 | presses on a panel never reach the map: the map handles only presses whose target is the map itself (019 `VillageMap` ignores targets inside `.city-layer` panels) — checked and kept |
| NFR-3 (smallest zoom, 100 HVs) | measured with 100 dev bots at 0 % and 50 %; bots now start anywhere on the larger surface. If the median misses 30 fps, the other HVs' figures are drawn simplified while a chibi is under 12 px tall (one instanced capsule per HV in its outfit colour, names kept) — decided by the measurement, recorded in the Handoff |

Constitution Check (V26-48): I — maps to REQ-12 and the amended NFR-3 / NFR-8; II — tokens test-first, module code via
`/test-module 020`; III — T015 – T018 list every new AC; IV — CSS only for the glass, no dependency; V — no new input; VI — no
new server behaviour; VII — one task per commit; VIII — toolchain only.

## V26-49 — chat behind round icons, taller panels, every chat element a water drop (2026-11-06)

Web only (no endpoint, schema or dependency change).

| REQ | Where |
|-----|-------|
| Foundation (AC-12.2, AC-12.3, AC-12.5, NFR-8; 019 AC-16.1 – AC-16.3) | `styles/tokens.css` test-first in `tokens.test.ts`: panel tint 0.30, `--glass-drop` (a drop inside a panel; panel + drop ≤ 70 %), `--glass-float` (a drop or menu straight on the map, ≤ 70 %), edge colour; contrast of `--text` / `--primary-text` on a drop inside a panel and on a float ≥ 4.5 : 1, of icons ≥ 3 : 1, and a drop's boundary (its edge or its fill) ≥ 3 : 1 against the colour behind, over black, white and the city colours; `components/Icon` gets a `chat` (speech bubble) icon, test-first |
| REQ-4, REQ-7 icons and panels (AC-4.1, AC-4.2, AC-4.6, AC-4.11, AC-4.12, AC-7.5, AC-7.9 – AC-7.12, AC-11.1, AC-11.3, NFR-1, NFR-9) | `city-store.ts`: `channelOpen` always false on entry (no localStorage), `chatOpen` + `chatUnread` (partner lines and the "đã rời" line while folded), `openChannel()` / `openChat()` fold the other panel (one open at a time), `foldChannel()` / `foldChat()`; `CityPanels.tsx`: round icon buttons (`chat` icon, name "Kênh chung" / "Trò chuyện với {Tên}" + badge count, CSS tooltip), panels stay mounted while folded (draft text kept), opening scrolls to the newest message and focuses the title, "Thu gọn" / Esc fold and focus the icon; `CityLayer.tsx` dock: icons bottom-left 16 px, the open panel > 430 px from under the bar (`--village-bar-bottom`) to 16 px above the bottom, ≤ 720 px, ≤ 400 px wide and clear of 019's button column, ≤ 430 px full width 70 % high; the other icon beside the panel (> 430 px) or above it (≤ 430 px); 019 `VillagePage` no longer subtracts a docked panel from the zoom area (019 §7) |
| REQ-12 water drops (AC-12.1 – AC-12.5, NFR-3, NFR-8) | `city.css`: every message bubble, the head bar, the input field, every button of the panels and dialogs ("Gửi", "Danh sách chặn", "Thu gọn", "Chặn", "Kết thúc", "Đóng", "Trò chuyện", "Đi tới", "Đồng ý", "Từ chối", "Hủy lời mời", "Có tin nhắn mới"), the player rows, the floating "Trò chuyện", the round icons and their badges, the speech bubbles — translucent blurred drops with a light rim and a highlight, text in `--text` / `--primary-text` (no `--text-2` / red text on glass); `@supports not` blur → the no-blur tint; reduced transparency / more contrast / forced colours → solid ≥ 95 %, same layout |

Constitution Check (V26-49): I — maps to the amended / new ACs of REQ-4, REQ-7, REQ-11, REQ-12 and NFR-1, 3, 8, 9; II —
tokens and the Icon test-first, module code via `/test-module 020`; III — T019 – T022 list every changed AC; IV — CSS and
existing components only; V — no new input; VI — no new server behaviour; VII — one task per commit; VIII — toolchain only.

## V26-51 — chat panel like the owner's picture: dark panel, tabs, letter avatars, green own bubbles (2026-11-06)

Web only: no endpoint, no schema, no dependency.

| REQ | Where |
|-----|-------|
| REQ-13, REQ-4 / REQ-7 wording, AC-11.1, NFR-9 | `CityPanels.tsx`: the two panels become **one** `ChatPanel` (`section.city-panel`, `data-tab`) — a `role="tablist"` head: tab "Kênh chung" and, while a private chat exists, tab "Trò chuyện với {Tên}" (roving tabindex, ← / → select, a badge in the tab and its count in the tab's name, a CSS tooltip with the full name, names cut with "…"); round "Tùy chọn" (`more` icon, `aria-haspopup="menu"`) and "Thu gọn" (`down`); the note line of the selected tab; two `role="tabpanel"` bodies kept mounted so drafts survive (`.city-panel--channel`, `.city-panel--chat`). The **"Tùy chọn" menu** (`role="menu"`, arrows, Enter / Space, Esc → the button; a transparent backdrop so an outside press only closes it): "Danh sách chặn" / "Chặn", "Kết thúc" (no "Kết thúc" once the other left; then a visible "Đóng" under the line). Messages: others on the left — a letter avatar (`avatar.ts`: first letter of the last word of Họ tên, NFC, upper-cased with `vi`; a tone fixed by a hash of the user id over six `--chat-avatar-*`), "{Họ tên} · {giờ}" above a grey bubble (in "Kênh chung" the name stays the "Chặn" button); own on the right — the time above, a green bubble, a visually hidden "Bạn". Input row: a dark pill, a round icon-only "Gửi" (`send` icon, tooltip), the counter under the field. `city-store.ts`: the selected tab stays `channelOpen` / `chatOpen` (folded = both false); ending, "Đóng" or blocking the partner while the chat tab is shown now selects "Kênh chung" instead of folding (AC-7.6, AC-8.6). `CityLayer.tsx`: no round chat button while the panel is open (AC-13.8) |
| REQ-12 (AC-12.1 – AC-12.6, NFR-8) | `tokens.css` `--chat-*` test-first in `tokens.test.ts`: the panel a dark olive at 86 % (80 – 90 %), solid 97 %, the bar / tab / bubble / edge / ink / green own bubble / six avatar tones, every text ≥ 4.5:1 and every edge ≥ 3:1 over black and white backdrops. `city.css`: the panel, its menu, "Người chơi online", the player card, the invitation box and the waiting line in the dark style — blurred in 3D, solid without blur in 2D; UI-kit buttons inside re-coloured for the dark surface; the round chat buttons, the floating "Trò chuyện" and the speech bubbles keep the V26-49 water drops (019's style); ≥ 95 % under reduced transparency / more contrast / forced colours. The V26-49 in-panel drop rules are removed |

Constitution Check (V26-51): I — maps to the amended ACs of REQ-4, REQ-7, AC-11.1, REQ-12, NFR-8, NFR-9 and the new
AC-12.6, REQ-13; II — the dark tokens test-first, module code via `/test-module 020`; III — T025 – T028 list every changed
AC; IV — CSS, existing icons and components only, one small pure helper (`avatar.ts`); V — no new input; VI — no new
server behaviour; VII — one task per commit; VIII — toolchain only.

## V26-52 — lighter chat frames with a light blur (2026-11-06)

Web only (CSS and tokens); no endpoint, no component change, no dependency.

| REQ | Where |
|-----|-------|
| REQ-12 (AC-12.1) | `tokens.css` test-first in `tokens.test.ts`: `--chat-panel` 70 % (65 – 75 %), a new `--chat-blur` 4 px (2 – 6 px); to keep AC-12.2 over a black or white map the secondary text `--chat-ink-2` becomes near-white, the bar 8 %, the grey bubble 12 %, the edge 55 % white; `--chat-menu` removed — the "Tùy chọn" menu uses `--chat-panel` + blur like the panel. `city.css`: the panel, the menu, "Người chơi online", the player card, the invitation box and the waiting line blur by `--chat-blur` instead of `--glass-blur`; 2D and the solid modes unchanged (97 %) |

Constitution Check (V26-52): I — AC-12.1 only; II — tokens test-first, module code via `/test-module 020`; III — T029 –
T031 list AC-12.1 / AC-12.2; IV — tokens and CSS only; V – VI — nothing new; VII — one task per commit; VIII — toolchain only.
