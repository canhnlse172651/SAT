import { expect, test } from '@playwright/test';
import { DESKTOP, afterInterlude, closeOpened, evidence, newHv, openTopic, playStage, village } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-20.1] [022:AC-2.5] TC-201 hotel story finished: summary, back to the map at "Khách sạn" with "Hôm nay 5/5"', async ({ browser }) => {
  test.setTimeout(480_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await openTopic(page, 'khach-san');
  // 1. Learn the 5 stages.
  for (let s = 1; s <= 5; s++) {
    await playStage(page);
    if (s < 5) await afterInterlude(page);
  }
  // 2. "Xem tổng kết".
  await page.getByRole('button', { name: 'Xem tổng kết' }).click();
  await expect(page.getByText('Bạn đã hoàn thành câu chuyện Khách sạn!', { exact: true })).toBeVisible();
  for (const [s, name] of [[1, 'Nhận phòng'], [2, 'Gặp nhân viên buồng phòng'], [3, 'Báo phòng có vấn đề'], [4, 'Gọi đồ ăn lên phòng'], [5, 'Trả phòng']] as const)
    await expect(page.getByText(`Chặng ${s} · ${name}: 0 lỗi`, { exact: true })).toBeVisible();
  await evidence(page, 'TC-201', 1);
  // 3. "Về bản đồ".
  await page.getByRole('button', { name: 'Về bản đồ' }).click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  const item = page.getByRole('button', { name: /^Khách sạn Hôm nay/ });
  await expect(item).toHaveAccessibleName(/^Khách sạn Hôm nay 5\/5\./);
  await expect(item).toContainText('Hôm nay 5/5');
  await expect
    .poll(async () => { const v = await village(page); const d = v.doors?.conv2; return d ? Math.hypot(v.player.x - d[0], v.player.z - d[1]) : 99; }, { timeout: 10_000, message: 'chibi in front of the Khách sạn door' })
    .toBeLessThan(2.5);
  expect((await village(page)).zoom).toBe(0.5);
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-201', 2);
});
