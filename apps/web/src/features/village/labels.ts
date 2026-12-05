/**
 * Module 019 (AC-4.6, NFR-4, V26-47): the floating names of S26 never overlap. Every name sits right above its building;
 * taken in the order of the §7 table, a name that would touch an earlier one is raised just above it (and above any
 * other it then touches) — still straight above its own building, joined to it by a thin stem drawn by the map. Used
 * for every view by `VillageMap` and by the initial-view fit of `city-scene` (AC-4.3), so both agree.
 */
export interface NameBox {
  id: string;
  /** The anchor right above the building (px): the name's bottom centre before raising. */
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Room kept between two names (px): their touch boxes (village.css) may touch, never overlap. */
export const NAME_GAP = 0;
/** The size assumed for a name not measured yet (px). */
export const NAME_SIZE = { w: 130, h: 46 } as const;

/** How far (px) each name is raised; `boxes` in the order of the §7 table. */
export function raiseNames(boxes: readonly NameBox[], gap = NAME_GAP): Record<string, number> {
  const placed: { l: number; r: number; t: number; b: number }[] = [];
  const lift: Record<string, number> = {};
  for (const n of boxes) {
    const l = n.x - n.w / 2;
    const r = n.x + n.w / 2;
    let bottom = n.y;
    for (let guard = 0; guard <= placed.length; guard++) {
      const top = bottom - n.h;
      const hit = placed.filter(
        (p) => l < p.r + gap && p.l < r + gap && top < p.b + gap && p.t < bottom + gap,
      );
      if (!hit.length) break;
      bottom = Math.min(...hit.map((p) => p.t)) - gap;
    }
    // whole pixels, rounded up: a raised name never overlaps by a fraction of a pixel
    lift[n.id] = Math.max(0, Math.ceil(n.y - bottom - 1e-6));
    placed.push({ l, r, t: bottom - n.h, b: bottom });
  }
  return lift;
}
