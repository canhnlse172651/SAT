import { expect, test } from '@playwright/test';
import { clickBuilding, closeOpened, endRun3d, evidence, expectFullWindowStore, MAP, newHv, openFromList, openMap, S24, start3d, walkToStoreFromWardrobe, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-17.3] TC-169 S24 toàn cửa sổ từ công trình S26 (chuột, bàn phím), bảng "Kết thúc lượt", đường dẫn trực tiếp; "Đến Cửa hàng" của 011 mở S26 và đi tới cửa', async ({ browser }) => {
  test.setTimeout(300_000);
  const { ctx, page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  // 1. S26 công trình "Cửa hàng" (chuột)
  await openMap(page);
  await clickBuilding(page, 'store');
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang$/, { timeout: 60_000 });
  await expectFullWindowStore(page);
  await evidence(page, 'TC-169', 1);
  // 2. S26, mục "Cửa hàng" của danh sách "Công trình trên bản đồ", Enter
  await openMap(page);
  await openFromList(page, 'store');
  await expectFullWindowStore(page);
  await evidence(page, 'TC-169', 2);
  // 3. lượt 3D → "Tạm dừng" > "Kết thúc lượt" → "Cửa hàng"
  await start3d(page);
  await page.clock.runFor(3000);
  await endRun3d(page);
  await page.clock.resume();
  await page.getByRole('dialog', { name: 'Kết thúc lượt' }).getByRole('button', { name: 'Cửa hàng' }).click();
  await expectFullWindowStore(page);
  await evidence(page, 'TC-169', 3);
  // 4. thẻ mới, đường dẫn trực tiếp
  const p2 = await ctx.newPage();
  await p2.goto(S24);
  await expectFullWindowStore(p2);
  await evidence(p2, 'TC-169', 4);
  await p2.close();
  // 5. S10 "Nhân vật của tôi" → "Đến Cửa hàng": S26, nhân vật đi tới cửa "Cửa hàng", không lúc nào là S24
  const w = await walkToStoreFromWardrobe(page);
  console.log(JSON.stringify(w));
  await evidence(page, 'TC-169', 5);
  expect(w.urls.filter((u) => u.endsWith('/tu-hoc/cua-hang')), 'địa chỉ không lúc nào là /tu-hoc/cua-hang').toEqual([]);
  expect(w.finalUrl).toBe(MAP);
  expect(w.walked, 'nhân vật đi bộ tới cửa').toBe(true);
});
