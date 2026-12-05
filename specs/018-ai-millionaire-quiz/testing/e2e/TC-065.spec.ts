import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-11.1] TC-065 Hộp "Dừng chơi": lời cảnh báo, "Ở lại" mặc định, đồng hồ vẫn chạy, "Ở lại" / Esc đóng hộp', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 40);
  const open = () => page.locator('.quiz-panel__foot').getByRole('button', { name: 'Dừng chơi' }).click();
  const dlg = page.getByRole('alertdialog', { name: 'Dừng chơi' });
  await open();
  await expect(dlg).toBeVisible();
  await expect(dlg.getByText('Dừng chơi? Bạn sẽ thua lượt này và mất 40 xu đã cược.', { exact: true })).toBeVisible();
  await expect(dlg.getByRole('button', { name: 'Ở lại' })).toBeFocused();
  await expect(dlg.getByRole('button', { name: 'Dừng chơi' })).toBeVisible();
  const t1 = Number(await page.locator('.quiz-timer').innerText());
  await page.waitForTimeout(5000);
  const t2 = Number(await page.locator('.quiz-timer').innerText());
  console.log('timer while dialog open', t1, '→', t2);
  expect(t1 - t2).toBeGreaterThanOrEqual(4);
  await evidence(page, 'TC-065', 1);
  await dlg.getByRole('button', { name: 'Ở lại' }).click();
  await expect(dlg).toHaveCount(0);
  await open();
  await expect(dlg).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dlg).toHaveCount(0);
  await expect(page.getByText('Câu 1/20', { exact: true })).toBeVisible();
});
