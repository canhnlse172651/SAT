import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-13.4] TC-071 keyboard: focus moves to the first choosable option, then to the "Tổng kết" title', async ({ browser }) => {
  test.setTimeout(400_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('ga-tau-san-bay'));
  for (let s = 1; s <= 3; s++) {
    await waitPhase(page, ['await'], 90_000);
    const talk = page.getByRole('button', { name: /^Nói chuyện với / }).last();
    await talk.focus();
    await page.keyboard.press('Enter');
    await waitPhase(page, ['stage']);
    let checkedWrong = s > 1;
    for (let i = 0; i < 300; i++) {
      const st = await story(page);
      if (st.phase !== 'stage' || st.stage !== s) break;
      if (await page.getByText(new RegExp(`^Đã xong chặng ${s}/`)).isVisible().catch(() => false)) break;
      if (await page.getByRole('button', { name: 'Xem tổng kết' }).isVisible().catch(() => false)) break;
      const open = page.locator('.conv-option[data-state="open"]');
      if ((await open.count()) === 3) {
        // 1. focus on the first choosable option
        await expect.poll(() => page.evaluate(() => document.activeElement?.classList.contains('conv-option') && document.activeElement?.getAttribute('data-state') === 'open')).toBe(true);
        const firstOpen = await open.first().evaluate((e) => e === document.activeElement);
        expect(firstOpen, 'first option focused').toBe(true);
        if (!checkedWrong) {
          // 2. a wrong choice: focus to the first option still choosable
          const wrongIdx = await page.locator('.conv-option').evaluateAll((els) => els.findIndex((e) => e.getAttribute('data-right') !== 'true'));
          await page.keyboard.press(String(wrongIdx + 1));
          await page.waitForTimeout(300);
          const ok = await page.evaluate(() => {
            const a = document.activeElement;
            const first = document.querySelector('.conv-option[data-state="open"]');
            return a === first;
          });
          expect(ok, 'focus on the first option still choosable').toBe(true);
          checkedWrong = true;
          await evidence(page, 'TC-071', 'wrong');
        }
        const idx = await page.locator('.conv-option').evaluateAll((els) => els.findIndex((e) => e.getAttribute('data-right') === 'true'));
        await page.keyboard.press(String(idx + 1));
        await page.waitForTimeout(300);
        continue;
      }
      await page.waitForTimeout(200);
    }
  }
  const review = page.getByRole('button', { name: 'Xem tổng kết' });
  await review.focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('story-review-title');
  await expect(page.locator('#story-review-title')).toHaveText('Tổng kết');
  await evidence(page, 'TC-071', 'review');
});
