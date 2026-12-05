import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, stagesViaApi, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-1.6] TC-006 a failed load shows the error and "Thử lại", never a fresh run', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await stagesViaApi(page, 'khach-san', 1);
  for (const [i, p] of [TOPIC('khach-san'), `${TOPIC('khach-san')}/1`].entries()) {
    await page.route('**/api/conversation/story**', (r) => r.abort());
    await page.goto(p);
    await expect(page.getByText('Không tải được nội dung. Vui lòng thử lại.')).toBeVisible({ timeout: 20_000 });
    const retry = page.getByRole('button', { name: 'Thử lại' });
    await expect(retry).toBeVisible();
    await expect(page.getByText(/Tiếp tục từ chặng/)).toHaveCount(0);
    await expect(page.locator('.story-panel, .story-stage')).toHaveCount(0);
    await expect(page.locator('.conv-option, .story-bubble')).toHaveCount(0);
    await expect(page.getByText('Các tình huống')).toHaveCount(0);
    await evidence(page, 'TC-006', `${i + 1}-error`);
    await page.unroute('**/api/conversation/story**');
    await retry.click();
    await waitPhase(page, ['await']);
    await expect(page.getByText('Tiếp tục từ chặng 2/5: Gặp nhân viên buồng phòng')).toBeVisible();
    await evidence(page, 'TC-006', `${i + 1}-retry`);
  }
});
