<div align="center">

<img src="docs/images/readme/city-map-overview.jpg" alt="Bản đồ thành phố 3D Giải trí của SAT" width="100%">

# 汉 SAT — Nền tảng dạy & học tiếng Trung

**Dành cho giáo viên tiếng Trung độc lập (HSK 1 – 9): soạn giáo trình, mở lớp, giao bài, chấm tự động, xếp hạng —
và một thành phố 3D trực tuyến nơi học viên luyện giao tiếp, chơi trò chơi và kiếm xu.**

![Node.js 24](https://img.shields.io/badge/Node.js-24_LTS-339933?logo=nodedotjs&logoColor=white)
![TypeScript 6](https://img.shields.io/badge/TypeScript-6.0_strict-3178C6?logo=typescript&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![NestJS 12](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white)
![MongoDB 8](https://img.shields.io/badge/MongoDB-8-47A248?logo=mongodb&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-3D-000000?logo=threedotjs&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-E2E-2EAD33?logo=playwright&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-1_image-2496ED?logo=docker&logoColor=white)
![Spec-Driven](https://img.shields.io/badge/workflow-Spec--Driven_·_AI_agents-7C3AED)

[Tổng quan](#1-project-overview) ·
[Tính năng](#2-key-features) ·
[Công nghệ](#3-technology-stack) ·
[Kiến trúc](#4-system-architecture) ·
[Cấu trúc](#5-project-structure) ·
[Cài đặt](#6-installation--setup) ·
[Sử dụng](#7-usage) ·
[Triển khai](#8-deployment) ·
[Quy trình AI](#-ai-driven-development-workflow)

</div>

---

## 1. Project Overview

**SAT** là nền tảng web cho **giáo viên dạy tiếng Trung làm việc độc lập**. Mỗi giáo viên (GV) sở hữu một
*workspace* tách biệt hoàn toàn: tự xây giáo trình theo cấp HSK, mở lớp, tạo tài khoản học viên (HV), đặt hạn nộp,
ra đề thi và theo dõi ai đã làm bài nào. Học viên học bài, làm bài tập và bài thi được **chấm tự động**, xem lại
đáp án và leo **bảng xếp hạng của lớp**.

Bên cạnh việc học trên lớp, mỗi học viên có khu **Giải trí** — một **thành phố 3D trực tuyến** của workspace, nơi
nhân vật chibi của chính họ đi dạo, gặp bạn cùng workspace theo thời gian thực, **luyện hội thoại tiếng Trung qua
các câu chuyện 3D** (nhà hàng, khách sạn, sân bay…), chơi trò chơi từ vựng, nhận nhiệm vụ hằng ngày và tiêu xu
trong cửa hàng.

| | Giáo viên (GV) | Học viên (HV) |
|---|---|---|
| **Thiết bị** | Web desktop (≥ 1280 px) | Web mobile-first (360 – 430 px), cài được như ứng dụng (PWA) |
| **Việc chính** | Soạn giáo trình & bài, quản lý lớp và học viên, hạn nộp, bài thi, theo dõi tiến độ | Học bài, làm bài tập (1 lần / bộ), thi, xem đáp án, xếp hạng, hồ sơ, Giải trí |
| **Nguyên tắc** | Giáo viên luôn kiểm soát nội dung đến tay học viên | Tiến độ tự học là riêng tư, không tính vào điểm lớp |

> **Điểm đặc biệt:** toàn bộ dự án — từ đặc tả, thiết kế, mã nguồn đến kiểm thử — được vận hành bằng một
> **quy trình Spec-Driven Development do các AI agent thực hiện**, con người chỉ giữ hai quyết định:
> *duyệt đặc tả* và *duyệt triển khai production*. Xem [AI-Driven Development Workflow](#-ai-driven-development-workflow).

---

## 2. Key Features

### 🏫 Dạy & học trên lớp

| Module | Chức năng |
|---|---|
| **001 · Tài khoản & Xác thực** | GV tự đăng ký; GV nhập email HV (đơn lẻ hoặc Excel) → hệ thống gửi mật khẩu ngẫu nhiên; khóa / mở khóa tài khoản |
| **002 · Giáo trình & Bài** | Giáo trình theo cấp HSK → các Bài, mỗi Bài gồm *Bài học* và *Bài tập*; soạn thủ công, xuất bản, xem trước như học viên |
| **003 · Lớp học** | Lớp, thành viên, ẩn / hiện từng phần theo lớp, hạn nộp theo từng bộ bài tập, email nhắc lúc 08:00 |
| **004 · Bài học & Flashcard** | Các bước học gồm khối từ vựng, ngữ pháp, hội thoại, văn bản, flashcard, video, ảnh, âm thanh |
| **005 · Bài tập** | 6 dạng câu hỏi chấm tự động (trắc nghiệm, điền chỗ trống, nối cặp, sắp xếp câu, viết chữ Hán theo pinyin, đọc hiểu), làm 1 lần, xem lại đáp án + giải thích |
| **006 · Bài thi** | Đề thi độc lập giao cho nhiều lớp, một lịch (mở · thời lượng · đóng), tự nộp khi hết giờ, điểm 0 – 100 ngay, đáp án sau khi đóng |
| **008 · Điểm & Xếp hạng** | Điểm xếp hạng = 30 % trung bình bài tập + 70 % trung bình bài thi; bục vinh danh 3D theo lớp |
| **011 · Hồ sơ học viên** | Hồ sơ cá nhân, ảnh bìa, nhân vật chibi tùy biến, hồ sơ bạn cùng lớp |
| **025 · Ứng dụng cài đặt (PWA)** | Cài lên điện thoại / máy tính, mở đúng màn hình chính theo vai trò, màn hình riêng khi mất mạng |

<table>
<tr>
<td width="50%"><img src="docs/images/readme/teacher-lesson-editor.jpg" alt="Màn hình soạn bài của giáo viên"><br><sub><b>GV · Soạn bài</b> — bước học gồm nhiều khối nội dung, lưu nháp và xuất bản từng mục.</sub></td>
<td width="50%"><img src="docs/images/readme/leaderboard-podium.jpg" alt="Bảng xếp hạng lớp với bục vinh danh 3D"><br><sub><b>HV · Bảng xếp hạng</b> — bục vinh danh 3D với chibi của chính học viên, đồng hạng được xử lý đúng.</sub></td>
</tr>
</table>

### 🌆 Giải trí — thành phố 3D trực tuyến

Một bản đồ thành phố 3D **vẽ hoàn toàn bằng thủ tục (procedural)** — không có file model bên ngoài — với công viên
trung tâm, phố xá, ngoại ô sân bay & nhà ga, chùa, trang trại bò sữa, núi, sông và làng quê. Nhân vật chibi của học
viên đi đến điểm được chạm, tự tìm đường quanh vật cản; camera đi theo.

<table>
<tr>
<td width="50%"><img src="docs/images/readme/online-city-chat.jpg" alt="Thành phố trực tuyến và kênh trò chuyện"><br><sub><b>020 · Thành phố trực tuyến</b> — thấy các bạn cùng workspace di chuyển theo thời gian thực, "Kênh chung" và trò chuyện riêng khi đứng gần nhau.</sub></td>
<td width="50%"><img src="docs/images/readme/city-village.jpg" alt="Phố xá, sông và làng quê trên bản đồ"><br><sub><b>019 · Bản đồ Giải trí</b> — hơn 16 kiểu nhà, công trình chủ đề, sông, cầu đá, ruộng lúa và nhà sàn Tây Nguyên.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/images/readme/conversation-story-3d.jpg" alt="Câu chuyện hội thoại 3D ở khách sạn"><br><sub><b>022 · Giao tiếp theo chủ đề</b> — 9 chủ đề (Nhà hàng, Khách sạn, Sân bay…) thành câu chuyện 3D nhiều chặng: lời thoại Hán tự + pinyin, chọn câu trả lời đúng trong 3, có gợi ý khi sai.</sub></td>
<td width="50%"><img src="docs/images/readme/quiz-millionaire.jpg" alt="Trò chơi AI là triệu phú"><br><sub><b>018 · AI là triệu phú</b> — 20 câu từ vựng theo cấp HSK, đặt cược xu, trợ giúp 50:50 và bỏ qua câu hỏi.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/images/readme/temple-3d.jpg" alt="Chánh điện chùa 3D"><br><sub><b>024 · Chùa</b> — chánh điện 3D dùng chung theo thời gian thực: ngồi bồ đoàn, lạy Phật, cầu nguyện, cúng dường bằng xu.</sub></td>
<td width="50%"><img src="docs/images/readme/lucky-numbers.jpg" alt="Cửa hàng số may mắn"><br><sub><b>021 · Số may mắn</b> — 100 số chỉ viết bằng Hán tự + pinyin; mỗi ngày quay 10 số lúc 20:00 bằng nguồn ngẫu nhiên an toàn.</sub></td>
</tr>
</table>

<div align="center">
<img src="docs/images/readme/mobile-city-and-store.jpg" alt="Bản đồ và cửa hàng 3D trên điện thoại" width="70%"><br>
<sub><b>Mobile-first</b> — bản đồ thành phố và <b>017 · Cửa hàng 3D</b> trên điện thoại: thử đồ lên chibi của chính mình, mua bằng xu.</sub>
</div>

| Module | Chức năng |
|---|---|
| **017 · Trò chơi, xu & Cửa hàng** | Endless runner 3D trả lời câu hỏi tiếng Trung, ví xu (tối đa 300 xu / ngày), cửa hàng 3D 34 món trang phục; GV đặt giá |
| **018 · AI là triệu phú** | Trường quay 3D với chibi MC, cược xu, 3 lần sai là thua, ≥ 18/20 câu đúng được gấp 3 |
| **019 · Giải trí** | Bản đồ thành phố 3D, đi bộ, "Chỉ đường" đến mọi địa điểm, sảnh chờ trò chơi, danh sách tương đương cho bàn phím / trình đọc màn hình |
| **020 · Thành phố trực tuyến** | Hiện diện thời gian thực (SSE), "Kênh chung" lưu 24 h, trò chuyện riêng không lưu, lọc từ ngữ, chặn người dùng; GV không vào được thành phố |
| **021 · Cửa hàng số may mắn** | Mua 1 – 10 số / lần quay, mỗi số trúng được 1 000 xu, cộng tự động |
| **022 · Giao tiếp hằng ngày** | 9 chủ đề, câu chuyện 3D nhiều chặng, giọng đọc tiếng Trung của thiết bị, tiến độ theo ngày |
| **023 · Nhiệm vụ hằng ngày** | 3 nhiệm vụ mỗi ngày (Chủ đề · Hoạt động · Trò chơi) + thưởng hoàn thành, tối đa 170 xu / ngày |
| **024 · Chùa** | Chánh điện 3D, cầu nguyện (GV đọc được theo yêu cầu của chủ sản phẩm), cúng dường bằng xu |

**Chất lượng xuyên suốt:** giao diện tiếng Việt, nội dung tiếng Trung giản thể có pinyin đúng dấu thanh, giờ Việt Nam
(UTC+7), cô lập dữ liệu tuyệt đối giữa các workspace, thiết kế tiếp cận (vai trò ARIA, bàn phím, giảm chuyển động),
chất lượng 3D tự điều chỉnh theo thiết bị.

---

## 3. Technology Stack

| Lớp | Công nghệ | Ghi chú |
|---|---|---|
| **Runtime** | Node.js 24 LTS, npm 11 workspaces | Monorepo, ESM toàn bộ |
| **Ngôn ngữ** | TypeScript 6.0 | `strict` + `noUncheckedIndexedAccess` |
| **Frontend** | React 19, Vite 8, Zustand 5, React Router 8 | SPA, mỗi domain một store, CSS thuần + design tokens |
| **3D** | three.js (lazy-loaded) | Chibi, bản đồ, cảnh 3D đều procedural; không game / physics engine |
| **Backend** | NestJS 12 trên Express 5, Zod 4, nestjs-pino, helmet | Một Nest module cho mỗi domain |
| **Database** | MongoDB 8 qua Mongoose 9 | Ví xu thay đổi bằng compare-and-set trên một document |
| **Xác thực** | Session phía server trong MongoDB + cookie `httpOnly` | Mật khẩu scrypt (`node:crypto`), kiểm tra Origin cho mọi thao tác ghi |
| **Thời gian thực** | Server-Sent Events + POST | Hub hiện diện / trò chuyện trong bộ nhớ của tiến trình API |
| **Hợp đồng dùng chung** | `@sat/shared` | Zod schema, mã lỗi, giờ VN, pinyin, đường đi trên bản đồ — dùng cho cả API và web |
| **Kiểm thử** | Vitest 5, Testing Library, Supertest, mongodb-memory-server, Playwright | Kiểm thử module do QA agent chạy qua Playwright MCP |
| **Chất lượng mã** | ESLint 10, Prettier | |
| **Đóng gói** | Docker một image (`node:24-alpine`, multi-stage) | API phục vụ `/api` và SPA |
| **CI/CD** | GitHub Actions | CI, build image lên GHCR, staging → production có duyệt |

Các quyết định kiến trúc được ghi lại thành ADR trong [`docs/adr/`](docs/adr/) (0001 – 0014).

---

## 4. System Architecture

```mermaid
flowchart LR
  subgraph Client["Trình duyệt / PWA"]
    GV["GV · desktop"]
    HV["HV · mobile-first"]
    SPA["React 19 SPA<br/>Zustand stores · React Router"]
    THREE["three.js<br/>(lazy chunks: bản đồ, chibi, cảnh 3D)"]
    GV --> SPA
    HV --> SPA
    SPA --> THREE
  end

  subgraph Server["Một container Docker · Node 24"]
    API["NestJS 12 API<br/>/api/*"]
    STATIC["SPA tĩnh"]
    GUARD["AuthGuard · Roles · Origin check<br/>scoped(workspaceId)"]
    HUB["CityHub<br/>(hiện diện, lời mời, chat riêng)"]
    PORTS["Ports: Clock · Email · Files · Jobs"]
    API --> GUARD
    API --> HUB
    API --> PORTS
  end

  SHARED[["@sat/shared<br/>Zod contracts · giờ VN · pinyin · đường đi"]]
  DB[("MongoDB 8")]

  SPA -- "REST + JSON (cookie sat_sid)" --> API
  SPA -- "SSE /api/city/stream" --> HUB
  SPA -. "tải trang" .-> STATIC
  GUARD --> DB
  SHARED -.-> SPA
  SHARED -.-> API
```

**Các nguyên tắc chính**

- **Phân lớp:** `controller → service → model`. Controller chỉ xử lý HTTP và kiểm tra đầu vào bằng Zod; service chứa
  nghiệp vụ, không biết đến Express; mọi lỗi dự kiến là `AppError` với hợp đồng lỗi thống nhất
  `{ error: { code, message, details?, requestId } }`.
- **Cô lập workspace:** mọi document nghiệp vụ mang `workspaceId`, mọi truy vấn đi qua `scoped()`. Dữ liệu của
  workspace khác, id sai hoặc sai vai trò đều trả về cùng một `404` — không lộ thông tin.
- **Không xóa dữ liệu học tập:** dùng `archivedAt`; các thao tác có thể tranh chấp mang `expectedVersion` → `409` khi cũ.
- **Hạ tầng qua port:** `Clock`, `EmailSender`, `FileStorage`, `JobScheduler` có adapter dev/test; nghiệp vụ không bao
  giờ gọi `new Date()` trực tiếp, nên kiểm thử điều khiển được thời gian.
- **Thời gian thực đơn giản:** thành phố trực tuyến dùng SSE + POST thuần, đường đi tính phía server bằng cùng mã nguồn
  với client (`@sat/shared`).
- **3D tách khỏi bundle chính:** three.js chỉ được tải khi vào màn hình 3D; bản đồ dựng trong Web Worker và được cache.

---

## 5. Project Structure

```text
.
├── apps/
│   ├── api/                    # @sat/api — NestJS 12 + Mongoose
│   │   └── src/
│   │       ├── common/         # Nền tảng dùng chung: auth, tenancy, persistence, validation, ports, dev
│   │       ├── modules/        # Một module mỗi domain: accounts, curriculum, classes, exercises, exams,
│   │       │                   #   scoring, profile, game, city, lucky, conversation, missions, temple…
│   │       └── test/           # createTestApp, loginAs, makeWorkspace / makeGv / makeHv
│   └── web/                    # @sat/web — React 19 + Vite + Zustand + React Router
│       └── src/
│           ├── app/            # Bảng màn hình (screen id → route), router, ErrorBoundary
│           ├── layouts/        # AuthLayout, TeacherShell (sidebar), StudentShell (tab bar)
│           ├── features/       # Mỗi domain một thư mục: trang, component, store, cảnh 3D
│           ├── components/     # UI kit dùng chung (Button, Dialog, DataTable, HanziText…)
│           └── styles/         # Design tokens + CSS nền
├── packages/shared/            # @sat/shared — Zod contracts, enums, mã lỗi, giờ VN, pinyin, đường đi
├── specs/
│   ├── NNN-slug/               # Mỗi module: spec.md → plan.md → tasks.md → test-cases.md → progress.md
│   │   └── testing/e2e/        #   Script Playwright do QA agent lưu (TC-###.spec.ts), chạy lại được
│   ├── modules.json            # Danh sách module, phụ thuộc, màn hình
│   └── screen-flow-design.html # Prototype click-through theo mã màn hình (#T18, #S26…)
├── docs/
│   ├── constitution.md         # Nguyên tắc kỹ thuật bất biến
│   ├── steering/               # product.md, tech.md, structure.md, decisions.md, roadmap.md
│   ├── adr/                    # Architecture Decision Records
│   └── runbooks/               # deploy, rollback
├── .claude/                    # Agent vai trò, skill (lệnh pipeline), hook bảo vệ
├── .sdd/                       # CLI `sdd`, template, cấu hình toolchain và cổng kiểm soát
├── tests/e2e/                  # Playwright cho phần nền tảng + server kiểm thử kín
├── combine-module-test/        # Bộ kiểm thử tích hợp liên module
├── .github/workflows/          # ci, deploy, claude-review, sdd-spec, sdd-build
├── Dockerfile · docker-compose.yml
└── package.json                # npm workspaces root
```

---

## 6. Installation & Setup

### Yêu cầu

| Công cụ | Phiên bản |
|---|---|
| Node.js | **24 LTS** (xem `.nvmrc`) |
| npm | 11 |
| Docker | Để chạy MongoDB khi phát triển |
| Git | — |
| [Claude Code](https://code.claude.com) | Tùy chọn — để chạy quy trình AI |

### Các bước

```bash
# 1. Lấy mã nguồn
git clone <repo-url> sat && cd sat

# 2. Cài dependency cho toàn bộ workspace
npm ci
npx playwright install chromium          # một lần, cho kiểm thử E2E

# 3. Cấu hình môi trường
cp .env.example .env                     # chỉnh nếu cần, không commit .env

# 4. Khởi động MongoDB 8
docker compose up -d mongo

# 5. Kiểm tra mọi thứ xanh
node .sdd/scripts/sdd.mjs ci             # lint → typecheck → test → build → kiểm tra đặc tả
```

### Biến môi trường

| Biến | Ý nghĩa |
|---|---|
| `NODE_ENV` | `development` · `test` · `production` |
| `PORT` | Cổng của API |
| `MONGODB_URI` | Chuỗi kết nối MongoDB |
| `LOG_LEVEL` | Mức log của pino |
| `APP_ORIGIN` | Origin hợp lệ cho các request ghi |
| `SESSION_TTL_GV_HOURS` | Thời gian sống của phiên GV (mặc định 8 giờ) |
| `SESSION_TTL_HV_DAYS` | Thời gian sống của phiên HV khi không hoạt động (mặc định 30 ngày) |

Mọi biến được kiểm tra bằng Zod tại `apps/api/src/config.ts`; secret chỉ đến từ môi trường, không bao giờ nằm trong mã.

---

## 7. Usage

### Chạy khi phát triển

```bash
npm run dev            # API http://localhost:3000 + web http://localhost:5173 (Vite proxy /api)
npm run build          # build toàn bộ
npm run seed -w @sat/api   # dữ liệu mẫu (sau khi build)
```

**Tài khoản mẫu sau khi seed** — workspace *"Workspace của Cô Lan"*:

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Giáo viên | `lan@sat.dev` | `LanHSK2026` |
| Học viên | `hv1@sat.dev` … `hv3@sat.dev` | `HocVien2026` |

Mở http://localhost:5173, đăng nhập bằng tài khoản GV (màn hình desktop) hoặc HV (thu nhỏ cửa sổ về 390 px để có
giao diện mobile). Catalogue UI kit ở `/dev/ui` (chỉ ở môi trường dev).

### Lệnh chất lượng — một toolchain duy nhất

Người, agent, hook và CI đều chạy cùng một bộ lệnh qua CLI `sdd`:

```bash
node .sdd/scripts/sdd.mjs run lint
node .sdd/scripts/sdd.mjs run typecheck
node .sdd/scripts/sdd.mjs run test -- city-profile      # lọc theo tên file
node .sdd/scripts/sdd.mjs ci --e2e                      # toàn bộ những gì CI chạy
node .sdd/scripts/sdd.mjs run test:modules -- 008       # chạy lại script QA đã lưu của module 008
node .sdd/scripts/sdd.mjs run perf                      # đo ngân sách hiệu năng khu Giải trí
node .sdd/scripts/sdd.mjs status                        # trạng thái mọi module trong pipeline
node .sdd/scripts/sdd.mjs trace 008                     # ma trận AC → task → test case → script
```

---

## 8. Deployment

Ứng dụng được đóng gói thành **một Docker image**: NestJS phục vụ cả `/api` lẫn SPA trên cổng `8080`, có
`HEALTHCHECK` trên `/api/health` (ngoài ra còn `/api/ready` kiểm tra kết nối database).

```bash
docker build -t sat .
docker compose --profile full up -d      # MongoDB + app trên http://localhost:8080
```

### Pipeline CI/CD

```mermaid
flowchart LR
  PR["Pull request"] --> CI["CI<br/>harness self-test · lint · typecheck<br/>test · build · spec gates · e2e"]
  CI --> MAIN["Merge vào main"]
  MAIN --> IMG["Build & push image<br/>ghcr.io/…:sha"]
  IMG --> STG["Deploy staging"] --> SMK1["Smoke test"]
  REL["GitHub Release vX.Y.Z"] --> IMG2["Build & push image"] --> APPROVE{{"Người duyệt<br/>môi trường production"}}
  APPROVE --> PRD["Deploy production"] --> SMK2["Smoke test"]
```

- **CI** (`.github/workflows/ci.yml`): tự kiểm tra harness, rồi `sdd ci` (lint → typecheck → test → build → kiểm tra
  đặc tả), E2E Playwright và build container.
- **Deploy** (`.github/workflows/deploy.yml`): push vào `main` → staging; GitHub Release → production sau khi người
  được chỉ định phê duyệt; `workflow_dispatch` để redeploy hoặc **rollback** một phiên bản cũ.
- **Runbook:** [`docs/runbooks/deploy.md`](docs/runbooks/deploy.md) (thiết lập một lần: secrets, environments, branch
  protection) và [`docs/runbooks/rollback.md`](docs/runbooks/rollback.md).

> **Trạng thái hiện tại:** nơi lưu trữ production chưa được chọn (ADR-0003 đang chờ), nên các lệnh `deploy:*` trong
> `.sdd/config.json` vẫn trống. API được thiết kế **từ chối khởi động với `NODE_ENV=production`** khi còn dùng adapter
> email / lịch chạy dành cho dev — bảo vệ không cho bản thiếu hạ tầng thật lên production.

---

## 🤖 AI-Driven Development Workflow

SAT được xây dựng bởi **các AI agent (Claude) theo quy trình Spec-Driven Development**. Agent làm toàn bộ công việc;
con người giữ **hai quyết định**: duyệt đặc tả và duyệt triển khai production. Mọi "đã xong" đều được **máy kiểm chứng**
(CLI `sdd`, hook, CI) — không dựa vào lời agent.

```mermaid
flowchart LR
  IDEA(["💡 Ý tưởng / yêu cầu"]) --> SPEC["/sdd-spec<br/>spec.md · EARS"]
  SPEC --> CLAR["/sdd-clarify<br/>tối đa 5 câu hỏi / vòng"]
  CLAR --> H1{{"👤 Duyệt spec"}}
  H1 --> PLAN["/sdd-plan<br/>plan · data model · contracts · ADR"]
  PLAN --> TASKS["/sdd-tasks<br/>tasks.md"]
  TASKS --> ANA["/sdd-analyze<br/>reviewer độc lập"]
  ANA --> MOD["/module NNN<br/>test-cases.md → code"]
  MOD --> QA["/test-module NNN<br/>QA agent · Playwright MCP"]
  QA --> SHIP["/sdd-ship<br/>Pull request"]
  SHIP --> CI["CI"] --> STG["Staging"] --> H2{{"👤 Duyệt production"}} --> PROD(["🚀 Production"])
```

### Agent theo vai trò — mỗi agent ở đúng làn của mình

| Agent | Sở hữu | Không bao giờ đụng vào |
|---|---|---|
| **product-analyst** | `spec.md` (user story + tiêu chí chấp nhận EARS) | Code, plan |
| **architect** | `plan.md`, data model, contracts, ADR, `tech.md` | Yêu cầu trong spec |
| **task-planner** | `tasks.md` — task có thứ tự, phụ thuộc, phủ mọi AC | Spec, plan, code |
| **test-engineer** | Kiểm thử phần nền tảng, viết trước khi code (TDD) | Mã production |
| **implementer** | Mã production, `progress.md` | Spec, assertion của test |
| **QA (`/test-module`)** | Chạy test case như người dùng thật, lưu script + kết quả | Mã ứng dụng, spec, kết quả mong đợi |
| **reviewer** | `analysis.md`, phần review của `verification.md` | Mọi thứ khác (chỉ đọc) |
| **security-auditor** | Phần bảo mật của `verification.md` (OWASP Top 10) | Mọi thứ khác (chỉ đọc) |
| **release-engineer** | `.github/`, `Dockerfile`, runbook, `CHANGELOG.md` | Logic nghiệp vụ, spec |

### Cổng kiểm soát tất định

- **Không có code khi spec chưa được duyệt:** `sdd gate implement <id>` phải mở trước khi viết vào `src/`.
- **Trạng thái chỉ đổi qua CLI:** `draft → clarified → approved → planned → tasked → implementing → verified → shipped`;
  một hook chặn mọi sửa tay vào frontmatter, và chỉ con người mới chạy được `sdd approve`.
- **Hook bảo vệ** (`.claude/hooks/`): chặn lệnh shell nguy hiểm, chặn ghi ra ngoài làn của agent, không cho làm yếu
  test, tự format khi sửa file, không kết thúc phiên khi cây làm việc còn bẩn.
- **Hiến pháp dự án** ([`docs/constitution.md`](docs/constitution.md)): spec là nguồn sự thật, truy vết đầy đủ, đơn giản
  nhất có thể, bảo mật mặc định, quan sát được, thay đổi nhỏ và đảo ngược được, một toolchain duy nhất.
- **Giới hạn sửa lỗi:** cùng một test thất bại sau 3 lần sửa trung thực → task bị đánh dấu `blocked` kèm chẩn đoán,
  agent dừng lại thay vì lặp vô hạn.

### Truy vết từ yêu cầu đến bằng chứng

```text
REQ-n  →  AC-n.m (EARS)  →  T### (task)  →  TC-### (test case người dùng)  →  testing/e2e/TC-###.spec.ts  (tiêu đề chứa "NNN:AC-n.m")
```

`sdd trace` dựng ma trận này và phải **không còn khoảng trống** trước khi một module được coi là *verified*. Hiện kho mã
có **hơn 2 000 script E2E** do QA agent lưu lại, chạy lại được không cần AI bằng `sdd run test:modules -- NNN`.

### Hai mô hình kiểm thử

| Mã nguồn | Cách kiểm chứng |
|---|---|
| **Nền tảng** — `packages/*`, `apps/api/src/common`, `apps/web/src/{app,layouts,lib,components}`, `tests/e2e` | Test-first: test tự động được viết và thấy thất bại trước khi cài đặt; CI chạy trên mọi thay đổi |
| **Module tính năng** — `specs/NNN-*` | Không viết test bằng tay: mỗi AC có test case cấp người dùng trong `test-cases.md`; một **QA agent riêng** thực thi như người dùng thật bằng Playwright MCP, lưu một script cho mỗi test case. Agent cài đặt không bao giờ sửa script hay kết quả mong đợi |

### Bắt đầu một tính năng mới với Claude Code

```text
/sdd-spec <mô tả tính năng>     # tạo specs/NNN-slug/spec.md trên nhánh feat/NNN-slug
/sdd-clarify NNN                # làm rõ điểm mơ hồ
# 👤 con người, ở terminal: node .sdd/scripts/sdd.mjs approve NNN --by "Tên bạn"
/sdd-plan NNN  →  /sdd-tasks NNN  →  /sdd-analyze NNN    # hoặc /sdd-auto --feature NNN
/module NNN                     # test-cases.md rồi cài đặt
/test-module NNN                # QA chạy và lưu script
/sdd-ship NNN                   # mở pull request
/sdd-status                     # xem toàn cảnh pipeline
```

Chạy không giám sát: `node .sdd/scripts/sdd.mjs pipeline --feature NNN`. Chạy trên GitHub: gắn label `sdd:spec` vào
một issue — workflow `sdd-spec.yml` sinh spec thành pull request, `sdd-build.yml` build spec đã được duyệt, và
`claude-review.yml` review mọi pull request.

### Một phiên `/module NNN` diễn ra thế nào

| Bước | Agent làm gì | Đọc / ghi |
|---|---|---|
| 0 | Đồng bộ trạng thái, đọc khối **Handoff** cuối để làm tiếp đúng chỗ nếu phiên trước bị ngắt | `specs/NNN-*/state.json`, `progress.md` |
| 1 | Đọc spec và đúng các file sẽ sửa; nạp skill theo tầng (NestJS, React, TypeScript) | `spec.md`, `docs/steering/*` |
| 2 | Viết **test case cấp người dùng** cho mọi AC trước khi code | `test-cases.md` |
| 3 | Cài đặt từng task, giữ build xanh, **mỗi task một commit** (`feat(NNN): T012 …`) | `apps/`, `tasks.md`, `progress.md` |
| 4 | Chạy lint, typecheck, test một lần và ghi kết quả thật | `progress.md` |
| ⏹ | Trước khi dừng: ghi Handoff, cập nhật dashboard | `progress.md`, `specs/dashboard.html` |

Sau đó một phiên **khác** chạy `/test-module NNN`: QA agent mở trình duyệt qua Playwright MCP, làm theo từng test case như
người dùng thật, lưu script `testing/e2e/TC-###.spec.ts` và chỉ nó mới được đánh dấu module là *verified*.

Tài liệu chi tiết: [`docs/WORKFLOW.md`](docs/WORKFLOW.md) · [`docs/AGENT-PLAYBOOK.md`](docs/AGENT-PLAYBOOK.md) ·
[`CLAUDE.md`](CLAUDE.md) · [`specs/index.html`](specs/index.html).

### Tham khảo

Quy trình kết hợp những ý tưởng mạnh nhất từ (xem [ADR-0001](docs/adr/0001-adopt-spec-driven-development.md)):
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
<sub>汉 SAT — Học tiếng Trung theo cách của giáo viên, luyện tập theo cách của học viên.</sub>
</div>
