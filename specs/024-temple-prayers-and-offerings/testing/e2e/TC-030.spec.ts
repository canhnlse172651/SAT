import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, inHall, evidence, newHv, openTemple, panelButtons, panelLine } from './helpers';

test.afterEach(closeOpened);

// V26-101 (2026-12-08): S32 opens inside the hall; AC-5.4 dropped "Ra sân chùa".
test('[024:AC-5.4] TC-030 the bottom panel in "Chánh điện" while not seated', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await openTemple(page);
  await inHall(page);
  // 1. Xem bảng dưới
  expect(await panelLine(page)).toBe('Chạm một bồ đoàn trống để ngồi xuống lạy Phật.');
  // V26-101: exactly one button "Ngồi vào bồ đoàn"; no "Ra sân chùa", "Vào chánh điện"
  expect(await panelButtons(page)).toEqual(['Ngồi vào bồ đoàn']);
  await expect(page.getByRole('button', { name: 'Ngồi vào bồ đoàn' })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Ra sân chùa' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Vào chánh điện' })).toHaveCount(0);
  await evidence(page, 'TC-030', 1);
});
