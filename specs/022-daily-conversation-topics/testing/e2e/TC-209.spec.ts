import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openTopic, playStory, youTo } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-15.2] [022:AC-11.11] TC-209 Siêu thị & chợ: supermarket and market corner, 3 stages with interludes', async ({ browser }) => {
  test.setTimeout(360_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // 1. Open S31 Siêu thị & chợ (glass door, ≥ 3 shelves, fridge with milk, striped fruit stall with apples, till, trolley: picture).
  await openTopic(page, 'sieu-thi-cho');
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-209', 1);
  await expect(page.locator('.story-name--staff')).toHaveText('Nhân viên siêu thị · 店员 diànyuán');
  // 2. Learn the 3 stages.
  const seen = await playStory(page, 'TC-209', 3);
  expect(seen.heads[0]).toContain('Chặng 1/3 · Tìm hàng trong siêu thị');
  expect(seen.talk).toEqual(['Nói chuyện với Nhân viên siêu thị', 'Nói chuyện với Người bán hàng', 'Nói chuyện với Thu ngân']);
  expect(seen.heads[1]).toContain('Chặng 2/3 · Hỏi giá và mặc cả');
  expect(seen.heads[2]).toContain('Chặng 3/3 · Thanh toán ở quầy');
  // interlude 1: milk from the fridge, then walks toward the market corner (spec §7 "đi về phía góc chợ");
  // interlude 2: with the bag of apples toward the till ("đi về phía quầy thu ngân") — screen px
  expect(youTo(seen.endA[0], 'stall'), 'interlude 1 ends nearer the market corner than it started').toBeLessThan(youTo(seen.startA[0], 'stall') - 40);
  expect(youTo(seen.endA[1], 'cashier'), 'interlude 2 ends nearer the till than it started').toBeLessThan(youTo(seen.startA[1], 'cashier') - 40);
});
