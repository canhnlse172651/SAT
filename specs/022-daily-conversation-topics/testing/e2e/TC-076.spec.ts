/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, api, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:NFR-3] TC-076 offline mid-stage: the stage can be finished, saved within 10 s once back online', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page, ctx } = await newHv(browser, { viewport: DESKTOP });
  await page.goto('/giai-tri/giao-tiep/tra-sua-ca-phe/1');
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await expect(page.locator('[data-screen="S30"]')).toHaveCount(0);
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  await expect(page.locator('.conv-option[data-state="open"]').first()).toBeVisible({ timeout: 30_000 });
  await ctx.setOffline(true);
  for (let i = 0; i < 300; i++) {
    const st = await story(page);
    if (st.phase !== 'stage' || st.stage !== 1) break;
    if (await page.locator('.story-panel__notice', { hasText: /^Đã xong chặng 1\// }).isVisible().catch(() => false)) break;
    const right = page.locator('.conv-option[data-right="true"][data-state="open"]');
    if (await right.isVisible().catch(() => false)) await right.click();
    await page.waitForTimeout(200);
  }
  await expect(page.locator('.story-panel__notice', { hasText: /^Đã xong chặng 1\/3/ })).toBeVisible({ timeout: 30_000 });
  await evidence(page, 'TC-076', 'offline');
  const t0 = Date.now();
  await ctx.setOffline(false);
  await expect.poll(async () => (await story(page)).saved, { timeout: 10_000, intervals: [200] }).toBe('saved');
  console.log('[TC-076] saved after', Date.now() - t0, 'ms');
  const s = await api(page, 'GET', '/api/conversation/story?topic=tra-sua-ca-phe');
  expect(s.run.stages.map((x: any) => x.n)).toEqual([1]);
  await evidence(page, 'TC-076', 'online');
});
