import { expect, test } from '@playwright/test';
import { PHONE, RUNNER, closeOpened, dismissMapBoxes, newHv, setBalance, voc30 } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-3.2] TC-011 every former way to S22 opens S26', async ({ browser }) => {
  test.setTimeout(180_000);
  const { ctx, page } = await newHv(browser, { viewport: PHONE });
  await voc30(page);
  await setBalance(page, 500);
  // 1. the old S22 link
  await page.goto('/tu-hoc/tro-choi');
  await expect(page).toHaveURL(/\/giai-tri$/);
  await dismissMapBoxes(page);
  // 2. one runner run to "Kết thúc lượt" → "Về Trò chơi" (V26-96: the run is always 3D — "Tạm dừng" → "Kết thúc lượt")
  await page.goto(RUNNER);
  await page.getByLabel('Cấp HSK').selectOption({ label: 'HSK 1' }, { timeout: 20_000 });
  await page.getByRole('button', { name: 'Vào chơi' }).click();
  await expect(page).toHaveURL(/\/tu-hoc\/tro-choi\//);
  await page.getByRole('button', { name: 'Tạm dừng' }).click({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Kết thúc lượt' }).click({ timeout: 10_000 });
  const confirm = page.getByRole('dialog').getByRole('button', { name: 'Kết thúc lượt' });
  if (await confirm.isVisible().catch(() => false)) await confirm.click({ timeout: 3000 }).catch(() => undefined); // the pause panel goes away as the result opens
  await page.getByRole('button', { name: 'Về Trò chơi' }).click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  // 3. S25 "Thoát" on the "Thể lệ" panel
  await page.goto('/tu-hoc/tro-choi/ai-la-trieu-phu');
  await page.getByRole('button', { name: 'Thoát' }).click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  // 4. S24 opened directly in a new tab → "Quay lại"
  const p2 = await ctx.newPage();
  await p2.goto('/tu-hoc/cua-hang');
  await p2.getByRole('button', { name: 'Quay lại' }).first().click();
  await expect(p2).toHaveURL(/\/giai-tri$/);
});
