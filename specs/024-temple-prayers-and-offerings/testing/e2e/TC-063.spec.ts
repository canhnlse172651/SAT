import { expect, test } from '@playwright/test';
import { HD, closeOpened, evidence, kneelingHv, offerBox, openOffering } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-9.7] TC-063 balance 5: "Bạn chưa đủ xu để cúng dường. …", everything off but "Đóng"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await kneelingHv(browser, { viewport: HD, balance: 5 });
  // 1. "Cúng dường"
  await openOffering(page);
  const box = offerBox(page);
  await expect(box.getByText('Bạn chưa đủ xu để cúng dường. Chơi trò chơi để nhận thêm xu.', { exact: true })).toBeVisible();
  for (const q of ['10 xu', '50 xu', '100 xu', '500 xu']) await expect(box.getByRole('button', { name: q, exact: true })).toBeDisabled();
  await expect(box.getByRole('textbox', { name: 'Số xu khác' })).toBeDisabled();
  await expect(box.getByRole('button', { name: /^Cúng dường/ })).toBeDisabled();
  await page.waitForTimeout(300);
  await evidence(page, 'TC-063', 1);
  // "Đóng" dùng được
  const close = box.getByRole('button', { name: 'Đóng', exact: true }).last();
  await expect(close).toBeEnabled();
  await close.click();
  await expect(box).toHaveCount(0);
  await evidence(page, 'TC-063', 2);
});
