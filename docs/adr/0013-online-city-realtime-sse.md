---
status: proposed
date: 2026-11-05
deciders: architect
feature: 020
---

# ADR-0013: The online city talks over Server-Sent Events + plain POSTs, with an in-memory hub per API process

## Context and Problem Statement

Module 020 "Thành phố trực tuyến" (V26-46) makes S26 a live city: every HV of a workspace who has S26 open sees the
others walk in real time, invites a near HV to a private chat (never stored), and reads / writes a "Kênh chung" kept
24 h. SAT has no two-way real-time channel yet. NFR-1 asks for p95 ≤ 500 ms from a tap to other screens and ≤ 1 s for
messages, NFR-2 for 100 HV per workspace and 1,000 in total, NFR-5 for every check (walkable path, speed, distance,
busy, rate, filter) to be done on the server, AC-1.5 / AC-10.5 for disconnects within 10 s.

## Decision Drivers

- No new runtime dependency unless needed (constitution IV, V; tech.md approved list).
- Reuse the session cookie, `AuthGuard`, `@Roles('HV')`, the Origin rule and the JSON error contract unchanged.
- Server-authoritative positions (NFR-5) — the walkable surface and the path finder must run on the server.
- Hosting is undecided (ADR-0003 pending); the transport must pass ordinary HTTP proxies.

## Considered Options

1. **Server-Sent Events (`@Sse`, built into `@nestjs/common` + `rxjs`) for server → device, plain JSON `POST`s for
   device → server**, presence and invitations in memory, "Kênh chung" / blocks / rules in MongoDB.
2. WebSocket through `@nestjs/websockets` + `@nestjs/platform-ws` (+ `ws`).
3. Socket.IO.
4. Polling.

## Decision Outcome

Chosen option 1, because it meets every 020 requirement with the approved stack: one long-lived `GET /api/city/stream`
per tab (cookie-authenticated, guarded like any route) carries `hello`, `join`, `leave`, `move`, `busy`, `channel`,
`invite`, `chat…`, `replaced`, `purged` and a 1 s `tick` (server time, lets the device notice a dead link within 3 s);
every action is a normal `POST /api/city/…` (Origin rule, Zod validation, `AppError` codes). Devices send only the
**target** of a walk; the server finds the path on the shared walk grid (`@sat/shared` `city.ts`, moved from 019) from
its own simulated position at the fixed walking speed, so positions and speed can never be forged. A heartbeat `POST`
every 3 s keeps a player; 9 s without one (or a lock / delete, which makes it fail) removes them. A closed stream keeps
the player for an 8 s grace so a short drop keeps a private chat (AC-9.5).

### Consequences

- Good: no dependency; same auth, Origin, validation and error handling as every other route; EventSource works through
  HTTP/1.1 proxies; device → server latency is one HTTP round trip (well under 500 ms).
- Bad: one extra request per action and a heartbeat every 3 s (≈ 33 req/s for 100 HV — cheap); each tab holds one of
  the browser's ~6 HTTP/1.1 connections per origin.
- Bad: **presence, invitations and private chats live in the memory of one API process.** Several API processes would
  each hold a partial city. While ADR-0003 is open the app runs as one container (ADR-0002); scaling out needs a shared
  bus (e.g. Redis pub/sub) behind the same `CityHub` interface — record it in ADR-0003.
- Follow-up: a load test for NFR-2 / NFR-3 before production (bots via `POST /api/dev/city/bots`); a proxy in front must
  not buffer `text/event-stream` (nginx `proxy_buffering off`).

## Pros and Cons of the Options

### SSE + POST (chosen)

- Good: built in, cookie auth, auto-reconnect available, `Last-Event-ID` not even needed (the device refetches the 50
  latest messages and merges by id).
- Bad: one-way stream; client → server needs requests.

### WebSocket (`@nestjs/websockets`)

- Good: one socket both ways, slightly less overhead per message.
- Bad: three new dependencies; a second auth path (cookie on upgrade, no `AuthGuard` / `@Roles` / Origin rule / error
  contract), more code for the same result at this scale.

### Socket.IO

- Good: rooms, reconnect, fallbacks.
- Bad: heavy client and server dependency, own protocol; same auth duplication.

### Polling

- Good: trivial.
- Bad: cannot reach 500 ms without hammering the API (100 HV × 2+ req/s), wasteful on phones.
