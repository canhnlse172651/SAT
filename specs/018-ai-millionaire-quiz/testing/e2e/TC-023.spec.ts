import { expect, test } from '@playwright/test';
import { betInput, btn, closeOpened, evidence, newHv, toBet, words } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-3.7] TC-023 Kho rỗng: ô và "Đặt cược" tắt, "Kho tự học chưa có đủ từ vựng…"', async () => {
  const h = await newHv({ vocab: false, balance: 100 });
  await words(h.gvPage, [], true);
  await toBet(h.page);
  await expect(betInput(h.page)).toBeDisabled();
  await expect(btn(h.page, 'Đặt cược')).toBeDisabled();
  await expect(h.page.getByText('Kho tự học chưa có đủ từ vựng để chơi AI là triệu phú. Hãy quay lại sau.', { exact: true })).toBeVisible();
  await evidence(h.page, 'TC-023', 1);
});
