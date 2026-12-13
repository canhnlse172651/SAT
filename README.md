<div align="center">

<img src="docs/images/readme/city-map-overview.jpg" alt="Thành phố chibi 3D của SAT" width="100%">

# 汉 SAT — Nền tảng dạy & học tiếng Trung

**Lớp học trực tuyến cho giáo viên tiếng Trung độc lập (HSK 1 – 9) — kết hợp với một thành phố chibi 3D,
nơi học viên dùng tiếng Trung trong các tình huống đời thường mỗi ngày.**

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
[Học tập](#-phần-1--học-tập) ·
[Giải trí](#-phần-2--giải-trí-thành-phố-chibi-giao-tiếp) ·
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

**SAT** là nền tảng web dành cho **giáo viên dạy tiếng Trung làm việc độc lập** và học viên của họ. Mỗi giáo viên sở
hữu một *workspace* riêng, tách biệt hoàn toàn với giáo viên khác. Sản phẩm gồm hai mảng bổ trợ cho nhau:

<table>
<tr>
<td width="50%" valign="top">

**📚 Học tập**

Toàn bộ vòng đời một lớp tiếng Trung: giáo viên **soạn giáo trình (thủ công hoặc bằng AI)**, mở lớp, giao bài tập
có hạn nộp, ra bài thi, theo dõi ai đã làm, ai chưa làm. Học viên học bài, làm bài được **chấm tự động**, xem lại
đáp án và theo dõi **xếp hạng của lớp**.

</td>
<td width="50%" valign="top">

**🌆 Giải trí**

Một **thành phố chibi 3D** nơi mỗi học viên hóa thân vào nhân vật của chính mình, đi dạo và bước vào nhà hàng,
khách sạn, siêu thị, nhà ga, sân bay… để **giao tiếp bằng tiếng Trung** với người trong đó. Ngôn ngữ trở thành
một phần của sinh hoạt hằng ngày, không chỉ là bài trên lớp.

</td>
</tr>
</table>

| | Giáo viên (GV) | Học viên (HV) |
|---|---|---|
| **Thiết bị** | Web desktop (≥ 1280 px) | Web mobile-first (360 – 430 px), cài được như ứng dụng (PWA) |
| **Tài khoản** | Tự đăng ký, là chủ workspace | Do giáo viên tạo và kích hoạt qua email |
| **Nguyên tắc** | Giáo viên luôn kiểm soát nội dung đến tay học viên — kể cả nội dung do AI tạo | Tiến độ ở khu Giải trí là riêng tư, không tính vào điểm lớp |

> **Điểm đặc biệt:** toàn bộ dự án — từ đặc tả, thiết kế, mã nguồn đến kiểm thử — được vận hành bằng một
> **quy trình Spec-Driven Development do các AI agent thực hiện**, con người chỉ giữ hai quyết định:
> *duyệt đặc tả* và *duyệt triển khai production*. Xem [AI-Driven Development Workflow](#-ai-driven-development-workflow).

---

## 2. Key Features

### 📚 Phần 1 — Học tập

#### 👩‍🏫 Dành cho giáo viên

| Tính năng | Mô tả |
|---|---|
| **Giáo trình & Bài** | Mỗi giáo trình là một cấp HSK, gồm các Bài; mỗi Bài có hai phần **Bài học** và **Bài tập**. Xuất bản từng mục, xem trước đúng như học viên thấy |
| **Soạn bài thủ công** | Bài học chia thành các bước, mỗi bước ghép từ các khối: từ vựng, ngữ pháp, hội thoại, văn bản, flashcard, video, ảnh, âm thanh |
| **Soạn bài bằng AI** *(đang phát triển)* | Tải lên tài liệu PDF / Word của chính giáo viên kèm mô tả ngắn → AI tạo bản nháp Bài học và Bài tập đúng cấp HSK → giáo viên xem trước, chỉnh sửa, và chỉ khi bấm **"Duyệt"** nội dung mới đến học viên |
| **Bài tập chấm tự động** | 6 dạng câu hỏi: trắc nghiệm, điền chỗ trống, nối cặp, sắp xếp từ thành câu, viết chữ Hán theo pinyin, đọc hiểu; kèm đáp án và giải thích |
| **Lớp học & học viên** | Tạo lớp gắn giáo trình, thêm học viên đơn lẻ hoặc từ Excel, kích hoạt tài khoản qua email, ẩn / hiện từng phần của Bài theo từng lớp |
| **Hạn nộp & theo dõi** | Đặt hạn nộp cho từng bộ bài tập theo lớp, xem ngay ai **Đã làm / Chưa làm**, nhận diện nộp muộn; email nhắc tự động lúc 08:00 ngày đến hạn |
| **Bài thi** | Soạn đề, giao cho nhiều lớp, một lịch thi (giờ mở · thời lượng · giờ đóng), theo dõi trực tiếp ai đã nộp, đang làm, chưa làm |
| **Xếp hạng lớp** | Điểm xếp hạng = **30 %** trung bình bài tập + **70 %** trung bình bài thi, cập nhật theo thời gian thực |

<table>
<tr>
<td width="50%"><img src="docs/images/readme/gv-lesson-manual-or-ai.jpg" alt="Soạn bài thủ công hoặc bằng AI"><br><sub><b>Soạn bài</b> — chọn soạn thủ công hoặc tải tài liệu lên để AI tạo bản nháp.</sub></td>
<td width="50%"><img src="docs/images/readme/gv-ai-review.jpg" alt="Review nội dung AI"><br><sub><b>Review nội dung AI</b> — xem trước trên web / mobile, chỉnh sửa, rồi mới "Duyệt".</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/images/readme/gv-exercise-editor.jpg" alt="Soạn bộ bài tập"><br><sub><b>Soạn bài tập</b> — bộ bài tập liên kết với bước học, khóa cấu trúc khi đã có bài nộp.</sub></td>
<td width="50%"><img src="docs/images/readme/gv-exam-results.jpg" alt="Kết quả bài thi"><br><sub><b>Kết quả bài thi</b> — theo dõi từng lớp: đã nộp, đang làm, chưa làm, điểm trung bình.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/images/readme/gv-class-progress.jpg" alt="Tiến độ lớp"><br><sub><b>Tiến độ lớp</b> — mỗi bộ bài tập: ai đã làm, ai chưa làm, hạn nộp hôm nay.</sub></td>
<td width="50%"><img src="docs/images/readme/gv-class-ranking.jpg" alt="Xếp hạng lớp"><br><sub><b>Xếp hạng</b> — trung bình bài tập, bài thi và điểm xếp hạng của từng học viên.</sub></td>
</tr>
</table>

#### 🧑‍🎓 Dành cho học viên

| Tính năng | Mô tả |
|---|---|
| **Lớp của tôi** | Các lớp đang học, sắp bắt đầu, đã kết thúc; tiến độ bài tập và thứ hạng hiện tại của mình |
| **Học bài** | Học mọi Bài theo thứ tự tùy ý; hội thoại có Hán tự giản thể, pinyin đúng dấu thanh và bản dịch bật / tắt được |
| **Flashcard** | Lật thẻ, nghe phát âm, trộn thẻ, đánh dấu "Đã thuộc" |
| **Làm bài tập** | Mỗi bộ làm **một lần** khi giáo viên đã đặt hạn; nộp xong thấy ngay điểm, đáp án của mình, đáp án đúng và giải thích |
| **Làm bài thi** | Đồng hồ đếm ngược, tự lưu, tự nộp khi hết giờ; điểm 0 – 100 hiện ngay, đáp án mở sau giờ đóng |
| **Xếp hạng** | Bảng xếp hạng của từng lớp với **bục vinh danh 3D** — nhân vật chibi của chính học viên đứng trên bục |
| **Hồ sơ** | Ảnh đại diện, ảnh bìa, nhân vật chibi tùy biến, xem hồ sơ bạn cùng lớp |

<p align="center">
<img src="docs/images/readme/hv-learning.jpg" alt="Học viên: trang lớp, bài học, flashcard, kết quả bài tập" width="100%"><br>
<sub><b>Trên điện thoại</b> — trang lớp · bài hội thoại có pinyin và bản dịch · flashcard · xem lại bài làm với đáp án và giải thích.</sub>
</p>

<table>
<tr>
<td width="58%"><img src="docs/images/readme/hv-exams-ranking.jpg" alt="Học viên: lớp của tôi, kết quả bài thi, xếp hạng"><br><sub><b>Lớp của tôi · kết quả bài thi · bảng xếp hạng</b> trên điện thoại.</sub></td>
<td width="42%"><img src="docs/images/readme/leaderboard-podium.jpg" alt="Bục vinh danh 3D"><br><sub><b>Bục vinh danh 3D</b> trên desktop — top 3 của lớp bằng chính nhân vật chibi của họ.</sub></td>
</tr>
</table>

<sub>Ảnh phần Học tập lấy từ prototype giao diện (<code>specs/screen-flow-design.html</code>) với dữ liệu mẫu, riêng bục vinh danh 3D
là ảnh chụp ứng dụng đang chạy. Ảnh phần Giải trí đều chụp từ ứng dụng đang chạy.</sub>

### 🌆 Phần 2 — Giải trí: Thành phố chibi giao tiếp

> **Ý tưởng:** học ngoại ngữ hiệu quả nhất khi được *dùng* nó mỗi ngày. Thay vì thêm bài tập, SAT xây một **thành phố
> chibi** cho học viên hòa mình vào nhân vật của chính họ — đi gọi món ở nhà hàng, nhận phòng khách sạn, mua vé tàu,
> làm thủ tục ở sân bay… **tất cả bằng tiếng Trung**. Giải trí và học được lồng vào nhau, để việc tiếp xúc với tiếng
> Trung trở thành một thói quen hằng ngày.

<table>
<tr>
<td width="30%"><img src="docs/images/readme/city-mobile.jpg" alt="Thành phố chibi trên điện thoại"></td>
<td width="70%"><img src="docs/images/readme/city-topics-menu.jpg" alt="Chỉ đường đến các địa điểm giao tiếp"><br><sub><b>Chỉ đường → Giao tiếp</b> — chọn một địa điểm, nhân vật tự đi bộ tới cửa. Trên điện thoại (trái) học viên chạm vào bản đồ để đi dạo.</sub></td>
</tr>
</table>

**Một lượt giao tiếp diễn ra thế nào**

1. **Hóa thân** — học viên mở *Giải trí*, nhân vật chibi của chính họ (trang phục, kiểu tóc tự chọn) đứng giữa quảng trường.
2. **Đi tới nơi cần đến** — chạm vào một công trình, hoặc dùng *Chỉ đường → Giao tiếp*; nhân vật tự tìm đường và đi bộ tới cửa.
3. **Bước vào bên trong** — một không gian 3D riêng của địa điểm với nhân viên, khách khác và đồ vật đúng như nơi thật.
4. **Nói chuyện** — lời của nhân vật hiện thành **bong bóng thoại** bằng Hán tự, pinyin, nghĩa tiếng Việt (bật / tắt được),
   có **"Nghe"** và **"Nghe chậm"** bằng giọng đọc tiếng Trung của thiết bị.
5. **Chọn câu đáp** — đến lượt mình, học viên chọn câu đúng trong **3 lựa chọn**. Chọn sai sẽ có gợi ý riêng cho câu đó
   và được chọn lại — không bao giờ bị đánh "trượt", không có đồng hồ.
6. **Đi hết câu chuyện** — mỗi chủ đề là một câu chuyện liền mạch nhiều chặng, kết thúc bằng **Tổng kết**: câu mẫu và từ
   mới, luôn có pinyin và nghĩa.
7. **Quay lại mỗi ngày** — nhãn **"Hôm nay {k}/{n}"** trên mỗi công trình làm mới lúc 00:00, khuyến khích học viên ghé
   thành phố đều đặn.

<table>
<tr>
<td width="50%"><img src="docs/images/readme/topic-restaurant.jpg" alt="Chủ đề Nhà hàng"><br><sub><b>Nhà hàng · 餐厅</b> — phục vụ hỏi "请问几位？"; chọn sai sẽ có gợi ý: hỏi số người, không phải số món.</sub></td>
<td width="50%"><img src="docs/images/readme/topic-hotel.jpg" alt="Chủ đề Khách sạn"><br><sub><b>Khách sạn · 酒店</b> — chặng cuối "Trả phòng" tại quầy lễ tân.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/images/readme/topic-supermarket.jpg" alt="Chủ đề Siêu thị và chợ"><br><sub><b>Siêu thị & chợ · 超市和市场</b> — tìm hàng, mặc cả với người bán, thanh toán ở quầy.</sub></td>
<td width="50%"><img src="docs/images/readme/topic-train-station.jpg" alt="Chủ đề Ga tàu"><br><sub><b>Ga tàu · 火车站</b> — mua vé đi Thượng Hải; gợi ý chỉ ra lỗi 昨天 / 明天.</sub></td>
</tr>
</table>

**9 chủ đề giao tiếp hằng ngày** (HSK 1 – 3)

| Chủ đề | Các chặng của câu chuyện |
|---|---|
| 🍜 **Nhà hàng** · 餐厅 cāntīng | Vào quán và gọi món → Gọi thêm, đổi món → Trò chuyện với đầu bếp → Thanh toán ở quầy → Ra về |
| 🏨 **Khách sạn** · 酒店 jiǔdiàn | Nhận phòng → Gặp nhân viên buồng phòng → Báo phòng có vấn đề → Gọi đồ ăn lên phòng → Trả phòng |
| 🛒 **Siêu thị & chợ** · 超市和市场 | Tìm hàng trong siêu thị → Hỏi giá và mặc cả → Thanh toán ở quầy |
| 🧋 **Trà sữa & cà phê** · 奶茶店和咖啡馆 | Gọi trà sữa → Gọi cà phê → Đồ uống bị làm nhầm |
| 🚕 **Đi lại & hỏi đường** · 出行和问路 | Hỏi đường → Đi taxi → Đi tàu điện ngầm |
| 🏥 **Bệnh viện & nhà thuốc** · 医院和药店 | Đặt lịch khám → Khám bệnh → Mua thuốc |
| 🏦 **Ngân hàng & bưu điện** · 银行和邮局 | Đổi tiền → Làm thẻ ngân hàng → Gửi bưu kiện |
| 🚄 **Ga tàu** · 火车站 huǒchēzhàn | Mua vé tàu → Tàu bị trễ → Lên tàu tìm chỗ |
| ✈️ **Sân bay** · 机场 jīchǎng | Làm thủ tục bay → Đổi tiền → Mua thẻ SIM → Qua cửa xuất cảnh |

**Nguyên tắc nội dung:** kịch bản cố định, giống nhau cho mọi workspace, được giáo viên tiếng Trung rà soát; chỉ dùng từ
trong phạm vi HSK 1 – 3 (từ vượt cấp luôn được liệt kê là từ mới); tiến độ là riêng tư, không tính vào điểm lớp.

---

## 3. Technology Stack

| Lớp | Công nghệ | Ghi chú |
|---|---|---|
| **Runtime** | Node.js 24 LTS, npm 11 workspaces | Monorepo, ESM toàn bộ |
| **Ngôn ngữ** | TypeScript 6.0 | `strict` + `noUncheckedIndexedAccess` |
| **Frontend** | React 19, Vite 8, Zustand 5, React Router 8 | SPA, mỗi domain một store, CSS thuần + design tokens |
| **3D** | three.js (lazy-loaded) | Chibi, bản đồ, cảnh 3D đều procedural; không game / physics engine |
| **Backend** | NestJS 12 trên Express 5, Zod 4, nestjs-pino, helmet | Một Nest module cho mỗi domain |
| **Database** | MongoDB 8 qua Mongoose 9 | Không xóa cứng dữ liệu học tập; các cập nhật có thể tranh chấp dùng `expectedVersion` |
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
