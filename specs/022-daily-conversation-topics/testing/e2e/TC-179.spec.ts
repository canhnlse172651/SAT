import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-25.5] TC-179 Khách sạn stage 1 left after 2 turns starts again from its beginning; the old S30 link opens S31', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('khach-san'));
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage'], 30_000);
  for (let k = 0; k < 2; k++) {
    await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(3, { timeout: 30_000 });
    await page.locator('.conv-option[data-right="true"][data-state="open"]').click();
    await expect.poll(async () => (await story(page)).turn, { timeout: 30_000 }).toBeGreaterThan(k);
  }
  await page.reload();
  await waitPhase(page, ['await']);
  const st = await story(page);
  expect(st.stage).toBe(1);
  expect(st.done).toEqual([]);
  await expect(page.getByText(/^Tiếp tục từ chặng/)).toHaveCount(0);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage'], 30_000);
  expect((await story(page)).turn, 'the first turn of stage 1 (turn is 1-based)').toBe(1);
  await expect(page.locator('.story-bubble .story-line__han').first()).toHaveText('您好！欢迎光临。请问有什么可以帮您？', { timeout: 20_000 });
  await evidence(page, 'TC-179', 1);
  await page.goto('/giai-tri/giao-tiep/khach-san/1');
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await expect(page.locator('[data-screen="S30"]')).toHaveCount(0);
});
