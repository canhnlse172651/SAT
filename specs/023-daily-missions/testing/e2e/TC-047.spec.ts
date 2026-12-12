import { expect, test } from '@playwright/test';
import { PHONE, badge, closeOpened, evidence, newHv, openMap, openPanel, preset, row, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-9.3] TC-047 "Nhận thưởng" of the bonus: "+50 xu đã được cộng vào ví.", "Đã nhận", 150 xu, badge "3"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await wallet(page, 100, 0);
  await preset(page, ['topic@sieu-thi-cho', 'temple', 'run-1'], [3, 2, 1]);
  await openMap(page);
  const panel = await openPanel(page);
  await row(page, 'bonus').getByRole('button', { name: 'Nhận thưởng' }).click();
  await expect(panel.locator('.missions-panel__line')).toHaveText('+50 xu đã được cộng vào ví.');
  await expect(row(page, 'bonus').locator('.mission-row__state')).toHaveText('Đã nhận');
  await expect(page.getByText('150 xu', { exact: true }).first()).toBeVisible();
  await expect(badge(page)).toHaveText('3');
  await evidence(page, 'TC-047', 1);
});
