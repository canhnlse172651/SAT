import { expect, test } from '@playwright/test';
import { apiStatus, betInput, btn, closeOpened, confirmDialog, evidence, newHv, samePerson, setWallet, toBet } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-4.4] TC-028 Số dư giảm khi hộp xác nhận đang mở → "Bạn không đủ xu để đặt cược này.", số dư 200 xu', async () => {
  const h = await newHv({ balance: 300 });
  const tab2 = await samePerson(h.ctx, { sameContext: true });
  await tab2.page.goto('/tu-hoc/cua-hang');
  await toBet(h.page);
  await betInput(h.page).fill('300');
  await btn(h.page, 'Đặt cược').click();
  await expect(confirmDialog(h.page)).toBeVisible();
  await setWallet(tab2.page, 200);
  await h.page.bringToFront();
  await confirmDialog(h.page).getByRole('button', { name: 'Xác nhận cược' }).click();
  await expect(h.page.getByText('Bạn không đủ xu để đặt cược này.')).toBeVisible({ timeout: 15_000 });
  await expect(h.page.getByText('Câu 1/20')).toHaveCount(0);
  expect(await apiStatus(h.page)).toBe(false);
  await expect(h.page.getByText('Số dư: 200 xu', { exact: true })).toBeVisible({ timeout: 10_000 });
  await evidence(h.page, 'TC-028', 1);
});
