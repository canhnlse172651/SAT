/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { PHONE, QUIZ, api, closeOpened, label, newHv, openMap, setBalance, voc30, waitScene } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-6.3] TC-025 S26 shows the new balance at once after S24 / S25', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await voc30(page);
  await setBalance(page, 500);
  await openMap(page);
  await expect(page.locator('.village-bar__balance')).toHaveText('500 xu');
  // 1. S26 → Cửa hàng; an item is bought there (the S24 purchase of 017, sent while S24 is open) → "Quay lại"
  await label(page, 'store').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang/);
  const cat = await api(page, 'GET', '/api/store');
  const item = (cat.items as any[]).find((i) => i.price === 150) ?? (cat.items as any[]).filter((i) => i.price <= 500).sort((a, b) => a.price - b.price)[0];
  await api(page, 'POST', '/api/store/purchases', { itemId: item.id, price: item.price, requestId: crypto.randomUUID() });
  await page.getByRole('button', { name: 'Quay lại' }).first().click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  const left = 500 - item.price;
  await expect(page.locator('.village-bar__balance')).toHaveText(`${left} xu`, { timeout: 3000 });
  // 2. AI là triệu phú → Vào chơi → bet 50 → "Thoát" after the round is stopped
  await waitScene(page);
  await page.goto(QUIZ);
  await page.getByRole('button', { name: 'Vào chơi' }).click();
  // S25 loads lazily: wait for its "Thể lệ" before walking the 8 steps (QA 2026-12-05: the loop raced the load)
  await page.getByRole('button', { name: 'Tiếp' }).waitFor({ timeout: 30_000 });
  for (let k = 0; k < 8; k++) {
    const next = page.getByRole('button', { name: 'Tiếp' });
    if (!(await next.isVisible().catch(() => false))) break;
    await next.click();
  }
  await page.getByLabel('Cấp HSK').selectOption({ label: 'HSK 1' }).catch(() => undefined);
  await page.getByLabel('Số xu cược').fill('50');
  await page.getByRole('button', { name: 'Đặt cược' }).click();
  await page.getByRole('button', { name: 'Xác nhận cược' }).click();
  await expect(page.getByText(/Câu 1/).first()).toBeVisible({ timeout: 20_000 });
  const lobby = await api(page, 'GET', '/api/game/quiz');
  await api(page, 'POST', `/api/game/quiz/rounds/${lobby.round.roundId}/quit`, {});
  await page.goto(MAP_BACK);
  await expect(page.locator('.village-bar__balance')).toHaveText(`${left - 50} xu`, { timeout: 3000 });
});
const MAP_BACK = '/giai-tri';
