import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, enterHall, evidence, newHv, openTemple, panelButtons, panelLine } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-5.4] TC-030 the bottom panel in "Chánh điện" while not seated', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await openTemple(page);
  await enterHall(page);
  // 1. Xem bảng dưới
  expect(await panelLine(page)).toBe('Chạm một bồ đoàn trống để ngồi xuống lạy Phật.');
  expect(await panelButtons(page)).toEqual(['Ngồi vào bồ đoàn', 'Ra sân chùa']);
  await expect(page.getByRole('button', { name: 'Ngồi vào bồ đoàn' })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Ra sân chùa' })).toBeEnabled();
  await evidence(page, 'TC-030', 1);
});
