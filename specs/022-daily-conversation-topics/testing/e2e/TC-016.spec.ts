import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, api, closeOpened, evidence, newHv, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-3.2] TC-016 no situation list (HSK, role, today status, best) on the Khách sạn screen', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await api(page, 'POST', '/api/conversation/progress/khach-san-1', { mistakes: 1 });
  await page.goto(TOPIC('khach-san'));
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await waitPhase(page, ['await']);
  await expect(page.locator('[data-screen="S29"]')).toHaveCount(0);
  await expect(page.getByText(/HSK \d|Vai của bạn|Hôm nay: Đã hoàn thành|Hôm nay: Chưa học|Lần tốt nhất: \d+ lỗi/)).toHaveCount(0);
  await evidence(page, 'TC-016', 1);
});
