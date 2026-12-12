import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, api, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-6.4] TC-034 mistakes: turn 1 wrong twice, turn 3 wrong once → 3 mistakes, saved with stage 1', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('khach-san'));
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  let turnNo = 0;
  let lastTurn = -1;
  for (let i = 0; i < 300; i++) {
    const st = await story(page);
    if (st.phase !== 'stage' || st.stage !== 1) break;
    if (await page.getByText(/^Đã xong chặng 1\//).isVisible().catch(() => false)) break;
    const open = page.locator('.conv-option[data-state="open"]');
    if ((await open.count()) === 3 && st.turn !== lastTurn) {
      lastTurn = st.turn;
      turnNo++;
      const wrongs = turnNo === 1 ? 2 : turnNo === 3 ? 1 : 0;
      for (let k = 0; k < wrongs; k++) {
        await page.locator('.conv-option:not([data-right="true"])[data-state="open"]:not([aria-disabled="true"])').first().click();
        await page.waitForTimeout(150);
      }
      await page.locator('.conv-option[data-right="true"][data-state="open"]').click();
    }
    await page.waitForTimeout(150);
  }
  await expect(page.locator('.story-panel__notice', { hasText: /^Đã xong chặng 1\/5/ })).toBeVisible();
  const st = await story(page);
  console.log('[TC-034]', JSON.stringify(st));
  expect(st.done?.[0]?.mistakes ?? st.mistakes).toBe(3);
  await expect.poll(async () => (await story(page)).saved, { timeout: 15_000 }).toBe('saved');
  const r = await api(page, 'GET', '/api/conversation/story?topic=khach-san');
  expect(r.run.stages[0]).toEqual({ n: 1, mistakes: 3 });
  await evidence(page, 'TC-034', 1);
});
