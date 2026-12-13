<div align="center">

<img src="docs/images/readme/city-map-overview.jpg" alt="SAT's 3D chibi city" width="100%">

# 汉 SAT — A Platform for Teaching & Learning Chinese

**An online classroom for independent Chinese teachers (HSK 1 – 9) — paired with a 3D chibi city
where students use Chinese in everyday situations, every day.**

![Node.js 24](https://img.shields.io/badge/Node.js-24_LTS-339933?logo=nodedotjs&logoColor=white)
![TypeScript 6](https://img.shields.io/badge/TypeScript-6.0_strict-3178C6?logo=typescript&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![NestJS 12](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white)
![MongoDB 8](https://img.shields.io/badge/MongoDB-8-47A248?logo=mongodb&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-3D-000000?logo=threedotjs&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-E2E-2EAD33?logo=playwright&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-1_image-2496ED?logo=docker&logoColor=white)
![Spec-Driven](https://img.shields.io/badge/workflow-Spec--Driven_·_AI_agents-7C3AED)

[Overview](#1-project-overview) ·
[Learning](#part-1--learning) ·
[Entertainment](#part-2--entertainment-the-chibi-conversation-city) ·
[Tech stack](#3-technology-stack) ·
[Architecture](#4-system-architecture) ·
[Structure](#5-project-structure) ·
[Setup](#6-installation--setup) ·
[Usage](#7-usage) ·
[Deployment](#8-deployment) ·
[AI workflow](#ai-driven-development-workflow)

</div>

---

## 1. Project Overview

**SAT** is a web platform for **Chinese teachers who work independently** and for their students. Every teacher owns a
private *workspace*, fully isolated from every other teacher. The product has two complementary parts:

<table>
<tr>
<td width="50%" valign="top">

**Learning**

The full life cycle of a Chinese class: the teacher **builds the curriculum (by hand or with AI)**, opens classes,
assigns exercises with deadlines, sets exams and sees who has done what. Students study the lessons, do
**auto-graded** exercises and exams, review the answers and follow their **class leaderboard**.

</td>
<td width="50%" valign="top">

**Entertainment**

A **3D chibi city** where every student plays as their own character, walks around and steps into a restaurant,
a hotel, a supermarket, a train station, an airport… to **talk in Chinese** with the people there. The language
becomes part of daily life, not just homework.

</td>
</tr>
</table>

| | Teacher | Student |
|---|---|---|
| **Device** | Desktop web (≥ 1280 px) | Mobile-first web (360 – 430 px), installable as an app (PWA) |
| **Account** | Signs up and owns the workspace | Created by the teacher and activated by email |
| **Principle** | The teacher always controls what reaches students — including AI-generated content | Progress in the Entertainment area is private and never counts toward class scores |

> **What makes it different:** the whole project — specification, design, code and testing — runs on a
> **Spec-Driven Development pipeline carried out by AI agents**. Humans keep only two decisions:
> *approving a spec* and *approving a production deploy*. See [AI-Driven Development Workflow](#ai-driven-development-workflow).

---

## 2. Key Features

### Part 1 — Learning

#### For teachers

| Feature | Description |
|---|---|
| **Curricula & lessons** | Each curriculum covers one HSK level and is made of lessons; every lesson has two sections, **Study** and **Exercises**. Publish item by item and preview exactly what students will see |
| **Manual lesson editor** | A lesson is split into steps, each built from blocks: vocabulary, grammar, dialogue, text, flashcards, video, image, audio |
| **AI lesson generation** *(in development)* | Upload your own PDF / Word material with a short description → AI drafts the Study and Exercises sections at the right HSK level → the teacher previews and edits, and nothing reaches students until they press **"Duyệt" (Approve)** |
| **Auto-graded exercises** | 6 question types: multiple choice, fill in the blank, matching, sentence ordering, writing Hanzi from pinyin, reading comprehension; each with answers and explanations |
| **Classes & students** | Create a class on a curriculum, add students one by one or from Excel, activate their accounts by email, hide / show parts of a lesson per class |
| **Deadlines & tracking** | Set a deadline per exercise set per class, see at a glance who has **done / not done** it, spot late submissions; an automatic reminder email goes out at 08:00 on the deadline day |
| **Exams** | Write an exam, assign it to several classes with one schedule (opens · duration · closes), and watch live who has submitted, who is taking it and who has not started |
| **Class ranking** | Ranking score = **30 %** average exercise score + **70 %** average exam score, updated in real time |

<table>
<tr>
<td width="50%"><img src="docs/images/readme/gv-lesson-manual-or-ai.jpg" alt="Build a lesson by hand or with AI"><br><sub><b>Lesson builder</b> — write the lesson by hand, or upload material for the AI to draft.</sub></td>
<td width="50%"><img src="docs/images/readme/gv-ai-review.jpg" alt="Reviewing AI content"><br><sub><b>AI content review</b> — preview on web / mobile, edit, and only then approve.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/images/readme/gv-exercise-editor.jpg" alt="Exercise set editor"><br><sub><b>Exercise editor</b> — sets linked to lesson steps; the structure locks once students have submitted.</sub></td>
<td width="50%"><img src="docs/images/readme/gv-exam-results.jpg" alt="Exam results"><br><sub><b>Exam results</b> — per class: submitted, in progress, not started, average score.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/images/readme/gv-class-progress.jpg" alt="Class progress"><br><sub><b>Class progress</b> — for each exercise set: who has done it, who has not, what is due today.</sub></td>
<td width="50%"><img src="docs/images/readme/gv-class-ranking.jpg" alt="Class ranking"><br><sub><b>Ranking</b> — average exercise score, average exam score and ranking score of every student.</sub></td>
</tr>
</table>

#### For students

| Feature | Description |
|---|---|
| **My classes** | Current, upcoming and finished classes; my exercise progress and current rank |
| **Study** | Study any lesson in any order; dialogues in simplified Hanzi with tone-marked pinyin and a translation that can be toggled on / off |
| **Flashcards** | Flip cards, listen to the pronunciation, shuffle, mark as "learnt" |
| **Exercises** | Each set is done **once**, as soon as the teacher has set a deadline; right after submitting, the student sees the score, their own answers, the correct answers and explanations |
| **Exams** | Countdown timer, autosave, auto-submit when time is up; the 0 – 100 score shows immediately, the answers open after the exam closes |
| **Leaderboard** | A ranking per class with a **3D podium** — the students' own chibi characters stand on it — and the whole class listed below it, 10 per page |
| **Profile** | Avatar, cover photo, customisable chibi character, classmates' profiles |

<p align="center">
<img src="docs/images/readme/hv-learning.jpg" alt="Student: class page, lesson, flashcards, exercise review" width="100%"><br>
<sub><b>Studying on the phone</b> — class page · dialogue lesson with pinyin and translation · flashcards · reviewing an exercise.</sub>
</p>

**Exercises, exams and ranking — on desktop**

<table>
<tr>
<td width="50%"><img src="docs/images/readme/hv-exercise-desktop.jpg" alt="Doing an exercise set on desktop"><br><sub><b>Doing an exercise set</b> — question navigator, multiple choice, fill in the blank; answers are saved as the student goes.</sub></td>
<td width="50%"><img src="docs/images/readme/hv-exercise-review-desktop.jpg" alt="Exercise result with answers and explanations"><br><sub><b>Exercise result</b> — score, then every question with the student's answer, the correct answer and the explanation.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/images/readme/hv-exam-desktop.jpg" alt="Taking an exam on desktop"><br><sub><b>Taking an exam</b> — countdown timer, question grid, one question at a time, autosave.</sub></td>
<td width="50%"><img src="docs/images/readme/hv-exam-list-desktop.jpg" alt="Exam list"><br><sub><b>My exams</b> — open, upcoming and submitted exams with their schedule and score.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/images/readme/leaderboard-podium.jpg" alt="3D podium"><br><sub><b>3D podium</b> — the class top 3 with gold, silver and bronze medals, the rest of the class around them, each as their own chibi character with a name-and-score bubble.</sub></td>
<td width="50%"><img src="docs/images/readme/leaderboard-list-desktop.jpg" alt="Class leaderboard list with pages"><br><sub><b>The whole class below the podium</b> — every classmate from rank 4 down, 10 per page with a pager, the student's own row highlighted and "Vị trí của tôi" (my position) underneath.</sub></td>
</tr>
</table>

**The same on the phone**

<p align="center">
<img src="docs/images/readme/hv-exercise-exam-phone.jpg" alt="Student on the phone: exercise, exercise result, exam, exam score, leaderboard" width="100%"><br>
<sub>Doing an exercise · exercise result with answers and explanations · writing Hanzi in an exam · exam score right after submitting · the class leaderboard.</sub>
</p>

<p align="center">
<img src="docs/images/readme/leaderboard-phone.jpg" alt="Class leaderboard on the phone: podium with the top 3, list page, my position" width="66%"><br>
<sub><b>Leaderboard on the phone</b> — only the top 3 stand on the podium · the rest of the class, 10 per page · the pager and "Vị trí của tôi".</sub>
</p>

<sub>Screenshots of exercises, exams and the leaderboard are taken from the running app with sample data; the first phone
row (class page, lesson, flashcards) and the teacher screenshots come from the UI prototype (<code>specs/screen-flow-design.html</code>).
All Entertainment screenshots are taken from the running app. The UI itself is in Vietnamese.</sub>

### Part 2 — Entertainment: the chibi conversation city

> **The idea:** a language sticks when you *use* it every day. Instead of adding more homework, SAT builds a **chibi
> city** where students slip into their own character — ordering food in a restaurant, checking into a hotel, buying a
> train ticket, checking in at the airport… **all in Chinese**. Play and study are woven together, so that being in
> touch with Chinese becomes a daily habit.

<table>
<tr>
<td width="30%"><img src="docs/images/readme/city-mobile.jpg" alt="The chibi city on a phone"></td>
<td width="70%"><img src="docs/images/readme/city-topics-menu.jpg" alt="Directions to the conversation places"><br><sub><b>Directions → Conversation</b> — pick a place and the character walks to its door by itself. On a phone (left) the student taps the map to stroll around.</sub></td>
</tr>
</table>

**How a conversation works**

1. **Become your character** — the student opens *Entertainment*; their own chibi (outfit and hairstyle of their choice) stands in the town square.
2. **Go where you need to go** — tap a building, or use *Directions → Conversation*; the character finds the way and walks to the door.
3. **Step inside** — each place has its own 3D interior with staff, other customers and props, just like the real thing.
4. **Talk** — what the other character says appears as a **speech bubble** in Hanzi, pinyin and a Vietnamese meaning (each can be
   toggled), with **"Listen"** and **"Listen slowly"** using the device's Mandarin voice.
5. **Pick your reply** — on their turn, the student picks the right answer out of **3 options**. A wrong pick shows a hint written
   for that option and the student tries again — never "failed", no timer.
6. **Finish the story** — every topic is one continuous story in several stages, ending with a **summary** of model sentences and new
   words, always with pinyin and meaning.
7. **Come back every day** — the **"Today {k}/{n}"** label on each building resets at midnight, encouraging students to visit the
   city regularly.

**Every topic, on desktop** — the first turn of each story

<table>
<tr>
<td width="33%"><img src="docs/images/readme/topic-restaurant.jpg" alt="Restaurant · 餐厅"><br><sub><b>Restaurant · 餐厅</b> — the waiter asks "请问几位？" (how many people?); a wrong pick gets its own hint.</sub></td>
<td width="33%"><img src="docs/images/readme/topic-hotel.jpg" alt="Hotel · 酒店"><br><sub><b>Hotel · 酒店</b> — checking in at the front desk, the first of 5 stages.</sub></td>
<td width="33%"><img src="docs/images/readme/topic-supermarket.jpg" alt="Supermarket & market · 超市和市场"><br><sub><b>Supermarket & market · 超市和市场</b> — asking a shop assistant where the milk is.</sub></td>
</tr>
<tr>
<td width="33%"><img src="docs/images/readme/topic-milk-tea.jpg" alt="Milk tea & coffee · 奶茶店和咖啡馆"><br><sub><b>Milk tea & coffee · 奶茶店和咖啡馆</b> — ordering a milk tea at the counter.</sub></td>
<td width="33%"><img src="docs/images/readme/topic-getting-around.jpg" alt="Getting around · 出行和问路"><br><sub><b>Getting around · 出行和问路</b> — asking a passer-by the way to the metro.</sub></td>
<td width="33%"><img src="docs/images/readme/topic-hospital.jpg" alt="Hospital & pharmacy · 医院和药店"><br><sub><b>Hospital & pharmacy · 医院和药店</b> — booking an appointment; the hint reminds the student they are the patient.</sub></td>
</tr>
<tr>
<td width="33%"><img src="docs/images/readme/topic-bank-post.jpg" alt="Bank & post office · 银行和邮局"><br><sub><b>Bank & post office · 银行和邮局</b> — exchanging dollars for yuan at the bank counter.</sub></td>
<td width="33%"><img src="docs/images/readme/topic-train-station.jpg" alt="Train station · 火车站"><br><sub><b>Train station · 火车站</b> — buying a ticket to Shanghai; the hint points out the measure word 张.</sub></td>
<td width="33%"><img src="docs/images/readme/topic-airport.jpg" alt="Airport · 机场"><br><sub><b>Airport · 机场</b> — checking in for the flight with passport and ticket.</sub></td>
</tr>
</table>

**Every topic, on the phone**

<p align="center">
<img src="docs/images/readme/topics-phone.jpg" alt="All 9 conversation topics on a phone" width="100%"><br>
<sub>Restaurant · Hotel · Supermarket & market · Milk tea & coffee · Getting around (top row) — Hospital & pharmacy · Bank & post office · Train station · Airport (bottom row).</sub>
</p>

**9 everyday conversation topics** (HSK 1 – 3)

| Topic | Stages of the story |
|---|---|
| **Restaurant** · 餐厅 cāntīng | Come in and order → Add and swap dishes → Chat with the chef → Pay at the till → Leave |
| **Hotel** · 酒店 jiǔdiàn | Check in → Meet the housekeeper → Report a problem with the room → Order room service → Check out |
| **Supermarket & market** · 超市和市场 | Find products in the supermarket → Ask the price and bargain → Pay at the till |
| **Milk tea & coffee** · 奶茶店和咖啡馆 | Order a milk tea → Order a coffee → The drink was made wrong |
| **Getting around** · 出行和问路 | Ask the way → Take a taxi → Take the metro |
| **Hospital & pharmacy** · 医院和药店 | Book an appointment → See the doctor → Buy medicine |
| **Bank & post office** · 银行和邮局 | Exchange money → Open a bank card → Send a parcel |
| **Train station** · 火车站 huǒchēzhàn | Buy a train ticket → The train is delayed → Board and find your seat |
| **Airport** · 机场 jīchǎng | Check in for the flight → Exchange money → Buy a SIM card → Pass border control |

**Content principles:** fixed scripts, the same for every workspace, reviewed by a Chinese teacher; vocabulary stays within
HSK 1 – 3 (any word above that level is always listed as a new word); progress is private and never counts toward class scores.

---

## 3. Technology Stack

| Layer | Technology | Notes |
|---|---|---|
| **Runtime** | Node.js 24 LTS, npm 11 workspaces | Monorepo, ESM everywhere |
| **Language** | TypeScript 6.0 | `strict` + `noUncheckedIndexedAccess` |
| **Frontend** | React 19, Vite 8, Zustand 5, React Router 8 | SPA, one store per domain, plain CSS + design tokens |
| **3D** | three.js (lazy-loaded) | Chibi characters, map and 3D scenes are all procedural; no game / physics engine |
| **Backend** | NestJS 12 on Express 5, Zod 4, nestjs-pino, helmet | One Nest module per domain |
| **Database** | MongoDB 8 via Mongoose 9 | Learning data is never hard-deleted; contended updates carry `expectedVersion` |
| **Authentication** | Server-side sessions in MongoDB + `httpOnly` cookie | scrypt passwords (`node:crypto`), Origin check on every write |
| **Real time** | Server-Sent Events + POST | In-memory presence / chat hub in the API process |
| **Shared contracts** | `@sat/shared` | Zod schemas, error codes, Vietnam time, pinyin, map path finding — used by both API and web |
| **Testing** | Vitest 5, Testing Library, Supertest, mongodb-memory-server, Playwright | Feature modules are tested by a QA agent through Playwright MCP |
| **Code quality** | ESLint 10, Prettier | |
| **Packaging** | One Docker image (`node:24-alpine`, multi-stage) | The API serves `/api` and the SPA |
| **CI/CD** | GitHub Actions | CI, image build to GHCR, staging → production with approval |

Architecture decisions are recorded as ADRs in [`docs/adr/`](docs/adr/) (0001 – 0014).

---

## 4. System Architecture

```mermaid
flowchart LR
  subgraph Client["Browser / PWA"]
    GV["Teacher · desktop"]
    HV["Student · mobile-first"]
    SPA["React 19 SPA<br/>Zustand stores · React Router"]
    THREE["three.js<br/>(lazy chunks: map, chibi, 3D scenes)"]
    GV --> SPA
    HV --> SPA
    SPA --> THREE
  end

  subgraph Server["One Docker container · Node 24"]
    API["NestJS 12 API<br/>/api/*"]
    STATIC["Static SPA"]
    GUARD["AuthGuard · Roles · Origin check<br/>scoped(workspaceId)"]
    HUB["CityHub<br/>(presence, invitations, private chat)"]
    PORTS["Ports: Clock · Email · Files · Jobs"]
    API --> GUARD
    API --> HUB
    API --> PORTS
  end

  SHARED[["@sat/shared<br/>Zod contracts · VN time · pinyin · path finding"]]
  DB[("MongoDB 8")]

  SPA -- "REST + JSON (cookie sat_sid)" --> API
  SPA -- "SSE /api/city/stream" --> HUB
  SPA -. "page load" .-> STATIC
  GUARD --> DB
  SHARED -.-> SPA
  SHARED -.-> API
```

**Key principles**

- **Layering:** `controller → service → model`. Controllers only handle HTTP and validate input with Zod; services hold the
  business rules and know nothing about Express; every expected failure is an `AppError` with one error contract
  `{ error: { code, message, details?, requestId } }`.
- **Workspace isolation:** every business document carries a `workspaceId` and every query goes through `scoped()`. Another
  workspace's data, a malformed id or the wrong role all return the same `404` — nothing leaks.
- **Learning data is never deleted:** `archivedAt` instead; contended writes carry `expectedVersion` → `409` when stale.
- **Infrastructure behind ports:** `Clock`, `EmailSender`, `FileStorage`, `JobScheduler` have dev/test adapters; business code
  never calls `new Date()` directly, so tests control time.
- **Simple real time:** the online city uses plain SSE + POST; paths are computed on the server with the same code as the
  client (`@sat/shared`).
- **3D kept out of the main bundle:** three.js loads only on 3D screens; the town is built in a Web Worker and cached.

---

## 5. Project Structure

```text
.
├── apps/
│   ├── api/                    # @sat/api — NestJS 12 + Mongoose
│   │   └── src/
│   │       ├── common/         # Shared foundation: auth, tenancy, persistence, validation, ports, dev
│   │       ├── modules/        # One module per domain: accounts, curriculum, classes, exercises, exams,
│   │       │                   #   scoring, profile, game, city, lucky, conversation, missions, temple…
│   │       └── test/           # createTestApp, loginAs, makeWorkspace / makeGv / makeHv
│   └── web/                    # @sat/web — React 19 + Vite + Zustand + React Router
│       └── src/
│           ├── app/            # Screen table (screen id → route), router, ErrorBoundary
│           ├── layouts/        # AuthLayout, TeacherShell (sidebar), StudentShell (tab bar)
│           ├── features/       # One folder per domain: pages, components, store, 3D scenes
│           ├── components/     # Shared UI kit (Button, Dialog, DataTable, HanziText…)
│           └── styles/         # Design tokens + base CSS
├── packages/shared/            # @sat/shared — Zod contracts, enums, error codes, VN time, pinyin, path finding
├── specs/
│   ├── NNN-slug/               # Each module: spec.md → plan.md → tasks.md → test-cases.md → progress.md
│   │   └── testing/e2e/        #   Replayable Playwright scripts saved by the QA agent (TC-###.spec.ts)
│   ├── modules.json            # Module registry, dependencies, screens
│   └── screen-flow-design.html # Click-through prototype by screen id (#T18, #S26…)
├── docs/
│   ├── constitution.md         # Non-negotiable engineering principles
│   ├── steering/               # product.md, tech.md, structure.md, decisions.md, roadmap.md
│   ├── adr/                    # Architecture Decision Records
│   └── runbooks/               # deploy, rollback
├── .claude/                    # Role agents, skills (pipeline commands), guard hooks
├── .sdd/                       # The `sdd` CLI, templates, toolchain contract and gates
├── tests/e2e/                  # Playwright for the foundation + hermetic test server
├── combine-module-test/        # Cross-module integration test suite
├── .github/workflows/          # ci, deploy, claude-review, sdd-spec, sdd-build
├── Dockerfile · docker-compose.yml
└── package.json                # npm workspaces root
```

---

## 6. Installation & Setup

### Requirements

| Tool | Version |
|---|---|
| Node.js | **24 LTS** (see `.nvmrc`) |
| npm | 11 |
| Docker | To run MongoDB during development |
| Git | — |
| [Claude Code](https://code.claude.com) | Optional — to run the AI workflow |

### Steps

```bash
# 1. Get the code
git clone <repo-url> sat && cd sat

# 2. Install dependencies for every workspace
npm ci
npx playwright install chromium          # once, for E2E tests

# 3. Configure the environment
cp .env.example .env                     # adjust if needed; never commit .env

# 4. Start MongoDB 8
docker compose up -d mongo

# 5. Check that everything is green
node .sdd/scripts/sdd.mjs ci             # lint → typecheck → test → build → spec checks
```

### Environment variables

| Variable | Meaning |
|---|---|
| `NODE_ENV` | `development` · `test` · `production` |
| `PORT` | API port |
| `MONGODB_URI` | MongoDB connection string |
| `LOG_LEVEL` | pino log level |
| `APP_ORIGIN` | Allowed origin for write requests |
| `SESSION_TTL_GV_HOURS` | Teacher session lifetime (default 8 hours) |
| `SESSION_TTL_HV_DAYS` | Student session idle lifetime (default 30 days) |

Every variable is validated with Zod in `apps/api/src/config.ts`; secrets come only from the environment, never from code.

---

## 7. Usage

### Development

```bash
npm run dev                # API http://localhost:3000 + web http://localhost:5173 (Vite proxies /api)
npm run build              # build everything
npm run seed -w @sat/api   # sample data (after a build)
```

**Sample accounts after seeding** — workspace *"Workspace của Cô Lan"*:

| Role | Email | Password |
|---|---|---|
| Teacher | `lan@sat.dev` | `LanHSK2026` |
| Student | `hv1@sat.dev` … `hv3@sat.dev` | `HocVien2026` |

Open http://localhost:5173 and sign in as the teacher (desktop layout) or a student (narrow the window to 390 px for the
mobile layout). The UI kit catalogue lives at `/dev/ui` (development only).

### Quality commands — one toolchain

Humans, agents, hooks and CI all run the same commands through the `sdd` CLI:

```bash
node .sdd/scripts/sdd.mjs run lint
node .sdd/scripts/sdd.mjs run typecheck
node .sdd/scripts/sdd.mjs run test -- city-profile      # filter by file name
node .sdd/scripts/sdd.mjs ci --e2e                      # everything CI runs
node .sdd/scripts/sdd.mjs run test:modules -- 008       # replay module 008's saved QA scripts
node .sdd/scripts/sdd.mjs run perf                      # measure the Entertainment area's performance budgets
node .sdd/scripts/sdd.mjs status                        # status of every module in the pipeline
node .sdd/scripts/sdd.mjs trace 008                     # AC → task → test case → script matrix
```

---

## 8. Deployment

The app ships as **one Docker image**: NestJS serves both `/api` and the SPA on port `8080`, with a `HEALTHCHECK` on
`/api/health` (plus `/api/ready`, which checks the database connection).

```bash
docker build -t sat .
docker compose --profile full up -d      # MongoDB + app on http://localhost:8080
```

### CI/CD pipeline

```mermaid
flowchart LR
  PR["Pull request"] --> CI["CI<br/>harness self-test · lint · typecheck<br/>test · build · spec gates · e2e"]
  CI --> MAIN["Merge into main"]
  MAIN --> IMG["Build & push image<br/>ghcr.io/…:sha"]
  IMG --> STG["Deploy staging"] --> SMK1["Smoke test"]
  REL["GitHub Release vX.Y.Z"] --> IMG2["Build & push image"] --> APPROVE{{"Required reviewers<br/>production environment"}}
  APPROVE --> PRD["Deploy production"] --> SMK2["Smoke test"]
```

- **CI** (`.github/workflows/ci.yml`): harness self-test, then `sdd ci` (lint → typecheck → test → build → spec checks),
  Playwright E2E and a container build.
- **Deploy** (`.github/workflows/deploy.yml`): push to `main` → staging; GitHub Release → production after a required
  reviewer approves; `workflow_dispatch` to redeploy or **roll back** an older version.
- **Runbooks:** [`docs/runbooks/deploy.md`](docs/runbooks/deploy.md) (one-time setup: secrets, environments, branch
  protection) and [`docs/runbooks/rollback.md`](docs/runbooks/rollback.md).

> **Current status:** the production host has not been chosen yet (ADR-0003 pending), so the `deploy:*` commands in
> `.sdd/config.json` are still empty. The API deliberately **refuses to start with `NODE_ENV=production`** while it still
> uses the development email / scheduler adapters — a release without real infrastructure cannot reach production.

---

## AI-Driven Development Workflow

SAT is built by **AI agents (Claude) following a Spec-Driven Development process**. Agents do all of the work; humans keep
**two decisions**: approving a spec and approving a production deploy. Every "done" is **verified by machines** (the `sdd`
CLI, hooks, CI) — never taken on an agent's word.

```mermaid
flowchart LR
  IDEA(["Idea / request"]) --> SPEC["/sdd-spec<br/>spec.md · EARS"]
  SPEC --> CLAR["/sdd-clarify<br/>max 5 questions per round"]
  CLAR --> H1{{"Approve spec"}}
  H1 --> PLAN["/sdd-plan<br/>plan · data model · contracts · ADR"]
  PLAN --> TASKS["/sdd-tasks<br/>tasks.md"]
  TASKS --> ANA["/sdd-analyze<br/>independent reviewer"]
  ANA --> MOD["/module NNN<br/>test-cases.md → code"]
  MOD --> QA["/test-module NNN<br/>QA agent · Playwright MCP"]
  QA --> SHIP["/sdd-ship<br/>Pull request"]
  SHIP --> CI["CI"] --> STG["Staging"] --> H2{{"Approve production"}} --> PROD(["Production"])
```

### Role agents — each agent stays in its lane

| Agent | Owns | Never touches |
|---|---|---|
| **product-analyst** | `spec.md` (user stories + EARS acceptance criteria) | Code, plan |
| **architect** | `plan.md`, data model, contracts, ADRs, `tech.md` | Spec requirements |
| **task-planner** | `tasks.md` — ordered, dependency-aware tasks covering every AC | Spec, plan, code |
| **test-engineer** | Foundation tests, written before the code (TDD) | Production code |
| **implementer** | Production code, `progress.md` | Spec, test assertions |
| **QA (`/test-module`)** | Runs test cases like a real user, saves scripts + results | Application code, specs, expected results |
| **reviewer** | `analysis.md`, review sections of `verification.md` | Everything else (read-only) |
| **security-auditor** | Security section of `verification.md` (OWASP Top 10) | Everything else (read-only) |
| **release-engineer** | `.github/`, `Dockerfile`, runbooks, `CHANGELOG.md` | Business logic, specs |

### Deterministic gates

- **No code without an approved spec:** `sdd gate implement <id>` must be open before anything is written under `src/`.
- **Status changes only through the CLI:** `draft → clarified → approved → planned → tasked → implementing → verified → shipped`;
  a hook blocks hand edits to the frontmatter, and only a human can run `sdd approve`.
- **Guard hooks** (`.claude/hooks/`): block dangerous shell commands, block writes outside an agent's lane, prevent weakening
  tests, auto-format on edit, refuse to end a session with a dirty working tree.
- **Project constitution** ([`docs/constitution.md`](docs/constitution.md)): the spec is the source of truth, full traceability,
  the simplest design that works, security by default, observability, small reversible changes, a single toolchain.
- **Bounded fixing:** the same test still failing after 3 honest attempts → the task is marked `blocked` with a diagnosis
  and the agent stops instead of looping.

### Traceability from requirement to evidence

```text
REQ-n  →  AC-n.m (EARS)  →  T### (task)  →  TC-### (user-level test case)  →  testing/e2e/TC-###.spec.ts  (title contains "NNN:AC-n.m")
```

`sdd trace` builds this matrix, and it must show **zero gaps** before a module counts as *verified*. The repository holds
**more than 2,000 E2E scripts** saved by the QA agent, replayable without any AI via `sdd run test:modules -- NNN`.

### Two testing models

| Code | How it is verified |
|---|---|
| **Foundation** — `packages/*`, `apps/api/src/common`, `apps/web/src/{app,layouts,lib,components}`, `tests/e2e` | Test-first: an automated test is written and seen to fail before the implementation; CI runs it on every change |
| **Feature modules** — `specs/NNN-*` | No hand-written test code: every AC has user-level test cases in `test-cases.md`; a **separate QA agent** runs them like a real user through Playwright MCP and saves one script per test case. The implementing agent never edits those scripts or the expected results |

### Starting a new feature with Claude Code

```text
/sdd-spec <feature description>  # creates specs/NNN-slug/spec.md on branch feat/NNN-slug
/sdd-clarify NNN                 # resolve ambiguities
# human, in the terminal: node .sdd/scripts/sdd.mjs approve NNN --by "Your name"
/sdd-plan NNN  →  /sdd-tasks NNN  →  /sdd-analyze NNN    # or /sdd-auto --feature NNN
/module NNN                      # test-cases.md, then the implementation
/test-module NNN                 # QA runs the cases and saves the scripts
/sdd-ship NNN                    # opens a pull request
/sdd-status                      # the whole pipeline at a glance
```

Unattended run: `node .sdd/scripts/sdd.mjs pipeline --feature NNN`. On GitHub: label an issue `sdd:spec` — the
`sdd-spec.yml` workflow turns it into a spec pull request, `sdd-build.yml` builds approved specs, and `claude-review.yml`
reviews every pull request.

### What a `/module NNN` session looks like

| Step | What the agent does | Reads / writes |
|---|---|---|
| 0 | Syncs the state and reads the last **Handoff** block, to resume exactly where an interrupted session stopped | `specs/NNN-*/state.json`, `progress.md` |
| 1 | Reads the spec and only the files it will change; loads skills per layer (NestJS, React, TypeScript) | `spec.md`, `docs/steering/*` |
| 2 | Writes **user-level test cases** for every AC before any code | `test-cases.md` |
| 3 | Implements task by task, keeps the build green, **one commit per task** (`feat(NNN): T012 …`) | `apps/`, `tasks.md`, `progress.md` |
| 4 | Runs lint, typecheck and tests once and records the real results | `progress.md` |
| End | Before stopping: writes a Handoff and updates the dashboard | `progress.md`, `specs/dashboard.html` |

Then a **different** session runs `/test-module NNN`: the QA agent opens a browser through Playwright MCP, follows every test
case like a real user, saves `testing/e2e/TC-###.spec.ts` — and only it may mark the module *verified*.

Further reading: [`docs/WORKFLOW.md`](docs/WORKFLOW.md) · [`docs/AGENT-PLAYBOOK.md`](docs/AGENT-PLAYBOOK.md) ·
[`CLAUDE.md`](CLAUDE.md) · [`specs/index.html`](specs/index.html).

### References

The process combines the strongest ideas from (see [ADR-0001](docs/adr/0001-adopt-spec-driven-development.md)):
[github/spec-kit](https://github.com/github/spec-kit) ·
[AWS Kiro specs](https://kiro.dev/docs/specs/) / [gotalab/cc-sdd](https://github.com/gotalab/cc-sdd) ·
[BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD) ·
[obra/superpowers](https://github.com/obra/superpowers) ·
[Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec) ·
[Anthropic — Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents) ·
[Claude Code best practices](https://www.anthropic.com/engineering/claude-code-best-practices) ·
[anthropics/claude-code-action](https://github.com/anthropics/claude-code-action)

---

<div align="center">
<sub>汉 SAT — Teach Chinese the teacher's way, practise it the student's way.</sub>
</div>
