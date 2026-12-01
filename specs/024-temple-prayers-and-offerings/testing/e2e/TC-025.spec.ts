import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, newHv, openTemple, panelButtons, panelLine } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-4.5] TC-025 the bottom panel in "Sân chùa"', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await openTemple(page);
  // 1. Xem bảng dưới
  expect(await panelLine(page)).toBe('Vào chánh điện để lạy Phật, cầu nguyện và cúng dường.');
  expect(await panelButtons(page)).toEqual(['Vào chánh điện']);
  await expect(page.getByRole('button', { name: 'Vào chánh điện' })).toBeVisible();
  await evidence(page, 'TC-025', 1);
});
