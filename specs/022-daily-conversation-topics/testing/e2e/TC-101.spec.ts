/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, followWalk, newHv, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-16.4] TC-101 door → kitchen counter: animated walk around the furniture in 2 – 5 s', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await page.waitForTimeout(1500);
  const box = (await page.locator('.story-stage').boundingBox())!;
  const a0 = await anchors(page);
  const k = a0['meet:kitchen'];
  await page.mouse.click(box.x + k.x, box.y + k.y + 4);
  const w = await followWalk(page, 15_000);
  const ms = w.ms;
  const path = w.path;
  await evidence(page, 'TC-101', 'end');
  const a1 = await anchors(page);
  console.log('[TC-101]', ms, 'ms', path.map((p) => `${Math.round(p.x)},${Math.round(p.y)}`).join(' '));
  expect(Math.hypot(a1.you.x - k.x, a1.you.y - k.y), 'at the kitchen counter').toBeLessThan(40);
  expect(ms).toBeGreaterThanOrEqual(2000);
  expect(ms).toBeLessThanOrEqual(5000 + 300);
  // not a straight jump: many intermediate positions
  expect(new Set(path.map((p) => `${Math.round(p.x / 5)},${Math.round(p.y / 5)}`)).size).toBeGreaterThan(8);
});
