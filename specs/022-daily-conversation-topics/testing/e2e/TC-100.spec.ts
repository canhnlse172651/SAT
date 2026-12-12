/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, followWalk, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-16.3] TC-100 floor taps while waiting: walk there; a table → nearest walkable point; a new target while walking', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await page.waitForTimeout(1500);
  const box = (await page.locator('.story-stage').boundingBox())!;
  const a0 = await anchors(page);
  const door = a0['meet:door'];
  const table = a0['meet:table'];
  // 1. an empty floor point a third of the way from the door to your table
  const p1 = { x: door.x + (table.x - door.x) * 0.35, y: door.y + (table.y - door.y) * 0.35 };
  await page.mouse.click(box.x + p1.x, box.y + p1.y);
  await page.waitForTimeout(250);
  await evidence(page, 'TC-100', 'walk');
  const w1 = await followWalk(page);
  expect(w1.startedAfter, 'walks').toBeGreaterThanOrEqual(0);
  const a1 = await anchors(page);
  expect(Math.hypot(a1.you.x - p1.x, a1.you.y - p1.y), 'arrived at the tapped point').toBeLessThan(30);
  // 2. a table: the guests sit at tables — tap the middle between a guest and the next guest at its table
  const guests = Object.keys(a1).filter((k) => /^guest/.test(k)).map((k) => a1[k]);
  const g = guests[0];
  const p2 = { x: g.x, y: g.y - 6 };
  await page.mouse.click(box.x + p2.x + 22, box.y + p2.y);
  await page.waitForTimeout(300);
  const st2 = await story(page);
  console.log('[TC-100] after table tap', st2.phase);
  await followWalk(page);
  const a2 = await anchors(page);
  console.log('[TC-100] table tap', JSON.stringify(p2), JSON.stringify(a2.you));
  expect(Math.hypot(a2.you.x - a1.you.x, a2.you.y - a1.you.y), 'walked towards the table').toBeGreaterThan(10);
  // 3. a new target while walking. Taps clear of every figure (a tap on a figure talks to it); the new target is a floor
  //    point the HV already stood on (step 1, or the start of this walk), so it is plain walkable floor.
  const clear = (a: any, p: { x: number; y: number }) =>
    Object.entries(a).every(([k, q]: [string, any]) => k.startsWith('meet:') || Math.abs(q.x - p.x) > 50 || p.y < q.head - 20 || p.y > q.y + 20);
  const cands: { x: number; y: number }[] = [];
  for (let fx = 0.1; fx <= 0.9; fx += 0.05) for (let fy = 0.3; fy <= 0.9; fy += 0.05) cands.push({ x: box.width * fx, y: box.height * fy });
  const a2b = await anchors(page);
  const start = { x: a2b.you.x, y: a2b.you.y };
  const p3 = p1;
  console.log('[TC-100] start → p3', Math.round(Math.hypot(p3.x - start.x, p3.y - start.y)), 'px');
  await page.mouse.click(box.x + p3.x, box.y + p3.y);
  await page.waitForTimeout(600);
  const now = await anchors(page);
  await evidence(page, 'TC-100', 'walking');
  expect(Math.hypot(now.you.x - start.x, now.you.y - start.y), 'walking towards the first target').toBeGreaterThan(3);
  // the new target: the first point on the way from the start to the step-1 point that no figure covers
  const p4 = [0, 0.2, 0.35, 0.5, 0.65].map((f) => ({ x: start.x + (p1.x - start.x) * f, y: start.y + (p1.y - start.y) * f })).find((p) => clear(now, p) && Math.hypot(p.x - now.you.x, p.y - now.you.y) > 60)!;
  expect(p4, 'a clear floor point for the new target').toBeTruthy();
  console.log('[TC-100] p3', JSON.stringify(p3), 'p4', JSON.stringify(p4));
  expect(p4, 'a clear floor point for the new target').toBeTruthy();
  await page.mouse.click(box.x + p4.x, box.y + p4.y);
  await followWalk(page);
  await page.waitForTimeout(1500);
  const a3 = await anchors(page);
  console.log('[TC-100] new target', JSON.stringify(p4), JSON.stringify(a3.you));
  expect(Math.hypot(a3.you.x - p4.x, a3.you.y - p4.y), 'went on to the new target').toBeLessThan(30);
  expect(Math.hypot(a3.you.x - p3.x, a3.you.y - p3.y), 'not at the first target').toBeGreaterThan(60);
  expect((await story(page)).phase, 'still waiting for the stage').toBe('await');
  await evidence(page, 'TC-100', 'end');
});
