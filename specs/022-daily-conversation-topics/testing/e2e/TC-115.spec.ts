/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, api, closeOpened, evidence, newHv, openMap3d, playStageMistakes, sameHvOtherDevice, stagesViaApi, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-19.2] TC-115 stage 1 with 1 mistake: "Đã xong chặng 1/5: Vào quán và gọi món", interlude, stage 2 waits; saved', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto('/giai-tri/nha-hang');
  await playStageMistakes(page, 1);
  await expect(page.locator('.story-panel__notice', { hasText: 'Đã xong chặng 1/5: Vào quán và gọi món' })).toBeVisible();
  await evidence(page, 'TC-115', 1);
  await waitPhase(page, ['interlude'], 15_000);
  await waitPhase(page, ['await'], 60_000);
  expect((await story(page)).stage).toBe(2);
  const r = await api(page, 'GET', '/api/conversation/story?topic=nha-hang');
  expect(r.run.stages).toEqual([{ n: 1, mistakes: 1 }]);
});

test('[022:AC-19.3] TC-116 a stage left half-way starts again from its first line; only stage 1 is kept', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page, ctx } = await newHv(browser, { viewport: DESKTOP });
  await stagesViaApi(page, 'nha-hang', 1);
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  await page.locator('.conv-option:not([data-right="true"])[data-state="open"]:not([aria-disabled="true"])').first().click({ timeout: 30_000 });
  await page.locator('.conv-option[data-right="true"][data-state="open"]').click();
  await page.waitForTimeout(800);
  await page.reload();
  await waitPhase(page, ['await']);
  let st = await story(page);
  expect(st.stage).toBe(2);
  expect(st.mistakes).toBe(0);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  expect((await story(page)).turn).toBe(1);
  await evidence(page, 'TC-116', 1);
  const b = await sameHvOtherDevice(browser, ctx, { viewport: DESKTOP });
  await b.page.goto('/giai-tri/nha-hang');
  await waitPhase(b.page, ['await']);
  st = await story(b.page);
  expect(st.stage).toBe(2);
  const r = await api(b.page, 'GET', '/api/conversation/story?topic=nha-hang');
  expect(r.run.stages.map((x: any) => x.n)).toEqual([1]);
});

test('[022:AC-19.4] TC-117 stages 1 – 3 on browser A: browser B shows "Hôm nay 3/5" and "Tiếp tục từ chặng 4/5: Thanh toán"', async ({ browser }) => {
  test.setTimeout(400_000);
  const { page, ctx } = await newHv(browser, { viewport: DESKTOP });
  await page.goto('/giai-tri/nha-hang');
  for (let s = 1; s <= 3; s++) await playStageMistakes(page, 0);
  await expect.poll(async () => (await story(page)).saved, { timeout: 20_000 }).toBe('saved');
  const b = await sameHvOtherDevice(browser, ctx, { viewport: DESKTOP });
  await openMap3d(b.page);
  await expect(b.page.locator('.village-label[data-item="conv1"] .village-label__count')).toHaveText('Hôm nay 3/5');
  await b.page.goto('/giai-tri/nha-hang');
  await waitPhase(b.page, ['await']);
  await expect(b.page.getByText('Tiếp tục từ chặng 4/5: Thanh toán')).toBeVisible();
  await evidence(b.page, 'TC-117', 1);
});
