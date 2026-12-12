import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, newHv, openS25, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-2.2] TC-011 "Tiếp" ở bước 1 – 7 hiện bước kế tiếp', async () => {
  const { page } = await newHv();
  await openS25(page);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  for (let i = 1; i <= 7; i++) {
    await btn(page, 'Tiếp').click();
    await expect(stepChip(page)).toHaveText(`Thể lệ · Bước ${i + 1}/8`);
  }
  await evidence(page, 'TC-011', 1);
});
