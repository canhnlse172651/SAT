import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, newHv, openS25, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-2.5] TC-014 Bước 1 không có "Trước"; "Trước" ở bước 4 về "Bước 3/8"', async () => {
  const { page } = await newHv();
  await openS25(page);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  await expect(btn(page, 'Trước')).toHaveCount(0);
  for (let i = 0; i < 3; i++) await btn(page, 'Tiếp').click();
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 4/8');
  await btn(page, 'Trước').click();
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 3/8');
  await evidence(page, 'TC-014', 1);
});
