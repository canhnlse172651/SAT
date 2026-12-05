import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openS25, samePerson, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-13.4] TC-086 Lựa chọn âm thanh lưu theo thiết bị: context 1 giữ bật sau tải lại, context 2 vẫn tắt', async () => {
  const h = await newHv({ balance: 100 });
  await openS25(h.page);
  await expect(stepChip(h.page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  const s1 = h.page.getByRole('button', { name: 'Âm thanh' });
  await s1.click();
  await expect(s1).toHaveAttribute('aria-pressed', 'true');
  await h.page.reload();
  await expect(stepChip(h.page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  await expect(h.page.getByRole('button', { name: 'Âm thanh' })).toHaveAttribute('aria-pressed', 'true');
  await evidence(h.page, 'TC-086', 1);
  const two = await samePerson(h.ctx);
  await openS25(two.page);
  await expect(stepChip(two.page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  await expect(two.page.getByRole('button', { name: 'Âm thanh' })).toHaveAttribute('aria-pressed', 'false');
  await evidence(two.page, 'TC-086', 2);
});
