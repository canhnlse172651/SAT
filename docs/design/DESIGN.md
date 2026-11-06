# SAT Design System — “Mực & giấy” (ink & paper)

Source of truth for the visual layer of `apps/web`. The reference implementation is section
**1. DESIGN TOKENS** and **12. MỰC & GIẤY** of `specs/screen-flow-design.html`; copy tokens from there or below.

## Direction

An editorial, academic calm — a well-made Chinese textbook, not a generic SaaS dashboard.
Warm paper backgrounds, white work surfaces, near-black ink text, hairline rules instead of card shadows,
tight radii. One accent: **son đỏ** (vermilion seal, 印章) — used sparingly for the brand seal, the active
nav/tab marker, pinyin and a few key highlights. Actions are **indigo ink**, never red. **Hanzi is the
memorable element**: set in Noto Serif SC wherever students learn.

## Colour tokens

```css
:root {
  /* paper & surfaces */
  --bg: #f6f3ec; --bg-sunk: #ece7dc; --surface: #ffffff; --surface-2: #faf8f3; --paper-card: #fcfaf4;
  --side-bg: #f0ebe1; --border: #e6e0d4; --border-strong: #d2cabb; --border-input: #958c7a; --control-off: #857f74;
  /* ink */
  --text: #1a2130; --text-2: #4c5260; --text-3: #62666f;
  --ink: #1b2333; --ink-2: #263147; --ink-3: #3b4863;
  --on-dark: #ffffff; --on-dark-2: #bcc2cd; --on-dark-line: rgba(255,255,255,.45);
  /* accent: vermilion seal */
  --brand: #c0362c; --brand-strong: #96271f; --brand-soft: #f8e6e1; --brand-wash: #fdf6f3; --brand-line: #eec4bb; --brand-on-dark: #f0806f;
  /* action: indigo ink */
  --primary: #263d7a; --primary-strong: #1a2c5c; --primary-soft: #e8ebf4; --primary-wash: #f3f5fa; --primary-line: #c3cbe2; --primary-text: #1d2f62;
  /* feedback */
  --success: #1f6b43; --success-soft: #e5f0e7; --success-line: #a9cdb4; --success-text: #154d30; --success-on-dark: #8fd9ac;
  --warn: #8a5600; --warn-soft: #fbf0d8; --warn-line: #e6c77e; --warn-text: #6b4300; --warn-strong: #74480a; --warn-on-dark: #ffd27a;
  --danger: #b42318; --danger-soft: #fbe9e6; --danger-line: #efbab2; --danger-text: #861a11; --danger-strong: #8f1d14; --danger-wash: #fdf5f3;
  /* tracking status: Chưa làm · Đã làm · Nộp muộn · Quá hạn */
  --st-todo: #575c68; --st-todo-bg: #eeebe4; --st-done: #1f6b43; --st-done-bg: #e5f0e7;
  --st-pending: #8a5600; --st-pending-bg: #fbf0d8; --st-over: #b42318; --st-over-bg: #fbe9e6;
  /* AI (010) */
  --ai: #5a3fb4; --ai-strong: #432f8a; --ai-soft: #efebfa; --ai-wash: #f6f3fd; --ai-line: #d3c8f2; --ai-text: #33236f;
  /* HSK 1–9 badges (white text ≥ 4.5:1) */
  --hsk1: #2e7d32; --hsk2: #00796b; --hsk3: #0277bd; --hsk4: #3949ab; --hsk5: #6a1b9a;
  --hsk6: #ad1457; --hsk7: #c62828; --hsk8: #bf360c; --hsk9: #6d4c41;
  /* data */
  --medal-1: #e9b949; --medal-1-ink: #4a3500; --medal-2: #d9d6cf; --medal-2-ink: #2f3440; --medal-3: #dfa577; --medal-3-ink: #4a2508;
  --file-pdf: #b42318; --file-doc: #2b579a; --file-xls: #1d6f42; --file-media: #6e4a86; --file-other: #676b75;
  --chart-bar: #aab5d4; --me-wash: #fdf4e3; --me-line: #e6c77e; --scrim: rgba(21,26,36,.5);
}
```

| Role | Token | Rule |
|------|-------|------|
| Page background | `--bg` | Warm paper. Never pure white behind content. |
| Work surface | `--surface` | Cards, tables, inputs, dialogs. |
| Quiet fill | `--surface-2` | Table header, hover row, read-only input. |
| Text | `--text` / `--text-2` / `--text-3` | 14.5 / 7.1 / 5.2 : 1 on paper. `--text-3` is the lightest allowed text. |
| Primary action | `--primary` | Filled buttons, links, selected option, checked box. White text 10.3 : 1. |
| Accent | `--brand` | Seal, active marker, pinyin, current question ring. ≤ 2 red elements per view. |
| Dark band | `--ink` | HV header, full-screen dialog head, auth panel, toast, podium. |

## Typography

| Family | Token | Use |
|--------|-------|-----|
| Be Vietnam Pro 400–800 | `--font-ui` | All UI text, buttons, chips, tables, numbers. |
| Newsreader 500/600 (has Vietnamese) | `--font-display` | Screen titles (`.page-title`), HV header `h1`, dialog/sheet titles, card heads, class/curriculum names, profile name, score hero. |
| Noto Serif SC 500–700 | `--font-han-serif` | Hanzi in learning content: vocabulary, flashcards, dialogue, passages, cloze, word tiles, answer options, HV/preview views, the seal 汉. |
| Noto Sans SC 400–700 | `--font-han` | Hanzi inside inputs and dense GV editor UI; fallback. |

Scale: `--fs-2xs 11 · --fs-xs 12 · --fs-sm 13 · --fs-base 14 · --fs-md 15 · --fs-lg 17 · --fs-xl 20 · --fs-2xl 24 · --fs-3xl 30`.
Page title 30/600 serif, dialog title 21, HV header 19, card head 18. Hanzi: `--fs-han-md 22` (cloze), `--fs-han-lg 28`
(vocabulary), `--fs-han-xl 40` (word prompt), `--fs-han-hero 76` (flashcard). Line height: `--lh-base 1.5`, reading
`--lh-read 1.75`, Hanzi passages `--lh-han 1.9`–2.

Hanzi rules: simplified Hanzi always in an element with `lang="zh-Hans"` (`.han`); pinyin (`.py`, `rt`) uses `--font-ui`
with tone marks, in `--brand` on vocabulary/flashcards/ruby, `--text-2` elsewhere. Hanzi inside a serif heading uses the
serif SC face. Numbers in scores, counts, tables, dates: `font-variant-numeric: tabular-nums`.
Pinyin font: Newsreader and Be Vietnam Pro lack third-tone vowels (ǎ ǐ ǒ ǔ ǚ). Never set pinyin in the display serif
(headings use `:is(h1,h2,h3,.page-title) .py { font-family: var(--font-ui) }`); in `apps/web` add a pinyin-capable
fallback (e.g. a Noto Sans subset with Latin Extended-B) to the `.py` stack so tone marks stay attached.

## Space, radius, elevation, motion

```css
:root {
  --sp-1: 4px; --sp-2: 8px; --sp-3: 12px; --sp-4: 16px; --sp-5: 20px; --sp-6: 24px; --sp-8: 32px; --touch: 44px;
  --r-xs: 3px; --r-sm: 4px; --r-md: 6px; --r-lg: 8px; --r-xl: 12px; --r-pill: 999px;
  --shadow-card: 0 1px 0 rgba(27,35,51,.04);
  --shadow-raise: 0 1px 2px rgba(27,35,51,.07), 0 2px 8px rgba(27,35,51,.05);
  --shadow-pop: 0 2px 6px rgba(27,35,51,.08), 0 18px 44px -12px rgba(27,35,51,.32);
  --focus: 0 0 0 3px rgba(38,61,122,.24); --focus-color: #263d7a;
  --dur-1: 120ms; --dur-2: 180ms; --dur-flip: 380ms; --ease: cubic-bezier(.2,.7,.2,1);
}
```

- Radius: controls `--r-md`, cards/panels/dialogs `--r-lg`, HV sheets and flashcards `--r-xl`, pills only for status chips, filter chips, avatars.
- Elevation: cards are hairline (`--border`) + `--shadow-card`. Only floating layers (dialog, popover, drawer, sheet, toast) use `--shadow-pop`; sticky bars use `--shadow-raise`.
- Motion: colour/border transitions `--dur-1`; dialogs fade + 8px rise, drawer slides 24px, sheet rises 24px, popover drops 4px, toast rises 8px — all `--dur-2 --ease`, opacity/transform only. Flashcard flip `--dur-flip`. `prefers-reduced-motion: reduce` collapses every animation/transition to 1 ms.

## Components

- **Buttons** (`.btn`, min-height 40, HV 44–48): `primary` = indigo fill; `outline` = white + `--border-strong`, hover `--border-input`; `ghost` = indigo text, hover `--primary-soft`; `danger` / `danger-outline`; `success` only for “Duyệt”. Hover darkens (`*-strong`), active moves 1px down, disabled = opacity .45 with no hover change. Only one primary per view region.
- **Status chips** (`.chip`, 22px pill, 12/600): **Đã làm** `.done` (green), **Chưa làm** `.todo` (neutral), **Nộp muộn** `.pending` (amber), **Quá hạn** `.danger` (red). Same palette in matrix cells (`.cell.*`). Text + colour, never colour alone.
- **HSK badge** (`.hsk`): 22px, `--r-xs`, white 11.5/700 on `--hsk{n}` via `--hc`.
- **Tabs** (`.tab`, `.utab`): ink text; selected = `--text` + 2px `--brand` underline; hover adds a `--border-strong` underline. Counts in `--text-3` (selected: `--brand`).
- **Segmented** (`.seg`): `--bg-sunk` track, pressed item white + `--shadow-raise`.
- **Table** (`.tbl`): header `--surface-2`, 12/600 `--text-2`, bottom rule `--border-strong`; rows hairline; clickable row hover `--surface-2`; numbers tabular, right-aligned.
- **Inputs**: 40px (HV 48px, 16px text), border `--border-input` (3.3 : 1), focus = indigo border + `--focus` ring, error = `--danger`.
- **Dialog / confirm**: white, `--r-lg` (phone confirm `--r-xl`), serif title, footer actions right-aligned (phone: equal-width pair). Scrim `--scrim`.
- **Toast**: `--ink` pill-ish (`--r-lg`), white 13px, success icon `--success-on-dark`, warn icon `--warn-on-dark`; bottom-centre, 2.8 s.
- **Flashcard**: 360px card, `--r-xl`, white front / `--paper-card` back, Hanzi 76px serif, pinyin 24px `--brand`, meaning 22px serif.
- **Question card** (HV): question 17/600; options are 54px rows, 1.5px `--border-strong`, selected = `--primary` border + `--primary-wash`, letter disc fills indigo; Hanzi in options 20px serif. Question navigator discs 40px; current = `--brand` ring.
- **Callout / banner**: tinted fill + matching `*-line` border + `*-text` colour (info/warn/danger/ok/neutral/AI).
- **Sidebar nav** (GV): `--side-bg`, items 42px; active = white item + 3px `--brand` bar + brand icon.

## Layout: GV desktop vs HV mobile

| | GV desktop (≥ 1280 px) | HV mobile (360–430 px) |
|---|---|---|
| Shell | Paper sidebar 236px + paper top bar 60px (crumbs, search, bell) + content padding 24/28 | Ink header 52px (serif title) + content + bottom tab bar 62px (vermilion marker) |
| Density | Dense, scannable: tables, 40px controls, 13–14px body | Roomier: 15px body, 44px min targets, 48px inputs/footer buttons |
| Surfaces | White cards on paper; editor panes 2-column | Full-width rows (`.lrow` 64px) and cards with 16px gutter |
| Hanzi | Sans in editors, serif in previews (T20/T21) | Serif everywhere content is learned |

### HV screens wear the GV look (V26-9, 2026-11-01)

HV screens use exactly the tokens and kit above — no HV colour set (the orange V26-6 theme and `styles/hv.css` were removed).
Phones keep the prototype shell (ink app bar, tab bar with the vermilion marker); from 1024 px the HV shell is the GV shell
(paper sidebar with the GV menu items and current-item marker, GV top bar, 24/28 px content padding). The HV page layouts
of V26-1 … V26-7 stay: hero and cover tiles are ink (`--hv-hero` gradient `--ink-3` → `--ink`), rows are white cards,
the exam mode has its bars / left panel. `<html data-area="hv">` (StudentShell) only scopes HV-only page rules.

### S09 3D podium (V26-12, V26-14, V26-16 … V26-22, 2026-11-02)

The top 3 of S09 "Xếp hạng" is a three.js stage (600 px high from 1024 px; under 600 px wide its height follows the
content, 380–900 px; full content width) with no border and no background. V26-23 "rộng rãi": an orthographic camera
looks down at 28°, so back rows keep their size; classmates stand loosely scattered on the floor all around the podium (beside, behind
and a little in front), like a real crowd: each floor cell offers one place at a fixed random point (same on every load
and resize), places nearest the podium go first with some random slack, each figure faces a slightly different way, and a place is skipped whenever a figure would be hidden by the podium, a top-3 figure,
a label or another figure, so every outfit shows whole; the camera zooms to fit. On a narrow stage the rank-1 label rises
above the other two. V26-24: every crowd figure carries a small surface bubble
(`--fs-2xs`, max 88 px, 84 px on a stage under 560 px; V26-26 short name "CanhLN" = given name without diacritics +
initials of the other words, `shortName` in @sat/shared; the viewer's in `--me-wash` / `--me-line`) with the name (cut with
"…", "(bạn)" always whole) and "x,x điểm"; the layout keeps each bubble's room free, so nothing overlaps. Below 900 px of
stage width the zoom fills the width (26–40 px per unit), the crowd takes turns in front of the podium and behind its
labels (podium in the middle of the stage) and the stage grows to its content; a wide stage never zooms out below 26 px per unit. "Vị trí của tôi" sits after the list in the page flow (not pinned). Loading never jumps: the placement math lives in
`podium-layout.ts` (no three.js), so the stage takes its final height before the 3D code arrives; until the figures
stand, canvas, labels and the motion button keep their room but stay invisible, then fade in together; the loading
placeholder takes the last stage height seen at this window width. The canvas is transparent over the page's paper tone. Depth comes only from ink-tinted shadows:
a wide soft shadow under the podium, a contact shadow under each block (darkest under rank 1), soft cast shadows on an
invisible floor. No words, banner, backdrop photo or confetti (V26-22 removed the V26-21 banner; a photo backdrop was tried
and dropped).
Paper podium blocks 2 – 1 – 3 carry a serif rank number and a medal-coloured top. Chibi figures (toon shading): rank 1 in
a vermilion shirt holds a gold cup up and jumps; ranks 2 (navy) and 3 (jade) wear a silver / bronze medal on a vermilion
ribbon and clap. Models: male (short spiky hair, shorts), female (long hair, side locks, vermilion bow, skirt, lashes),
neutral (bob, shorts) — chosen by gender once V26-13 is live, neutral until then.
Over each head an HTML label (white, 3 px medal-coloured top edge, `--shadow-pop`, a tip pointing at the head): avatar,
name, "<điểm> điểm", the "1 Vàng" badge; on phones the badge takes its own line and labels are shifted to stay inside.
Under the stage, right-aligned: "Dừng hoạt ảnh" / "Phát hoạt ảnh" (default from the device's reduce-motion setting, then
the viewer's choice). The canvas is `aria-hidden`; without WebGL the plain stepped cards are shown.

### S10 personal wall and "Nhân vật của tôi" (011, V26-19, 2026-11-01; V26-33, 2026-11-03)

S10 is a full-width wall: a header card (3:1 cover, max 260 px high, default cover = paper with a soft vermilion / gold
wash; round avatar on the cover's lower edge; name in `--font-display`; class line) with camera buttons on the cover and
the avatar. Below, from 1024 px two columns — "Thông tin cá nhân", "Lớp đang học" (class cards with %, "Bộ bài tập x/y",
"{n} điểm", "Hạng r/N", a progress bar, "Xem xếp hạng"), "Bảo mật" on the left, "Nhân vật của tôi" on the right (340–420
px); phones stack header, figure, blocks. The figure section (V26-25, 2026-11-02) is display-only: a 300 px animated preview
on `--surface-2` with a soft floor shadow (no drag, no rotate buttons, still under reduced motion), the line "Bạn cùng lớp
sẽ thấy nhân vật này trên bảng xếp hạng." and a primary "Nhân vật của tôi" button. The button opens the wardrobe modal
(URL `?hop=nhan-vat`): full screen below 1024 px, an `xl` centred dialog from 1024 px; on top a sticky 240 px preview
(drag or "Xoay trái" / "Xoay phải"), then "Cơ bản" — pill chips for Nhân vật gốc and Tóc (selected = `--primary-soft` /
`--primary`) and 44 px swatches for "Màu da" (tokens `--skin-rosy` … `--skin-dark`) and "Màu tóc" only — since V26-33
(2026-11-03) items have no colour choice: every garment is drawn in its fixed original colour (`ITEM_COLORS`), the same on
the figure and in `ItemArt` — then "Trang bị của tôi": the owned items that fit the figure's base (Nam / Nữ + Chung; all of
them, disabled, on the default figure) grouped Nón · Áo · Quần / Váy · Bộ trang phục · Phụ kiện · Giày dép, as small 72 px
square tiles side by side (≥ 4 per row at 360 px) holding only the item drawing; the name appears as a dark floating label
above the tile on focus / hover; a worn tile has a 3 px `--primary` border on `--primary-soft` and a round `--primary`
check bottom-right, a premium tile a gold star (`--medal-1`) top-left. A Nam ↔ Nữ switch that takes items off shows one
`--text-2` line "Đã bỏ trang bị chỉ dành cho …" under "Cơ bản". Empty: one line and an outline "Đến Cửa hàng" ("Bạn chưa
có trang bị nào cho nhân vật Nam / Nữ. …" when owned items exist but none fit). Hand-held items lean outwards from the
right hand so the head never hides them. Footer: "Có thay đổi chưa lưu" (warn text), "Lưu",
"Hủy thay đổi", "Đặt lại mặc định", "Đến Cửa hàng", "Đóng"; leaving with unsaved changes asks "Ở lại" / "Rời đi". The 8
palette colours are tokens `--chibi-black` … `--chibi-white`. Cropper: a dialog with the frame (round mask for the avatar, 3:1 for the
cover), a "Phóng to" slider and a progress bar. S12 reuses the header (no camera buttons) and the class cards.

On S09 every classmate of N stands around the podium as their own figure (baked crowd meshes, 0.78 of the podium figure
size, soft blob shadows), the viewer's crowd figure marked by a small `--primary` "Bạn" pill.

### Cart icon and S24 3D shop booth (017, V26-33, 2026-11-04)

Every HV header (phones: the dark app bar; from 1024 px: the light top bar) ends with a 44 × 44 cart icon (`Icon
name="cart"`, 24 px, `aria-label` "Cửa hàng") pushed to the right; it is absent in focus mode (S23, S08 exam, S24), on
A05 and in the GV shell. S24 is a full window (no tab bar, sidebar or HV header): its own bar — ghost "Quay lại" with the
back chevron top left, title "Cửa hàng" in `--font-display` 24 px (focused on open), balance on the right — then two
segmented controls, "Giới tính" (Nam · Nữ · Chung) and "Nhóm" (six groups, wrapping, 44 px items). The booth is one
rounded card: the wall is a `--brand-wash` → `--surface-2` gradient with a `--bg-sunk` floor band behind the figure; a
transparent three.js canvas draws, at the DOM cells' positions, a brown toon board under each shelf row, every item as a
thick white plaque framed in `--border-strong` with its `ItemArt` picture on a dark metal stand (gentle sway), and the
HV's figure on a `--brand` platform. Phones: the stage (200 px) on top, three shelf columns below; from 1024 px the stage
is the left 34 % and the shelves the rest, the detail a 320 px side card. Each shelf cell is a button: on top a fixed
48 px tag row with a `--surface` pill holding the price (14 px bold `--primary-text`, "Đã sở hữu" in `--st-done`) and
the gold "Cao cấp" chip (wraps to a second line inside the row), the spot where the 3D item stands, then the name as a
small `--surface` label on the board edge. The chosen item: `--brand` border on its pill and a `--brand` glow ring behind
its plaque (also on keyboard focus, with the `--focus` ring on the cell). The detail panel (name in `--fs-lg`, "Cao cấp",
facts Nhóm · Giới tính · Giá, the buy button) is sticky at the bottom on phones. Empty choice: one centred `--text-2`
line. Without 3D: a `--warn-soft` note and the 140 px tile grid; the detail then shows the item picture (96 px).

**Shop room (V26-42):** S24 is drawn as a chibi shop at every width — wallpaper of 28 px `--shop-wall` / `--shop-wall-2`
stripes, a red / cream (`--shop-awning` / `--shop-awning-2`) striped awning across the top with a scalloped edge, a
wooden floor (`--shop-wood-2` planks, `--shop-wood-dark` skirting) at the bottom; the booth is a wooden stall (6 px
`--shop-wood` frame, 2 px `--shop-wood-dark` inner line). From 1024 px the page fills the window edge to edge (side
margins `clamp(32px, 7vw, 140px)`, no max width): the bar is a 3-column grid — "Quay lại" left, the title on a wooden
sign (`--shop-wood-dark` board, white display text) in the middle, the balance in a white pill right; the stall fills
the remaining height down to the floor and takes the full width until an item is chosen, then a 340 px detail column
opens beside it; two pendant lamps (`--shop-lamp` glow) hang from the awning and two potted plants (`--shop-leaf`,
`--shop-pot`) stand on the floor in the side margins. The decoration is CSS only and hidden from assistive technology.

### S25 "AI là triệu phú" studio (018, V26-34 – V26-41, 2026-11-04)

Layout of the reference TV quiz studio; since V26-36 the studio and the question panel (V26-41) take its colours, as tokens `--studio-*` (no logo, show lettering
or music). Full window (focus mode), a two-row grid: **top 60 %** studio, **bottom 40 %** panel. Studio wall: a vertical
`--studio-night` → `--studio-blue` → lit `--studio-glow` → navy gradient. A transparent three.js canvas draws the set:
pale `--studio-beam` additive light beams sweeping from lamps above (behind the pair), a rectangular board above the
pair — `--studio-ring` purple panel in a `--medal-1` gold frame with the name in Chinese (`QUIZ_NAME_ZH`, gold Hanzi in
`--font-han-serif`) — and one row of `--studio-crowd` audience silhouettes on a gallery to its left and right (V26-37) —
people with a broad rounded bust, a neck and a head, varied in size, hair short / bun / long, a few with an arm up
(V26-38); they do not move (V26-39), a `--studio-blue` rail across the set with
three thin `--studio-cyan` stripes and a row of round `--studio-lamp` lamps in cyan rims (gently pulsing), a `--studio-panel` round stage with a
cyan edge and inner stripe, a navy desk with a cyan top edge, and a white key light so skin and clothes keep their colours.
The HV's own figure (left) and the fixed MC (right, Nam, vest, tie) sit turned towards each other. Reactions after
grading (V26-35): the HV laughs with arms up and bounces when right or won, drops head with worried brows and a frown when
wrong, timed out or lost; the MC claps when right and shakes his head kindly when wrong, otherwise he hosts. The MC's
speech bubble is white (`--studio-ink`) with dark text: on phones at the bottom right over the empty stage floor with
its tail pointing up, from 720 px beside the MC's head (tail down). Without 3D a
flat SVG of the pair (the HV's mouth follows the reaction) and a white note.

Panel (V26-36, again since V26-41 — V26-40 is withdrawn): a `--studio-blue` → `--studio-night` gradient under a 2 px
`--studio-cyan` line; inside it the kit tokens are remapped (surface navy, text white, borders and inputs cyan, primary
`--studio-chosen`, focus `--studio-lamp`), so buttons, fields and the result follow the set. Question panel: pill chips
with cyan outline ("Câu i/20", "Sai w/2", "Cược: b xu"), a round 36 px countdown with a 3 px gold rim (red fill in the
last 5 s); the question bar and the four answers are **hexagons** (clip-path) with a 2 px cyan edge around a
`--studio-panel` fill, text centred white, the answer letters in gold; chosen = `--studio-chosen`, right =
`--studio-right`, wrong = `--studio-wrong` (edge `--studio-lamp`), keyboard focus = lamp edge and lighter fill (clip-path
hides outlines), 50:50-removed = invisible but keeping their place. Footer: "Dừng chơi", the sound icon (cyan when on),
"Câu tiếp" / "Xem kết quả". Phones: max 880 px, centred; below 720 px the counter chips (2 × 6 px padding, 4 px gaps), the
clock and a compact "Trợ giúp" stay on one row, and on windows ≤ 700 px tall the body gaps are 4 px and the bar 42 px, so
the four answers and the footer fit 360 × 640 without scrolling. **Desktop ≥ 1024 px (V26-41):** the panel spans the
window (side padding `clamp(24px, 4vw, 80px)` — bar and answers ≈ 92 % of the width), 40 px countdown, 48 px bar with an
`--fs-xl` prompt, 46 px answers in `--fs-lg` with 24 px hexagon points and a 24 px column gap; rules / bet / result text
keeps a 960 px measure; from 820 px window height the bar is 72 px, the answers 64 px in `--fs-xl` and the question sits
in the panel's middle.

**"Trợ giúp" (V26-43):** an outline button "Trợ giúp" (44 px high) right of the clock at the top right of the question
panel, only while a question is shown. It opens a small kit `Dialog` (440 px, light kit look like the bet confirmation, no
X — one "Đóng" in the footer; Esc and the scrim close it too; focus on the title, back to the button on close). Body: when
the question has ended a `--text-2` line "Chỉ dùng được trợ giúp khi câu đang hỏi chưa được trả lời."; then one card
button per lifeline in §7 order — name bold `--fs-md`, description `--fs-sm` `--text-2` under it, and a state pill on the
right: "Còn" (`--success-soft` / `--success-text`) or "Đã dùng" (`--bg-sunk` / `--text-2`); 2 px `--border-strong` edge,
hover `--primary` / `--primary-wash`, disabled `--surface-2`. A skipped question shows "Bỏ qua" in gold before the word
line (like "Hết giờ!") with the right answer green and the HV's figure calm (neutral face); "Ôn lại từ trong lượt" marks
it with a plain "Bỏ qua" chip after the "Sai" words.
S22 entry: a full-width `--brand-wash` card button with the name, a `--warn-soft` "Đang chơi dở" chip and the
one-line description. (019 replaces S22 by S26; the entry is now the "AI là triệu phú" building on the map.)

### S26 "Giải trí" city map and S27 lobby (019, V26-44; city since V26-45; park, lot and house styles V26-47; forest edge, zoom levels, "Chỉ đường" V26-48, 2026-11-05; "Chỉ đường" menu with 3D icons, glass map buttons V26-49, 2026-11-06; five destinations, light menu edge, no scrollbar, sharper icons V26-50, 2026-11-06)

HV tab "Giải trí" (folded-map icon `map`) right after "Tự học". **S26** is full window (focus mode, no cart icon), a WebGL
canvas cleared to `--city-sky`, drawn at the device pixel ratio (≤ 2) with antialiasing and soft shadows: an orthographic
55° view turned 45° (−45° on portrait phones, so the band of buildings runs down the screen) of a cosy chibi town drawn
from primitives — Lambert materials tinted from `--city-*` over canvas-drawn grey patterns (cobbles, paving slabs, roof
tiles, grass speckles, bricks, two-tone tiles). Streets on a rectilinear grid (V26-47: the row north of the park is
12 units deep): `--city-cobble` carriageways between raised `--city-kerb` slabs paved in `--city-paving`, `--city-crossing`
zebra crossings wherever two core streets meet. **The central park** (V26-47) covers the 2 × 2 blocks at the centre, no
street crosses it: a lawn in `--city-grass` with soft `--city-leaf-2` mowing stripes, a `--city-hedge` border with lit
stone pillars at its four entrances and at the corner facing the lot, cream (`--city-wall-1` paving) promenades to the
entrances, a ring path and a path to the lot corner; the plaza in the middle is a disc of `--city-cobble-2` with a stone
rim and a three-tier stone fountain (`--city-water`, falling `--city-water-2` drops) with benches and lamps on three
diagonals; south-east a pond with stones on its rim and lily pads, crossed by the ring path on a wooden bridge with rails
(the chibi walks on its deck); north-west an octagonal gazebo with white posts, a railing and a `--city-roof-4` roof;
flower beds round the ring; round trees, `--city-pine` conifers and `--city-blossom` / `--city-blossom-2` cherry trees;
benches facing the promenades and lamps along the ring. **The Khu trò chơi lot** (V26-47) covers 2 blocks across the
street north-east of the park: `--city-court` two-tone tiles, a low picket fence in the four flower colours, an arched
gate facing the park — red and white striped pillars, a gold arch, a `--primary` signboard framed in gold with running
bulbs and the white words "Khu trò chơi" (canvas texture drawn in `--font-ui` at full resolution) —, bunting from the
gate to the runner hall, balloons, planters and a carousel (red and cream canopy, six little horses; it turns slowly,
still under reduced motion). Every other block holds two rows of houses in **nine styles** cycled so that neighbours
differ (V26-47): two-storey gable house; one-storey cottage with a hip roof and window flower boxes; narrow three-storey
town house with a steep street gable and iron balconies; flat-roof house with a balustrade, roof planters and a parasol;
house with a round corner tower and cone roof; `--city-brick` shop house with an awning and a sign; half-timbered house
(`--city-timber` posts and braces); villa with a four-column portico and pediment under a hip roof; mansard house with
dormers — walls `--city-wall-1…7`, roofs `--city-roof-1…5`, white-framed `--city-glass` windows, `--city-door` doors
with a step, chimneys; back-yard lawns and trees, some garden blocks. **Around the town** (V26-48) a `--city-grass-2`
meadow (≥ 6 map metres) with scattered round trees and conifers, then the **forest belt** (≥ 4 map metres): dense cheap
conifers (two stacked six-sided cones in `--city-pine` / `--city-hedge`) and round crowns in `--city-leaf-2` /
`--city-hedge`, thinning out over a dark `--city-pine` forest floor that reaches every window corner at the smallest
zoom. Houses, trees, beds, hedges, fences and furniture come from the shared town plan (`@sat/shared` `TOWN_DECOR`) — the
same plan the walk keeps clear of. Black lamps with a glowing `--city-lamp` lantern and tree planters line the sidewalks. The five games stand in the
lot — back row facing the courtyard: an ochre house with a purple roof and turret ("Sắp ra mắt"), the runner's white
sports hall with a blue barrel roof, a red entrance arch, flags and a red running track, a building under construction
with scaffolding and a crane ("Sắp ra mắt"); front corners facing the street: the navy AI là triệu phú studio (cyan
cornice, gold-framed board, running bulbs) and a closed shop with a rolling shutter ("Sắp ra mắt") — the coming-soon ones
each with a gold lock. Cửa hàng stands outside the lot, just west of it on the same street: a peach shop with a
red tiled roof, striped awning, a display window with outfits and a round gold cart sign.

**The HV's chibi** (011 figure at 0.72 ×) stands on the plaza (or at the door it came back to) with a `--city-ring` ring
and a soft round shadow under its feet and a small `--city-ring` arrow above its head; where a house hides it, a flat
`--city-ring` silhouette shows through. A tap shows a pulsing `--city-marker` ring at the target and the chibi trots there
(run pose, 4.6 units / s) over the ground — streets, lawns, yards, the meadow up to the forest edge (V26-48), never
through houses, trees, beds, hedges, water or furniture; a tap on a building lights its `--city-glow` ring while the
chibi walks to the door, turns to it, then the building acts. Each building's **floating name** is a DOM pill button over its top
(`--surface`, 2 px `--border-strong`, 14 px bold, ≥ 44 px, a small tail; lock icon and `--text-2` on "Sắp ra mắt"; a
`--warn-soft` "Đang chơi dở" chip) — these pills, in §7 order, are the keyboard / screen-reader list (arrows move, Enter /
Space act at once, no walk). Names never overlap (AC-4.6): taken in §7 order, a name that would touch an earlier one
is raised just above it with a 2 px `--border-strong` stem down to its building (lower z-index the higher it goes); the
names live in their own layer under the bar and the map buttons, so a name never covers them. **Zoom** (V26-48): 0 % =
the whole map with 2 m of forest on every side in the part of the window under the bar (020's chat panels float over
the map since V26-49 and never change the zoom),
100 % = 9 map metres across its shorter side, linear in px per metre; S26 opens at 50 % with the chibi in the middle and
the camera follows the walking chibi at every zoom above 0 % (a drag stops it until "Về nhân vật" or a new target); the
view centre may be dragged anywhere up to the forest edge. Bar over the map: "Quay lại" and title pill left;
balance pill "{n} xu" and "Lịch sử xu" right (stacked on phones) — with 020's "Đang online: {n}", all in the chat's dark style
(owner follow-up to V26-52): `--chat-panel` pills with the `--chat-blur`, `--chat-ink` text, a 1 px `--chat-rim` (90 % white —
the pill stands out ≥ 3:1 from any map colour by its fill or rim), a `--chat-bubble` hover, a green focus ring, solid
under the accessibility settings. The buildings' **floating names** take the same style, as compact as NFR-4 allows (owner follow-up): a ~26 px
`--chat-panel` pill with the `--chat-blur`, a 1 px `--chat-rim`, 14 px bold `--chat-ink` (`--chat-ink-2` for "Sắp ra mắt", a 12 px
lock), a 5 px `--chat-rim` pointer, a `--chat-rim` stem when raised, a `--chat-mine` "Đang chơi dở" chip; the touch area is
still 44 × 44 px through an invisible margin, and names are raised by that area so two never overlap. A floating name that slides up into the bar's band (more than its 8 px bottom padding) is hidden there
— the see-through pills would show it cut — and comes back below the bar; keyboard focus reveals its building at once. Bottom right, one column of round 48 px
**water-drop buttons** (V26-49): "Chỉ đường" (map icon, an `--ink` tooltip "Chỉ đường" to its left on hover and keyboard
focus, a 2 px `--primary` inner ring while its menu is open), "Phóng to", "Thu nhỏ", "Về nhân vật" (user icon) — each a
`--glass-float` tint with a `--glass-sheen` over the blurred map, a 1 px `--glass-edge` (dark, so it stands out on any
colour) and a `--glass-rim` inner top line; `--text` icons. **The "Chỉ đường" menu** (V26-49, V26-50, like an iPhone
menu): no title, no "Đóng", no descriptions; it grows up from the button (right edges aligned, a quick scale-in from the
bottom right) when its five rows fit there, else beside the column; 22 px corners, the same glass as the buttons with
`--shadow-pop` but a thin **light grey** 1 px `--glass-line` outer edge (V26-50: no dark border; the dark
`--glass-edge` returns under more contrast), ≤ 280 px wide, never under the bar, ≤ 70 % of the height. **No scrollbar
ever**: the five rows fit every window from 640 px high; a lower one (a phone held sideways) scrolls the list by swipe,
wheel, a drag or the keys. Five rows (52 px) — "Khu trò chơi", "Cửa hàng", "Quảng trường", "Hồ và cầu gỗ", "Chòi nghỉ
mát": a 44 px **3D icon** with 10 px corners — a picture of the place drawn from the map itself at the map's angle,
framed tightly (the place spans ≈ 90 % of the square; "Khu trò chơi" shows the whole lot with its arched gate and game
buildings) at twice the device pixels it is shown at, no chibis, marker or glow; a `--glass-sheen` square with a
`--glass-line` outline until it is ready — then the short name in bold `--text` and nothing else (no lock, no chip);
rows are separated by a 1 px `--border` line in a 4 px band; a `--glass-sheen` hover and a 3 px focus ring inset.
Choosing a row closes the menu and the chibi walks there under the target marker ("Cửa hàng"'s ring glows, nothing glows
for the other places); at the shop's door it only turns to it. Solid `--glass-solid` (same boxes) with reduced
transparency, more contrast or forced colours.
"Sắp ra mắt" line and the default-figure line: an `--ink` toast.
Loading screen: full-window `--city-sky`, a 56 px `--brand` spinner and "Đang tải {tên}…"; failure line with "Thử lại" /
"Quay lại bản đồ". 2D: the same bar, a `--warn-soft` note and a grid of white cards (small SVG of the building, name,
description) on a sky → grass gradient — no chibi, no "Về nhân vật", no "Chỉ đường".

**Online layer (020, V26-46).** Other HVs walk the same streets as their own 011 figure (run pose while walking, standing
still otherwise, a soft round shadow, no ring); over each head a small `--surface` name pill (12 px bold, cut at 24
characters with "…", a `--warn-soft` "Đang bận" chip), a `--brand` round-ended "Trò chuyện" button (≥ 44 px) for the three
nearest HVs within 3 map metres, and a white speech bubble with a tail for private messages (5 s, 60 characters). The
bar gets a `--surface` "Đang online: {n}" pill with a `--st-done` dot. **Chat behind round buttons** (V26-49): S26
opens with no panel; bottom left, 16 px from the edges, a round 48 px "Kênh chung" button (speech-bubble `chat` icon, an
`--ink` tooltip above on hover / keyboard focus) and, while a private chat is folded, a second one "Trò chuyện với {Tên}"
beside it (a `--brand-line` inner ring); the unread count is a small ring badge (2 px `--brand`, `--text` number, "99+")
inside the circle's top right; no round chat button shows while the panel is open (V26-51). **The chat panel**
(V26-51, like the owner's picture) — one panel, 24 px corners: > 430 px from 8 px under the bar to 16 px above the
bottom, ≤ 720 px high, min(400 px, 100 vw − 96 px) wide, 16 px from the left; ≤ 430 px full width, 70 dvh high at the
bottom, top corners rounded. The head: a **tab bar** pill (`--chat-bar`, 4 px inside) with "Kênh chung" (never cut) and,
while a private chat exists, "Trò chuyện với {Tên}" (cut with "…", the full name in a tooltip) — 44 px tabs in bold
`--chat-ink-2`, the selected one a darker `--chat-tab-on` pill in `--chat-ink`, an unselected tab's unread count a green
`--chat-mine` badge — then two round 44 px buttons with a `--chat-edge`: "Tùy chọn" (`more`, opens a list on the panel's
own surface under it: "Danh sách chặn" / "Chặn", "Kết thúc") and "Thu gọn" (`down`); tooltips are small
`--chat-panel-solid` pills. Under it the
tab's note line in small `--chat-ink-2`. The header (tab bar + note line) and the footer (input row) are a darker `--chat-band` (40 % over the panel) set apart from the messages by a 1 px `--chat-bubble` line; the message body keeps the lighter panel so the map shows through. Messages, 12 px apart: others on the left — a 36 px letter avatar (the given
name's first letter in `--chat-avatar-ink` on one of six pale `--chat-avatar-*` tones fixed by the user id), above the
bubble "{Họ tên} · HH:mm" in small `--chat-ink-2` (the name cut with "…"; in "Kênh chung" it is the button to block), a
22 px-round `--chat-bubble` (grey) with `--chat-ink` text; one's own on the right — the time above, a `--chat-mine`
(bright green) bubble with `--chat-mine-ink` text, "Bạn" only for screen readers. A green "Có tin nhắn mới" pill when
scrolled up; "{Tên} đã rời cuộc trò chuyện." centred in italics with an outlined "Đóng" under it. The input row: a 48 px
`--chat-bar` pill with a `--chat-edge` (it brightens to `--chat-bubble` while typing, no focus ring), a round 48 px green
"Gửi" with the paper-plane `send` icon (`--chat-bar` when off), the `{n}/200` counter under the field; refusals in bold
`--chat-ink`. Focus rings on the panel are 2 px `--chat-mine`. The invitation is an
alert dialog ("Đồng ý" focused); the inviter's "Đang chờ … đồng ý…" + "Hủy lời mời" and the "Quy tắc trò chuyện" box
(5 numbered rules, "Tôi đã hiểu", non-modal so "Quay lại" stays usable) float over the map; connection lines are an
`--ink` toast under the bar ("Thử lại", "Dùng ở đây").

**Dark chat surfaces and water drops (020, V26-48, V26-49; dark since V26-51).** The chat panel, its "Tùy chọn" menu,
"Người chơi online", the player card, the invitation box and the waiting line are a dark smoky olive surface: on the 3D
map `--chat-panel` (70 %, V26-52; 86 % in V26-51) over the map blurred lightly by `--chat-blur` (4 px) — houses, streets,
names and chibis stay recognisable behind it, the "Tùy chọn" menu takes the same surface — and the modal city
dialogs keep it in view (no veil) —, in 2D `--chat-panel-solid` (97 %, no blur); 24 px corners, a `--chat-bar` edge,
`--shadow-pop`; text `--chat-ink` / `--chat-ink-2` (near-white since V26-52, so text keeps 4.5:1 over a white map); buttons on them are `--chat-bar` pills with a `--chat-edge`, the
main action ("Trò chuyện", "Đồng ý") `--chat-mine` green with `--chat-mine-ink`; chips are `--chat-bar` outlines. Every
text ≥ 4.5:1 and every edge ≥ 3:1 over a black or white map (`tokens.test.ts`). **Straight on the 3D map**, the round
chat buttons (with their ring badges), the floating "Trò chuyện" (`--primary-text`) and the speech bubbles stay light
`--glass-float` (60 %) water drops with a `--glass-sheen`, a 1 px `--glass-edge` and a `--glass-rim` inner top line —
the style 019's map buttons and "Chỉ đường" menu share. With reduced transparency, more contrast or forced colours the
dark surfaces are `--chat-panel-solid` and the drops `--glass-solid` (97 %), same layout. The rules box, the block list,
confirmations and the connection line stay solid light. **Scrollbars** (V26-50, in 3D and 2D): the
message lists, the rules, "Người chơi online" and "Danh sách chặn" scroll with a thin, compact bar — a 6 px rounded
`--glass-thumb` (60 % `--glass-edge`) with a 1 px `--glass-thumb-ring` (white) ring, 2 px clear of the edge and 6 px of
the ends, no track, no arrows, `--glass-thumb-hover` while hovered or dragged (≥ 3:1 on any panel by its core or ring);
browsers without `::-webkit-scrollbar` use the thin standard bar in the same colour. **Far tokens** (V26-48): when a chibi is drawn under 14 px per map
metre (the smallest zooms) the other HVs are small tokens — a body in their outfit colour, a ball in their hair / hat
colour — with their name pills as before.

**S27** (full window): phones — the figure on top (40 dvh, 30 dvh when ≤ 700 px tall), the panel below with "Vào chơi"
sticky at its bottom; from 1024 px two equal columns. Figure side: the HV's chibi (017 `ChibiStage`, idle, no paper card)
standing on a `--city-grass` ground under `--city-sky`; without 3D a flat SVG of the figure. Panel: name in
`--font-display` 24 px (focused), description `--text-2`, `--brand-wash` balance pill; runner: "Hôm nay", "Kỷ lục",
ghost "Cách chơi", fieldset "Cài đặt" with "Cấp HSK", "Chế độ chơi" as two pill radios ("3D" / "Chế độ đơn giản",
`--primary-wash` when chosen, greyed when off) and the "Âm thanh" switch; AI là triệu phú: a `--warn-soft` "Bạn có một
lượt đang chơi dở." and only "Âm thanh". Large primary "Vào chơi", outline "Quay lại bản đồ"; from 1024 px the panel's
content keeps 560 px, vertically centred.

## Accessibility

- Contrast AA: body text ≥ 4.5 : 1 (lightest is `--text-3`, 4.8 on sidebar); control edges/tracks ≥ 3 : 1 against white (`--border-input`).
- Every control has visible `:focus-visible` (2px `--focus-color` outline, offset 2) plus hover, active and disabled states.
- Touch targets ≥ 44 × 44 on HV; icon buttons 44 (GV small 36).
- Status is always text + colour (chips, matrix cells), never colour only. Hanzi elements carry `lang="zh-Hans"`, pinyin `lang="zh-Latn-pinyin"`.
- Honour `prefers-reduced-motion`; no autoplay motion besides the AI-progress pulse (also reduced).
