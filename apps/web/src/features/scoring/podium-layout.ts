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
/** Below this stage width (px) the stage height follows its content. */
export const NARROW_PX = 600;
/** Half the width a podium figure needs (the champion's cup sticks out). */
const POD_FIG_HALF = 1.05;
/** The free box each crowd figure keeps around itself (figure units). */
const CROWD_BOX_W = 1.5;
const CROWD_BOX_H = 2.6;
/** Clear space between neighbouring crowd boxes (world units, across / up the screen). */
const CROWD_GAP_U = 0.08;
const CROWD_GAP_V = 0.12;
/** Labels over the podium heads (height incl. tip, widest) and the "Bạn" tag, in px. */
const LABEL_PX = 92;
const LABEL_W_PX = 220;
const ME_TAG_PX = 30;
/** Frame margin (px); a small class is not zoomed in beyond a frame this tall (world units). */
const EDGE_PX = 12;
const MIN_FRAME_H = 7.2;
/** A narrow stage stays within these heights (px). */
const NARROW_MIN_PX = 380;
const NARROW_MAX_PX = 900;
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
/** Candidate places by band (key: reach | depth); they do not depend on the zoom, so the fit search reuses them. */
const placeCache = new Map<string, Place[]>();

/**
 * Where the crowd stands (AC-7.10, V26-23): loosely scattered on the floor all around the podium — beside it, behind it and a
 * little in front of it — like a real crowd, within a band of half-width `half`. Each small cell of the floor offers one
 * place at a fixed random point; places are taken nearest the podium (`core`) first, with a little random slack so the
 * ring is uneven, in class-join order. A place is skipped when its figure (plus a small gap) would hide behind, or hide,
 * the podium, a podium figure, a label or another figure (`blocked`), so every outfit shows whole. `meTag` is the extra
 * height the viewer's "Bạn" tag needs. Returns the feet points on the screen plane and the boxes taken.
 */
function arrangeCrowd(
  count: number,
  meIndex: number,
  half: number,
  core: Box,
  blocked: readonly Box[],
  meTag: number,
): { spots: { u: number; v: number }[]; boxes: Box[] } {
  const w = CROWD_BOX_W * CROWD_SCALE;
  const hgt = CROWD_BOX_H * CROWD_SCALE * COS;
  const cu = w * 0.4;
  const cv = hgt * 0.22;
  const reach = half - w / 2;
  const front = -FRONT_ROWS * ((hgt + CROWD_GAP_V) / 2);
  const pu = CROWD_GAP_U / 2;
  const pv = CROWD_GAP_V / 2;
  /** How far a place is from the podium. */
  const away = (u: number, v: number) => {
    const mid = v + hgt / 2;
    const dx = Math.max(0, Math.abs(u) - core.u1);
    const dy = Math.max(0, core.v0 - mid, mid - core.v1);
    return Math.hypot(dx, dy);
  };
  for (let depth = 8 * hgt; ; depth += 6 * hgt) {
    const key = `${reach.toFixed(3)}|${depth.toFixed(3)}|${core.v1.toFixed(3)}`;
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
    const spots: { u: number; v: number }[] = [];
    const boxes: Box[] = [];
    const taken: Box[] = [...blocked];
    for (const { u, v } of places) {
      if (spots.length >= count) break;
      const tag = spots.length === meIndex ? meTag : 0;
      const box = { u0: u - w / 2, u1: u + w / 2, v0: v, v1: v + hgt + tag };
      const room = { u0: box.u0 - pu, u1: box.u1 + pu, v0: box.v0 - pv, v1: box.v1 + pv };
      if (taken.some((t) => overlaps(t, room))) continue;
      spots.push({ u, v });
      boxes.push(box);
      taken.push(room);
    }
    if (spots.length >= count || depth > 400) return { spots, boxes };
  }
}

/** Who is on the stage: which podium columns (2nd, 1st, 3rd) have a figure and its rank, the crowd size, the viewer in it. */
export interface StageCast {
  columns: readonly ({ rank: number } | null)[];
  crowd: number;
  /** The viewer's index in the crowd, or -1. */
  meIndex: number;
}
export interface StagePlan {
  /** Zoom: CSS px per world unit. */
  scale: number;
  /** Feet of each crowd figure on the screen plane, in crowd order. */
  spots: { u: number; v: number }[];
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
  const crowd = arrangeCrowd(cast.crowd, cast.meIndex, half, core, blocked, ME_TAG_PX / scale);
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

/** The plan of a narrow stage `w` px wide at its full width, and the height (px) it needs for that. */
function narrowPlan(cast: StageCast, w: number) {
  let scale = (w - 2 * EDGE_PX) / (2 * (SPACING + BLOCK_W / 2));
  let plan = arrange(cast, MIN_HALF, scale, w);
  for (let pass = 0; pass < 3; pass += 1) {
    scale = (w - 2 * EDGE_PX) / (2 * plan.side);
    plan = arrange(cast, MIN_HALF, scale, w);
  }
  const height = Math.round(
    Math.min(
      Math.max(scale * (plan.top - plan.bottom) + 2 * EDGE_PX, NARROW_MIN_PX),
      NARROW_MAX_PX,
    ),
  );
  return height;
}

/**
 * The height (px) a stage `w` px wide must have: on a narrow stage (phones) it follows the content so the figures keep the
 * full width rather than shrinking; null on a wide stage, whose height is fixed by CSS.
 */
export function stageHeight(cast: StageCast, w: number): number | null {
  return w > 0 && w < NARROW_PX ? narrowPlan(cast, w) : null;
}

/** The arrangement that shows everything largest in a `w` × `h` px stage: the crowd band is widened step by step. */
export function planStage(cast: StageCast, w: number, h: number): StagePlan {
  const step = CROWD_BOX_W * CROWD_SCALE + CROWD_GAP_U;
  let best: { plan: ReturnType<typeof arrange>; scale: number } | null = null;
  let worse = 0;
  for (let half = MIN_HALF, i = 0; i < 80 && worse < 6; half += step, i += 1) {
    let scale = h / MIN_FRAME_H;
    let plan = arrange(cast, half, scale, w);
    for (let pass = 0; pass < 3; pass += 1) {
      const next = Math.min(
        (w - 2 * EDGE_PX) / (2 * plan.side),
        (h - 2 * EDGE_PX) / (plan.top - plan.bottom),
        h / MIN_FRAME_H,
      );
      if (Math.abs(next - scale) < 0.25) break;
      scale = next;
      plan = arrange(cast, half, scale, w);
    }
    if (!best || scale > best.scale + 0.01) {
      best = { plan, scale };
      worse = 0;
    } else worse += 1;
  }
  const { plan, scale } = best ?? {
    plan: arrange(cast, MIN_HALF, h / MIN_FRAME_H, w),
    scale: h / MIN_FRAME_H,
  };
  return { scale, spots: plan.spots, lifts: plan.lifts, mid: (plan.top + plan.bottom) / 2 };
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
