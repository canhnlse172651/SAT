/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, newHv, playStage, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-21.1] TC-124 restaurant without 3D: 2D room with every character, the no-3D line, no floor walking; 3D lost mid stage 2 keeps the turn', async ({ browser }) => {
  test.setTimeout(240_000);
  // 1. WebGL off: open S31, learn stage 1.
  const { page } = await newHv(browser, { viewport: DESKTOP, noWebGL: true });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  expect((await story(page)).view).toBe('2d');
  await expect(page.locator('.story-stage[data-view="2d"]')).toBeVisible();
  await expect(page.getByText('Thiết bị của bạn không hiển thị được nhà hàng 3D. Bạn vẫn học được đầy đủ.', { exact: true })).toBeVisible();
  const a = await anchors(page);
  for (const who of ['you', 'friend', 'waiter', 'chef', 'cashier']) expect(a[who], `${who} drawn in 2D`).toBeTruthy();
  for (const who of ['you', 'waiter', 'chef', 'cashier']) await expect(page.locator(`.story-name--${who}`)).toBeVisible();
  await evidence(page, 'TC-124', 1);
  // no walking: a tap on the 2D floor does not move the HV
  const box = (await page.locator('.story-stage').boundingBox())!;
  const you0 = a.you;
  await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.85);
  await page.waitForTimeout(1500);
  const you1 = (await anchors(page)).you;
  expect(Math.hypot(you1.x - you0.x, you1.y - you0.y), 'no walking in 2D').toBeLessThan(2);
  expect((await story(page)).phase).toBe('await');
  // stage starts with "Nói chuyện với Phục vụ"
  await page.getByRole('button', { name: 'Nói chuyện với Phục vụ' }).click();
  await waitPhase(page, ['stage']);
  // a bubble over the speaker (the waiter)
  await expect(page.locator('.story-bubble[data-speaker="waiter"]')).toBeVisible({ timeout: 15_000 });
  await playStage(page);
  await expect(page.getByText(/^Đã xong chặng 1\/5/).first()).toBeVisible({ timeout: 15_000 });
  await evidence(page, 'TC-124', 2);

  // 2. 3D lost in the middle of stage 2 (WEBGL_lose_context)
  const g = await newHv(browser, { viewport: DESKTOP });
  await g.page.goto('/giai-tri/nha-hang');
  await waitPhase(g.page, ['await']);
  expect((await story(g.page)).view).toBe('3d');
  await playStage(g.page);
  await waitPhase(g.page, ['await'], 90_000);
  expect((await story(g.page)).stage).toBe(2);
  await g.page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(g.page, ['stage'], 30_000);
  // answer the first turn
  await g.page.locator('.conv-option[data-right="true"][data-state="open"]').click({ timeout: 30_000 });
  await expect.poll(async () => (await story(g.page)).turn, { timeout: 20_000 }).toBeGreaterThan(0);
  await g.page.waitForTimeout(800);
  const before = await story(g.page);
  const hist0 = (await g.page.locator('.story-history').count()) ? '' : '';
  void hist0;
  await g.page.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>('.story-stage canvas')!;
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext;
    gl.getExtension('WEBGL_lose_context')!.loseContext();
  });
  await expect.poll(async () => (await story(g.page)).view, { timeout: 10_000 }).toBe('2d');
  const after = await story(g.page);
  console.log('[TC-124] before', JSON.stringify({ s: before.stage, t: before.turn, p: before.phase, done: before.done }), 'after', JSON.stringify({ s: after.stage, t: after.turn, p: after.phase, done: after.done }));
  expect(after.stage).toBe(2);
  expect(after.phase).toBe('stage');
  expect(after.turn).toBeGreaterThanOrEqual(before.turn);
  expect(after.done).toEqual(before.done);
  await expect(g.page.getByText('Thiết bị của bạn không hiển thị được nhà hàng 3D. Bạn vẫn học được đầy đủ.', { exact: true })).toBeVisible();
  // the answered line is still in the history
  await g.page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
  const hist = (await g.page.locator('.story-history').innerText()).replace(/\s+/g, ' ');
  expect(hist).toMatch(/Bạn/);
  await g.page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
  await evidence(g.page, 'TC-124', 3);
  // the stage goes on to its end in 2D
  await playStage(g.page);
  await expect(g.page.getByText(/^Đã xong chặng 2\/5/).first()).toBeVisible({ timeout: 15_000 });
});
