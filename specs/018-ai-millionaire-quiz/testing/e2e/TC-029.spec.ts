import { expect, test } from '@playwright/test';
import { balanceOf, betInput, btn, closeOpened, confirmDialog, evidence, levelSelect, makeWords, newHv, toBet, words } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-4.5] TC-029 Cấp HSK hết đủ từ khi hộp xác nhận đang mở → thông báo, không trừ xu, ô cấp cập nhật', async () => {
  const h = await newHv({ balance: 100 });
  await words(h.gvPage, makeWords(4, 20, { tag: 'd' }), false);
  await toBet(h.page);
  await levelSelect(h.page).selectOption('4');
  await betInput(h.page).fill('10');
  await btn(h.page, 'Đặt cược').click();
  await expect(confirmDialog(h.page)).toBeVisible();
  // the GV's library changes: HSK 4 keeps 19 words
  await api30(h.gvPage);
  await words(h.gvPage, makeWords(4, 19, { tag: 'd' }), false);
  await confirmDialog(h.page).getByRole('button', { name: 'Xác nhận cược' }).click();
  await expect(h.page.getByText('Cấp HSK này không còn đủ từ vựng để chơi. Hãy chọn cấp khác.')).toBeVisible({ timeout: 15_000 });
  await expect(h.page.getByText('Số dư: 100 xu', { exact: true })).toBeVisible();
  expect(await balanceOf(h.page)).toBe(100);
  await expect(levelSelect(h.page).locator('option[value="4"]')).toHaveText(/Chưa đủ từ/);
  await evidence(h.page, 'TC-029', 1);
});

async function api30(gvPage: import('@playwright/test').Page) {
  const { voc30 } = await import('./helpers');
  await voc30(gvPage);
}
