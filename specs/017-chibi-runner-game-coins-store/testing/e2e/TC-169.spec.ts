import { expect, test } from '@playwright/test';
import { closeOpened, endRun3d, evidence, expectFullWindowStore, newHv, openFromList, openMap, S24, start3d, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-17.3] TC-169 S24 toàn cửa sổ từ S26, bảng "Kết thúc lượt", "Nhân vật của tôi" và đường dẫn trực tiếp', async ({ browser }) => {
  test.setTimeout(180_000);
  const { ctx, page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  // 1. S26 công trình "Cửa hàng"
  await openMap(page);
  await openFromList(page, 'store');
  await expectFullWindowStore(page);
  await evidence(page, 'TC-169', 1);
  // 2. bảng "Kết thúc lượt" → "Cửa hàng"
  // V26-96: một lượt 3D, "Tạm dừng" > "Kết thúc lượt"
  await start3d(page);
  await page.clock.runFor(3000);
  await endRun3d(page);
  await page.clock.resume();
  await page.getByRole('dialog', { name: 'Kết thúc lượt' }).getByRole('button', { name: 'Cửa hàng' }).click();
  await expectFullWindowStore(page);
  await evidence(page, 'TC-169', 2);
  // 3. S10 "Nhân vật của tôi" → "Đến Cửa hàng"
  await page.goto('/hv/ho-so');
  await page.getByRole('button', { name: 'Nhân vật của tôi' }).click();
  await page.getByRole('dialog', { name: 'Nhân vật của tôi' }).getByRole('button', { name: 'Đến Cửa hàng' }).click();
  await expectFullWindowStore(page);
  await evidence(page, 'TC-169', 3);
  // 4. thẻ mới, đường dẫn trực tiếp
  const p2 = await ctx.newPage();
  await p2.goto(S24);
  await expectFullWindowStore(p2);
  await evidence(p2, 'TC-169', 4);
  expect(true).toBe(true);
});
