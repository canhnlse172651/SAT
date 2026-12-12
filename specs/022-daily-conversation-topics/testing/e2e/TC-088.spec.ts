/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, api, closeOpened, evidence, newHv, panelHead, runId, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

const d = (a: any, b: any) => (a && b ? Math.hypot(a.x - b.x, a.y - b.y) : Infinity);

test('[022:AC-14.3] TC-088 a new restaurant run: positions, the marker on the waiter, "Chặng 1/5 · Vào quán và gọi món"; best after a completed run', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await page.waitForTimeout(1500);
  const st = await story(page);
  expect(st.stage).toBe(1);
  expect(st.at).toBe('door');
  const a = await anchors(page);
  console.log('[TC-088]', JSON.stringify(a));
  const door = a['meet:door'];
  expect(d(a.you, door), 'you inside the door').toBeLessThan(90);
  expect(d(a.friend, door), 'friend inside the door').toBeLessThan(110);
  expect(d(a.waiter, door), 'waiter at the door').toBeLessThan(110);
  expect(d(a.chef, a['meet:kitchen']), 'chef behind the kitchen counter').toBeLessThan(110);
  expect(d(a.cashier, a['meet:cashier']), 'cashier behind the cashier').toBeLessThan(110);
  const marker = (await page.locator('.story-marker').first().boundingBox())!;
  const stage = (await page.locator('.story-stage').boundingBox())!;
  const mk = { x: marker.x - stage.x + marker.width / 2, y: marker.y - stage.y + marker.height };
  const head = (who: string) => ({ x: a[who].x, y: a[who].head });
  const near = ['waiter', 'chef', 'cashier'].map((w) => [w, d(mk, head(w))] as const).sort((p, q) => p[1] - q[1]);
  expect(near[0]![0], 'marker over the waiter').toBe('waiter');
  expect(await panelHead(page)).toContain('Chặng 1/5 · Vào quán và gọi món');
  await evidence(page, 'TC-088', 1);
  // completed once with 3 mistakes
  const id = runId();
  for (let s = 1; s <= 5; s++) await api(page, 'POST', '/api/conversation/story/stages', { topic: 'nha-hang', runId: id, stage: s, mistakes: s === 1 ? 3 : 0 });
  await page.reload();
  await waitPhase(page, ['await', 'finished', 'review']);
  if ((await story(page)).phase !== 'await') {
    await page.getByRole('button', { name: 'Tùy chọn' }).click();
    await page.getByRole('button', { name: 'Bắt đầu lại từ đầu' }).click();
    const ok = page.getByRole('button', { name: 'Bắt đầu lại', exact: true });
    if (await ok.isVisible().catch(() => false)) await ok.click();
    await waitPhase(page, ['await']);
  }
  await expect(page.getByText('Đã hoàn thành · Lần tốt nhất: 3 lỗi')).toBeVisible();
  await evidence(page, 'TC-088', 2);
});
