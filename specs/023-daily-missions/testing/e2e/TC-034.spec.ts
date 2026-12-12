import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, openMap, openPanel, seedHv, today } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-6.1] TC-034 panel: title, "Hôm nay · {ngày}", "Đóng", rows Chủ đề / Hoạt động / Trò chơi, bonus row, "Làm mới sau …", the 300 xu note', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await seedHv(browser, 1, { viewport: DESKTOP });
  const t = await today(page);
  const [y, m, d] = t.day.split('-');
  await openMap(page);
  const panel = await openPanel(page);
  await expect(panel.getByRole('heading', { name: 'Nhiệm vụ hằng ngày' })).toBeVisible();
  await expect(panel.getByText(`Hôm nay · ${d}/${m}/${y}`, { exact: true })).toBeVisible();
  await expect(panel.getByRole('button', { name: 'Đóng' })).toBeVisible();
  const tiers = (await panel.locator('.mission-row:not(.mission-row--bonus) .mission-row__tier').allInnerTexts()).map((s) => s.trim().toLowerCase());
  expect(tiers).toEqual(['chủ đề', 'hoạt động', 'trò chơi']);
  await expect(panel.locator('.mission-row--bonus .mission-row__name')).toHaveText('Hoàn thành cả 3 nhiệm vụ');
  await expect(panel.locator('.missions-panel__refresh')).toContainText(/Làm mới sau /);
  await expect(panel.getByText('Xu từ nhiệm vụ không tính vào giới hạn 300 xu mỗi ngày của Chạy cùng chibi.', { exact: true })).toBeAttached();
  await panel.getByText('Xu từ nhiệm vụ không tính vào giới hạn 300 xu mỗi ngày của Chạy cùng chibi.').scrollIntoViewIfNeeded();
  await expect(panel.getByText('Xu từ nhiệm vụ không tính vào giới hạn 300 xu mỗi ngày của Chạy cùng chibi.')).toBeVisible();
  await evidence(page, 'TC-034', 1);
});
