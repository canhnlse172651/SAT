import { expect, test } from '@playwright/test';
import { closeOpened, evidence, historyBox, hvOf, newWorkspace, openLucky } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-12.6] TC-059 a workspace without a finished draw: "Chưa có lần quay số nào."', async ({ browser }) => {
  test.setTimeout(60_000);
  const b = await newWorkspace(browser);
  const hb = await hvOf(browser, b.page);
  await openLucky(hb.page);
  await hb.page.getByRole('button', { name: 'Lịch sử quay số' }).click();
  await expect(historyBox(hb.page).getByText('Chưa có lần quay số nào.', { exact: true })).toBeVisible({ timeout: 10_000 });
  await evidence(hb.page, 'TC-059');
});
