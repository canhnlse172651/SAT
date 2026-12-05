import { expect, test } from '@playwright/test';
import { PHONE, balanceOf, closeOpened, evidence, newHv, openMap, openPanel, preset, row, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-10.3] TC-051 claim cannot reach the system: "Chưa nhận được thưởng. Vui lòng thử lại.", the row stays "Hoàn thành" + "Nhận thưởng"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await wallet(page, 100, 0);
  await preset(page, ['topic@khach-san', 'temple', 'run-1'], [0, 0, 1]);
  await openMap(page);
  const panel = await openPanel(page);
  await page.route('**/api/missions/claims', (r) => r.abort());
  await row(page, 'run-1').getByRole('button', { name: 'Nhận thưởng' }).click();
  await expect(panel.locator('.missions-panel__line')).toHaveText('Chưa nhận được thưởng. Vui lòng thử lại.');
  await expect(row(page, 'run-1').locator('.mission-row__state')).toHaveText('Hoàn thành');
  await expect(row(page, 'run-1').getByRole('button', { name: 'Nhận thưởng' })).toBeEnabled();
  expect(await balanceOf(page)).toBe(100);
  await expect(page.getByText('100 xu', { exact: true }).first()).toBeVisible();
  await evidence(page, 'TC-051', 1);
});
