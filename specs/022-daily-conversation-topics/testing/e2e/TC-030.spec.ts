import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, afterInterlude, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-5.5] TC-030 every wrong option at every turn and a 2-minute wait: never failed, no timer, the summary is reached', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('benh-vien'));
  let waited = false;
  for (let s = 1; s <= 3; s++) {
    await waitPhase(page, ['await'], 60_000);
    await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
    await waitPhase(page, ['stage']);
    for (let i = 0; i < 300; i++) {
      const st = await story(page);
      if (st.phase !== 'stage' || st.stage !== s) break;
      if (await page.getByRole('button', { name: 'Xem tổng kết' }).isVisible().catch(() => false)) break;
      if (await page.getByText(new RegExp(`^Đã xong chặng ${s}/`)).isVisible().catch(() => false)) break;
      const wrong = page.locator('.conv-option:not([data-right="true"])[data-state="open"]:not([aria-disabled="true"])');
      if ((await wrong.count()) > 0) {
        if (!waited) {
          waited = true;
          const before = await page.locator('[data-screen="S31"]').innerText();
          await page.waitForTimeout(120_000);
          const after = await page.locator('[data-screen="S31"]').innerText();
          expect(after, 'nothing counts down').toBe(before);
          expect(after).not.toMatch(/\d{1,2}:\d{2}|giây/);
          await evidence(page, 'TC-030', 'wait');
        }
        await wrong.first().click();
        await page.waitForTimeout(150);
        continue;
      }
      const right = page.locator('.conv-option[data-right="true"][data-state="open"]');
      if (await right.isVisible().catch(() => false)) await right.first().click();
      await page.waitForTimeout(200);
    }
    await expect(page.getByText(/thất bại/i)).toHaveCount(0);
    if (s < 3) await afterInterlude(page);
  }
  await expect(page.getByRole('button', { name: 'Xem tổng kết' })).toBeVisible();
  await expect(page.getByText(/thất bại/i)).toHaveCount(0);
  await evidence(page, 'TC-030', 'end');
});
