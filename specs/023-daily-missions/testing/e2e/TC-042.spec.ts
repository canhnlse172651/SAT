import { expect, test } from '@playwright/test';
import { DESKTOP, badge, closeOpened, evidence, newHv, openMap, openPanel, preset, row, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-8.1] TC-042 "Nhận thưởng" of "Chơi 1 lượt Chạy cùng chibi": "+30 xu đã được cộng vào ví.", "Đã nhận", 130 xu in the corner, badge updated', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await wallet(page, 100, 0);
  await preset(page, ['topic@khach-san', 'temple', 'run-1'], [0, 0, 1]);
  await openMap(page);
  await expect(badge(page)).toHaveAttribute('data-badge', '1');
  const panel = await openPanel(page);
  await row(page, 'run-1').getByRole('button', { name: 'Nhận thưởng' }).click();
  await expect(panel.locator('.missions-panel__line')).toHaveText('+30 xu đã được cộng vào ví.');
  await expect(row(page, 'run-1').locator('.mission-row__state')).toHaveText('Đã nhận');
  await expect(page.getByText('130 xu', { exact: true }).first()).toBeVisible();
  await expect(badge(page)).toHaveAttribute('data-badge', 'dot');
  await evidence(page, 'TC-042', 1);
});
