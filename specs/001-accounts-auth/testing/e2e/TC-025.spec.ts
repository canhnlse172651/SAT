import { test, expect } from '@playwright/test';
import { advanceClock, evidence, GV_VIEW, MIN, newGvPage, newPage, outbox, requestReset, RESET_REQUESTED, resetClock, waitMails } from './helpers';

test('[001:AC-6.4] TC-025 Tối đa 3 thư đặt lại mỗi 60 phút cho một e-mail GV', async ({ browser }) => {
  const g = await newGvPage(browser);
  await g.ctx.close();
  const { ctx, page } = await newPage(browser, GV_VIEW);
  await page.goto('/quen-mat-khau');
  try {
    for (let k = 1; k <= 4; k++) {
      await requestReset(page, g.gv.email);
      await expect(page.getByText(RESET_REQUESTED)).toBeVisible();
    }
    await evidence(page, 'TC-025', 1);
    await waitMails(page, g.gv.email, 'gv_password_reset', 3);
    await page.waitForTimeout(4_000); // a 4th mail would have arrived by now (~1.5 s)
    expect(await outbox(page, g.gv.email, 'gv_password_reset')).toHaveLength(3);

    await advanceClock(page, 61 * MIN);
    await requestReset(page, g.gv.email);
    await expect(page.getByText(RESET_REQUESTED)).toBeVisible();
    await waitMails(page, g.gv.email, 'gv_password_reset', 4);
    await evidence(page, 'TC-025', 2);
  } finally {
    await resetClock(page);
    await ctx.close();
  }
});
