/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, historyText, newHv, stagesViaApi, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

const d = (a: any, b: any) => (a && b ? Math.hypot(a.x - b.x, a.y - b.y) : Infinity);

test('[022:AC-14.4] TC-089 resume at stage 3: "Tiếp tục từ chặng 3/5: Trò chuyện với đầu bếp", at your table, marker on the chef, history of stages 1 – 2', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await stagesViaApi(page, 'nha-hang', 2);
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await page.waitForTimeout(1500);
  await expect(page.getByText('Tiếp tục từ chặng 3/5: Trò chuyện với đầu bếp')).toBeVisible();
  const st = await story(page);
  expect(st.stage).toBe(3);
  expect(st.at).toBe('table');
  const a = await anchors(page);
  const nearest = ['door', 'table', 'kitchen', 'cashier'].map((m) => [m, d(a.waiter, a[`meet:${m}`])] as const).sort((p, q) => p[1] - q[1]);
  console.log('[TC-089] waiter', JSON.stringify(nearest));
  expect(nearest[0]![0], 'waiter near the kitchen counter').toBe('kitchen');
  const marker = (await page.locator('.story-marker').first().boundingBox())!;
  const stage = (await page.locator('.story-stage').boundingBox())!;
  const mk = { x: marker.x - stage.x + marker.width / 2, y: marker.y - stage.y + marker.height };
  const near = ['waiter', 'chef', 'cashier'].map((w) => [w, d(mk, { x: a[w].x, y: a[w].head })] as const).sort((p, q) => p[1] - q[1]);
  expect(near[0]![0], 'marker over the chef').toBe('chef');
  await evidence(page, 'TC-089', 1);
  await historyText(page);
  expect(await page.locator('.story-history__stage').count()).toBeGreaterThanOrEqual(2);
  await expect(page.locator('.story-history__stage').first()).toContainText('Chặng 1');
  await expect(page.locator('.story-history__stage').nth(1)).toContainText('Chặng 2');
  expect(await page.locator('.story-history__context').count()).toBeGreaterThanOrEqual(2);
  expect(await page.locator('.story-history__line').count()).toBeGreaterThan(10);
  await expect(page.locator('.story-history')).toContainText('欢迎光临！请问几位？');
  await evidence(page, 'TC-089', 2);
});
