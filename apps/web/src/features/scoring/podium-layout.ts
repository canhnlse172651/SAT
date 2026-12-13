/**
 * Where everything stands on the S09 stage (V26-23), as plain numbers — no three.js, so `Podium` can size the stage before
 * the 3D code has loaded (nothing jumps on load) and the scene draws exactly this plan. Screen-plane coordinates of an
 * orthographic camera looking down at PITCH: u = x (across), v = y·cos − z·sin (up the screen).
 */

/** Podium columns left → right: 2nd, 1st, 3rd. */
export const BLOCK_H = [0.8, 1.15, 0.55] as const;
/** V26-23 "rộng rãi": the camera looks down at this angle, so far figures keep their size, and zooms to fit. */
export const PITCH = 0.49;
export const COS = Math.cos(PITCH);
export const SIN = Math.sin(PITCH);
/** Podium column spacing, block width and depth (world units). */
export const SPACING = 3.1;
export const BLOCK_W = 2.6;
export const BLOCK_D = 1.5;
/** Crowd figures against the podium figures. */
export const CROWD_SCALE = 0.8;
export const JUMP = 0.55;
export const FIGURE_TOP = 2.3;
/** Below this stage width (px) the stage height follows its content: a fixed height would leave figures and bubbles tiny. */
export const NARROW_PX = 900;
/** Half the width a podium figure needs (the champion's cup sticks out). */
const POD_FIG_HALF = 1.05;
/** The free box each crowd figure keeps around itself (figure units). */
const CROWD_BOX_W = 1.5;
const CROWD_BOX_H = 2.6;
/** World height of a crowd figure's box: its bubble stands on top of it. */
export const CROWD_BOX_TOP = CROWD_BOX_H * CROWD_SCALE;
/** Clear space between neighbouring crowd boxes (world units, across / up the screen). */
const CROWD_GAP_U = 0.08;
const CROWD_GAP_V = 0.12;
/** Labels over the podium heads (height incl. tip, widest), in px. */
const LABEL_PX = 92;
const LABEL_W_PX = 220;
/** The name-and-score bubble over each crowd figure (V26-24, AC-7.12): height incl. its tip, in px. */
export const BUBBLE_H_PX = 44;
/** Its widest (px): a bit narrower on a phone-wide stage so more fit side by side (the name is cut with "…", AC-7.25). */
export const bubbleWidth = (stageW: number) => (stageW < 560 ? 84 : 88);
/** Frame margin (px); a small class is not zoomed in beyond a frame this tall (world units). */
const EDGE_PX = 12;
/** A narrow stage lets the crowd stand almost at the screen edges (V26-26 follow-up: "đứng sát 2 cạnh màn hình"). */
const NARROW_EDGE_PX = 4;
const MIN_FRAME_H = 7.2;
/** A narrow stage stays within these heights (px). */
const NARROW_MIN_PX = 380;
const NARROW_MAX_PX = 4000;
/** Never zoom out further than this (px per world unit): a big class makes the stage taller instead of tiny. */
const MIN_SCALE = 26;
/** A narrow stage never zooms in further than this, so a tablet-wide stage does not blow the figures up. */
const MAX_NARROW_SCALE = 40;
/** At most this many crowd rows stand in front of the podium. */
const FRONT_ROWS = 3;

/** A rectangle on the screen plane (u across, v up). */
export interface Box {
  u0: number;
  u1: number;
  v0: number;
  v1: number;
}
const overlaps = (a: Box, b: Box) => a.u0 < b.u1 && b.u0 < a.u1 && a.v0 < b.v1 && b.v0 < a.v1;

/** A stable pseudo-random number in [0, 1) for two integers: the same place jitters the same on every load and resize. */
export function hash(i: number, j: number): number {
  const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

interface Place {
  u: number;
  v: number;
  d: number;
}
/** A crowd figure's feet on the screen plane and the middle of its bubble (`bu`, slid in near an edge). */
export interface Spot {
  u: number;
  v: number;
  bu: number;
}
/** Candidate places by band (key: reach | depth); they do not depend on the zoom, so the fit search reuses them. */
const placeCache = new Map<string, Place[]>();

/**
 * Where the crowd stands (AC-7.10, V26-23): loosely scattered on the floor all around the podium — beside it, behind it and a
 * little in front of it — like a real crowd, within a band of half-width `half`. Each small cell of the floor offers one
 * place at a fixed random point; places are taken nearest the podium (`core`) first, with a little random slack so the
 * ring is uneven, in class-join order. A place is skipped when its figure (plus a small gap) would hide behind, or hide,
 * the podium, a podium figure, a label, another figure or a bubble (`blocked`), so every outfit shows whole; each figure
 * also keeps room for its name-and-score bubble over the head (`bubble`, world units — V26-24, AC-7.26). With `split`
 * (a narrow stage, no room beside the podium) the crowd takes turns in front of the podium and behind its labels, so the
 * podium stands in the middle of the stage. Returns the feet points on the screen plane and the boxes taken.
 */
function arrangeCrowd(
  count: number,
  half: number,
  core: Box,
  blocked: readonly Box[],
  bubble: { w: number; h: number },
  split = false,
): { spots: Spot[]; boxes: Box[] } {
  const w = CROWD_BOX_W * CROWD_SCALE;
  const hgt = CROWD_BOX_H * CROWD_SCALE * COS;
  const cu = w * 0.4;
  const cv = hgt * 0.22;
  // figures may stand right at the band's edges; a bubble that would stick out slides back in over its figure
  const reach = Math.max(0, half - w / 2);
  const bubbleAt = (u: number) =>
    bubble.w >= 2 * half ? 0 : Math.max(-half + bubble.w / 2, Math.min(half - bubble.w / 2, u));
  const row = hgt + bubble.h + CROWD_GAP_V;
  const front = split
    ? -(Math.ceil(count / 2) + FRONT_ROWS) * row
    : -FRONT_ROWS * ((hgt + CROWD_GAP_V) / 2);
  // behind the podium the crowd starts above the highest label
  const labelsTop = Math.max(core.v1, ...blocked.map((x) => x.v1));
  const pu = CROWD_GAP_U / 2;
  const pv = CROWD_GAP_V / 2;
  const inFront = (v: number) => v + hgt / 2 < core.v0;
  /** How far a place is from the podium (split: from the podium's front, or from the top of the labels behind it). */
  const away = (u: number, v: number) => {
    const mid = v + hgt / 2;
    const dx = Math.max(0, Math.abs(u) - core.u1);
    if (split) return Math.hypot(dx, inFront(v) ? core.v0 - mid : Math.max(0, v - labelsTop));
    const dy = Math.max(0, core.v0 - mid, mid - core.v1);
    return Math.hypot(dx, dy);
  };
  // split: as deep behind the labels as the crowd reaches in front
  const firstDepth = split ? labelsTop - front : 8 * hgt;
  for (let depth = firstDepth; ; depth += 6 * hgt) {
    const key = `${reach.toFixed(3)}|${depth.toFixed(3)}|${core.v1.toFixed(3)}|${front.toFixed(3)}|${labelsTop.toFixed(3)}|${split}`;
    let places = placeCache.get(key);
    if (!places) {
      places = [];
      const nu = Math.floor(reach / cu);
      for (let iv = Math.ceil(front / cv); iv * cv <= depth; iv += 1) {
        for (let iu = -nu; iu <= nu; iu += 1) {
          const u = Math.max(-reach, Math.min(reach, (iu + hash(iu, iv) - 0.5) * cu));
          const v = (iv + hash(iv + 17, iu - 3) - 0.5) * cv;
          places.push({ u, v, d: away(u, v) + hash(iu * 3 + 1, iv * 7 + 2) * w * 0.15 });
        }
      }
      places.sort((p, q) => p.d - q.d || p.v - q.v || p.u - q.u);
      if (placeCache.size > 64) placeCache.clear();
      placeCache.set(key, places);
    }
    const spots: Spot[] = [];
    const boxes: Box[] = [];
    const taken: Box[] = [...blocked];
    /** Takes the place if its figure and bubble are free. */
    const tryPlace = ({ u, v }: Place) => {
      const body = { u0: u - w / 2, u1: u + w / 2, v0: v, v1: v + hgt };
      const bu = bubbleAt(u);
      const tip = {
        u0: bu - bubble.w / 2,
        u1: bu + bubble.w / 2,
        v0: v + hgt,
        v1: v + hgt + bubble.h,
      };
      const rooms = [body, tip].map((x) => ({
        u0: x.u0 - pu,
        u1: x.u1 + pu,
        v0: x.v0 - pv,
        v1: x.v1 + pv,
      }));
      if (rooms.some((r) => taken.some((t) => overlaps(t, r)))) return false;
      spots.push({ u, v, bu });
      boxes.push(body, tip);
      taken.push(...rooms);
      return true;
    };
    if (split) {
      // in front, behind, in front, … — each side nearest first; a side that is full lets the other take the turn
      const sides = [places.filter((p) => inFront(p.v)), places.filter((p) => !inFront(p.v))];
      const next = [0, 0];
      const take = (k: number) => {
        const list = sides[k] ?? [];
        while ((next[k] ?? 0) < list.length) {
          const p = list[next[k] ?? 0];
          next[k] = (next[k] ?? 0) + 1;
          if (p && tryPlace(p)) return true;
        }
        return false;
      };
      while (spots.length < count) {
        const k = spots.length % 2;
        if (!take(k) && !take(1 - k)) break;
      }
    } else {
      for (const p of places) {
        if (spots.length >= count) break;
        tryPlace(p);
      }
    }
    // enough floor for everyone even one per row (fixed-px bubbles take more world room as the zoom drops)
    if (spots.length >= count || depth > (count + 8) * row) return { spots, boxes };
  }
}

/** Who is on the stage: which podium columns (2nd, 1st, 3rd) have a figure and its rank and the crowd size. */
export interface StageCast {
  columns: readonly ({ rank: number } | null)[];
  crowd: number;
}
export interface StagePlan {
  /** Zoom: CSS px per world unit. */
  scale: number;
  /** Feet of each crowd figure on the screen plane, in crowd order. */
  spots: Spot[];
  /** How far each podium label is raised above its head (screen-plane units). */
  lifts: number[];
  /** Middle of everything on the screen plane (the camera looks at it). */
  mid: number;
}

/** World y of the top of a podium figure's head in column `i` (at the top of the jump for rank 1). */
export const headY = (i: number, rank: number | null) =>
  (BLOCK_H[i] ?? 0) + FIGURE_TOP + (rank === 1 ? JUMP : 0.05);

/** Everything at one zoom (`scale` px per world unit) with the crowd in a band of half-width `half`, in a `w` px stage. */
function arrange(cast: StageCast, half: number, scale: number, w: number) {
  const cols = BLOCK_H.map((h, i) => ({
    h,
    x: (i - 1) * SPACING,
    rank: cast.columns[i]?.rank ?? null,
    figure: Boolean(cast.columns[i]),
  }));
  const labelW = Math.min(LABEL_W_PX, w * 0.33) / scale;
  const blocked: Box[] = [];
  let top = 0;
  // On a narrow stage the three labels would overlap: the middle one goes up above the other two.
  const sideTop = Math.max(
    0,
    ...[0, 2].map((i) => {
      const c = cols[i];
      return c?.figure ? headY(i, c.rank) * COS + LABEL_PX / scale : 0;
    }),
  );
  const lifts = cols.map((c, i) =>
    i === 1 && c.figure && labelW > SPACING - 0.1
      ? Math.max(0, sideTop + 4 / scale - headY(i, c.rank) * COS)
      : 0,
  );
  for (const [i, c] of cols.entries()) {
    blocked.push({
      u0: c.x - BLOCK_W / 2,
      u1: c.x + BLOCK_W / 2,
      v0: (-BLOCK_D / 2) * SIN,
      v1: c.h * COS + (BLOCK_D / 2) * SIN,
    });
    top = Math.max(top, c.h * COS + (BLOCK_D / 2) * SIN);
    if (!c.figure) continue;
    const head = headY(i, c.rank) * COS;
    const lift = lifts[i] ?? 0;
    blocked.push({
      u0: c.x - POD_FIG_HALF,
      u1: c.x + POD_FIG_HALF,
      v0: c.h * COS,
      v1: head + lift,
    });
    blocked.push({
      u0: c.x - labelW / 2,
      u1: c.x + labelW / 2,
      v0: head + lift,
      v1: head + lift + LABEL_PX / scale,
    });
    top = Math.max(top, head + lift + LABEL_PX / scale);
  }
  const core: Box = {
    u0: -(SPACING + BLOCK_W / 2),
    u1: SPACING + BLOCK_W / 2,
    v0: (-BLOCK_D / 2) * SIN,
    v1: Math.max(...cols.map((c, i) => (c.figure ? headY(i, c.rank) : c.h) * COS)),
  };
  const crowd = arrangeCrowd(
    cast.crowd,
    half,
    core,
    blocked,
    { w: bubbleWidth(w) / scale, h: BUBBLE_H_PX / scale },
    w < NARROW_PX,
  );
  let bottom = (-BLOCK_D / 2) * SIN - 0.25;
  let side = SPACING + BLOCK_W / 2;
  for (const b of crowd.boxes) {
    side = Math.max(side, Math.abs(b.u0), Math.abs(b.u1));
    top = Math.max(top, b.v1);
    bottom = Math.min(bottom, b.v0 - 0.25);
  }
  return { spots: crowd.spots, side, top, bottom, lifts };
}

const MIN_HALF = SPACING + BLOCK_W / 2 + 0.6;

/**
 * A narrow stage (phones) uses its full width: the zoom makes the podium fill it (never below MIN_SCALE), the crowd band is
 * the whole width, and the height follows. One pass, so it always ends quickly.
 */
function narrowPlan(cast: StageCast, w: number) {
  const scale = Math.min(
    MAX_NARROW_SCALE,
    Math.max(MIN_SCALE, (w - 2 * EDGE_PX) / (2 * (SPACING + BLOCK_W / 2))),
  );
  const half = (w - 2 * NARROW_EDGE_PX) / (2 * scale); // the whole width, bubbles included
  const plan = arrange(cast, half, scale, w);
  const height = Math.round(
    Math.min(
      Math.max(scale * (plan.top - plan.bottom) + 2 * EDGE_PX, NARROW_MIN_PX),
      NARROW_MAX_PX,
    ),
  );
  return { plan, scale, height };
}

type Arranged = ReturnType<typeof arrange>;

/**
 * Wide stage, `h` px tall: the crowd band is widened step by step (a bounded number of tries), zooming out to fit but never
 * below MIN_SCALE. Bands are compared by the zoom at which they really fit (`size`, which may fall below MIN_SCALE): when
 * every band is held at MIN_SCALE they would tie, and the first, narrowest band — a tall column of figures behind the
 * podium that overflows the stage — must not win (fix 2026-12-13).
 */
function wideSearch(cast: StageCast, w: number, h: number) {
  const step = CROWD_BOX_W * CROWD_SCALE + CROWD_GAP_U;
  let best: { plan: Arranged; scale: number; size: number } | null = null;
  let worse = 0;
  for (let half = MIN_HALF, i = 0; i < 24 && worse < 4; half += step, i += 1) {
    let scale = Math.max(MIN_SCALE, h / MIN_FRAME_H);
    let plan = arrange(cast, half, scale, w);
    // Labels and bubbles keep their px size, so their room in the world grows as the zoom drops: zoom out until the plan
    // made at this zoom fits at this zoom (or MIN_SCALE is reached).
    for (let pass = 0; pass < 5; pass += 1) {
      const next = Math.min(
        (w - 2 * EDGE_PX) / (2 * plan.side),
        (h - 2 * EDGE_PX) / (plan.top - plan.bottom),
        h / MIN_FRAME_H,
      );
      if (next >= scale - 1e-3 || scale <= MIN_SCALE) break;
      scale = Math.max(MIN_SCALE, next * 0.97);
      plan = arrange(cast, half, scale, w);
    }
    const fit = Math.min(
      (w - 2 * EDGE_PX) / (2 * plan.side),
      (h - 2 * EDGE_PX) / (plan.top - plan.bottom),
    );
    const size = Math.min(scale, fit);
    if (!best || size > best.size + 0.01) {
      best = { plan, scale, size };
      worse = 0;
    } else worse += 1;
  }
  return best ?? { plan: arrange(cast, MIN_HALF, MIN_SCALE, w), scale: MIN_SCALE, size: 0 };
}

/**
 * A class too big for the wide stage's CSS height even at MIN_SCALE: the crowd takes the whole width at MIN_SCALE and the
 * stage grows to its content, like a phone stage (MIN_SCALE: "a big class makes the stage taller instead of tiny").
 */
function tallWidePlan(cast: StageCast, w: number) {
  const plan = arrange(cast, (w - 2 * EDGE_PX) / (2 * MIN_SCALE), MIN_SCALE, w);
  const height = Math.round(
    Math.min(MIN_SCALE * (plan.top - plan.bottom) + 2 * EDGE_PX, NARROW_MAX_PX),
  );
  return { plan, height };
}

/**
 * The height (px) a stage `w` px wide must have: on a narrow stage it follows the content so the figures keep the full
 * width rather than shrinking; on a wide stage null (its CSS height `cssH`) unless the class does not fit in `cssH` even
 * at MIN_SCALE — then the stage grows to its content.
 */
export function stageHeight(cast: StageCast, w: number, cssH = 0): number | null {
  if (w <= 0) return null;
  if (w < NARROW_PX) return narrowPlan(cast, w).height;
  if (cssH <= 0 || wideSearch(cast, w, cssH).size >= MIN_SCALE - 0.01) return null;
  return Math.max(cssH, tallWidePlan(cast, w).height);
}

/**
 * The arrangement that shows everything largest in a `w` × `h` px stage. Narrow: the full-width plan of `stageHeight`.
 * Wide: the band that fits largest (`wideSearch`) in the CSS height `cssH`, or — when none fits there at MIN_SCALE — the
 * whole width at MIN_SCALE in the grown stage of `stageHeight`.
 */
export function planStage(cast: StageCast, w: number, h: number, cssH = h): StagePlan {
  const pack = (plan: ReturnType<typeof arrange>, scale: number): StagePlan => ({
    scale,
    spots: plan.spots,
    lifts: plan.lifts,
    mid: (plan.top + plan.bottom) / 2,
  });
  if (w < NARROW_PX) {
    const { plan, scale } = narrowPlan(cast, w);
    return pack(plan, scale);
  }
  // the CSS height `cssH` is too small for this class even at MIN_SCALE (so the stage grows): the whole width at MIN_SCALE
  const atCss = wideSearch(cast, w, cssH);
  if (atCss.size < MIN_SCALE - 0.01) return pack(tallWidePlan(cast, w).plan, MIN_SCALE);
  const best = h === cssH ? atCss : wideSearch(cast, w, h);
  return pack(best.plan, best.scale);
}

/** The wide stage's CSS height (`--rk-stage-h`, px) as seen from the stage element; 0 when unknown. */
export function cssStageHeight(el: Element): number {
  const px = parseFloat(getComputedStyle(el).getPropertyValue('--rk-stage-h'));
  return Number.isFinite(px) && px > 0 ? px : 0;
}

const HEIGHT_KEY = 'sat.podium.height';
/**
 * The last stage height at this window width, so the loading placeholder takes the same room (a convenience; the stage
 * height depends on the width on phones).
 */
export function readStageHeight(): number | null {
  try {
    const [w, h] = (sessionStorage.getItem(HEIGHT_KEY) ?? '').split(':').map(Number);
    return w === window.innerWidth && h && h > 0 ? h : null;
  } catch {
    return null;
  }
}
export function writeStageHeight(px: number) {
  try {
    sessionStorage.setItem(HEIGHT_KEY, String(window.innerWidth) + ':' + String(px));
  } catch {
    // private mode: the placeholder keeps its default height
  }
}
