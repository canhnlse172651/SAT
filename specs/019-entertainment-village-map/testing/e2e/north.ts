/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read untyped data-attribute JSON */
// Shared steps of the REQ-19 QA scripts (TC-126 – TC-132: north outskirts, river, bridges, village, farm lake). Not a test
// file. Ground points are found on screen like a user would aim at them: the map is drawn from above at a fixed angle, so
// three published ground points of `[data-village]` (plaza, the lane's bridge, the temple's door) give the screen point
// of any other ground point of the same view.
import { type Page, expect } from '@playwright/test';
import { RIVER, RIVER_BRIDGES, inFarmLake } from '../../../../packages/shared/src/city';
import { village } from './helpers';

export const RUN_MAP = [-96.1, 96.1, -90.6, 88.6];
/** Strip of forest between the town's meadow and the north outskirts (z), and the village lane's half width. */
export const NORTH_STRIP = { z0: -61.1, z1: -54.4, laneHalf: 1.2 };

export type Proj = (x: number, z: number) => [number, number];
/** Screen point of a ground point (x, z) in the current view. */
export function projection(v: any): Proj {
  const P: number[][] = [
    [0, 2.5, ...(v.spots.plaza as number[])],
    [0, -72.5, ...(v.spots.riverBridge as number[])],
    v.doors.temple as number[],
  ];
  const solve = (k: number) => {
    const [p1, p2, p3] = P as [number[], number[], number[]];
    const det = (p2[0]! - p1[0]!) * (p3[1]! - p1[1]!) - (p3[0]! - p1[0]!) * (p2[1]! - p1[1]!);
    const b = ((p2[k]! - p1[k]!) * (p3[1]! - p1[1]!) - (p3[k]! - p1[k]!) * (p2[1]! - p1[1]!)) / det;
    const c = ((p2[0]! - p1[0]!) * (p3[k]! - p1[k]!) - (p3[0]! - p1[0]!) * (p2[k]! - p1[k]!)) / det;
    return [p1[k]! - b * p1[0]! - c * p1[1]!, b, c] as const;
  };
  const A = solve(2);
  const B = solve(3);
  return (x, z) => [A[0] + A[1] * x + A[2] * z, B[0] + B[1] * x + B[2] * z];
}
export async function proj(page: Page): Promise<Proj> {
  return projection(await village(page));
}

export async function dragBy(page: Page, x: number, y: number, dx: number, dy: number) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let s = 1; s <= 12; s++) await page.mouse.move(x + (dx * s) / 12, y + (dy * s) / 12);
  await page.mouse.up();
  await page.waitForTimeout(400);
}
/** Drags the map (like a user) until ground point (x, z) is near the window's middle; returns its screen point. */
export async function centerOn(page: Page, x: number, z: number): Promise<[number, number]> {
  const vp = page.viewportSize()!;
  const cx = vp.width / 2;
  const cy = vp.height * 0.53;
  for (let n = 0; n < 10; n++) {
    const p = (await proj(page))(x, z);
    const dx = cx - p[0];
    const dy = cy - p[1];
    if (Math.abs(dx) < 30 && Math.abs(dy) < 30) return p;
    await dragBy(page, cx, cy, Math.max(-vp.width * 0.42, Math.min(vp.width * 0.42, dx)), Math.max(-vp.height * 0.42, Math.min(vp.height * 0.42, dy)));
  }
  return (await proj(page))(x, z);
}
export async function zoomMin(page: Page) {
  const out = page.getByRole('button', { name: 'Thu nhỏ' });
  for (let k = 0; k < 20 && (await out.isEnabled()); k++) {
    await out.click();
    await page.waitForTimeout(450);
  }
  await expect(out).toBeDisabled();
}
export async function zoomIn(page: Page, n: number) {
  const inn = page.getByRole('button', { name: 'Phóng to' });
  for (let k = 0; k < n; k++) {
    await inn.click();
    await page.waitForTimeout(450);
  }
  await page.waitForTimeout(300);
}
/** Whether the screen point shows the 3D map (no floating name, chibi or button over it). */
export async function onCanvas(page: Page, p: [number, number]) {
  return (await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.tagName, p)) === 'CANVAS';
}
/** Clicks ground point (x, z) with the mouse once it is in the middle of the window. */
export async function clickGround(page: Page, x: number, z: number): Promise<[number, number]> {
  const p = await centerOn(page, x, z);
  expect(await onCanvas(page, p), `the map is on top at (${x}; ${z}) → ${p.map(Math.round)}`).toBe(true);
  await page.mouse.click(p[0], p[1]);
  return p;
}

export interface Sample {
  t: number;
  x: number;
  z: number;
  sx: number;
  sy: number;
  walking: boolean;
  onWalk: boolean;
  goal: { x: number; z: number } | null;
  pending: unknown;
  path: any;
}
/** Reads `[data-village]` every `ms` from now until the chibi has walked and stopped (or `max` ms). */
export async function walkSamples(page: Page, ms = 300, max = 90_000): Promise<Sample[]> {
  const out: Sample[] = [];
  const t0 = Date.now();
  let started = false;
  while (Date.now() - t0 < max) {
    const v = await village(page);
    const p = v.player;
    out.push({ t: Date.now() - t0, x: p.x, z: p.z, sx: p.sx, sy: p.sy, walking: p.walking, onWalk: p.onWalk, goal: v.goal ?? null, pending: v.pending ?? null, path: v.path ?? null });
    if (p.walking) started = true;
    if (started && !p.walking) break;
    if (!started && Date.now() - t0 > 4000) break;
    await page.waitForTimeout(ms);
  }
  return out;
}
export const firstGoal = (s: Sample[]) => s.find((q) => q.goal)?.goal ?? null;

/** Distance from (x, z) to the river's centre line and the half width there. */
export function riverAt(x: number, z: number): { d: number; h: number } {
  let best = { d: Infinity, h: 0 };
  for (let i = 1; i < RIVER.length; i++) {
    const a = RIVER[i - 1]!;
    const b = RIVER[i]!;
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const l2 = dx * dx + dz * dz;
    const t = l2 ? Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2)) : 0;
    const d = Math.hypot(x - (a.x + dx * t), z - (a.z + dz * t));
    if (d < best.d) best = { d, h: a.h + (b.h - a.h) * t };
  }
  return best;
}
/** The bridge whose deck holds (x, z), if any. */
export function bridgeAt(x: number, z: number): number {
  return RIVER_BRIDGES.findIndex((b) => Math.abs(x - b.x) <= b.half + 0.05 && Math.abs(z - b.z) <= b.len + 0.05);
}
/** On the river's or the farm lake's water and not on a bridge. */
export function onWater(x: number, z: number): boolean {
  if (bridgeAt(x, z) >= 0) return false;
  const r = riverAt(x, z);
  return r.d < r.h - 0.05 || inFarmLake(x, z);
}
/** A turned box (house, pad, plot) contains (x, z). */
export function inTurned(b: { x: number; z: number; w: number; d: number; ry: number }, x: number, z: number, grow = 0) {
  const dx = x - b.x;
  const dz = z - b.z;
  const lx = dx * Math.cos(b.ry) - dz * Math.sin(b.ry);
  const lz = dx * Math.sin(b.ry) + dz * Math.cos(b.ry);
  return Math.abs(lx) <= b.w / 2 + grow && Math.abs(lz) <= b.d / 2 + grow;
}
