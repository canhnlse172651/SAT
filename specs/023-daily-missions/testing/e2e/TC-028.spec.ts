import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, newHv, openMap, preset } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-5.2] TC-028 "Xem nhiệm vụ" closes the box and opens "Nhiệm vụ hằng ngày"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await preset(page, ['topic@khach-san', 'temple', 'quiz-1'], undefined, false);
  await openMap(page, { keepBox: true });
  const box = page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' });
  await expect(box).toBeVisible({ timeout: 8000 });
  await box.getByRole('button', { name: 'Xem nhiệm vụ' }).click();
  await expect(box).toHaveCount(0);
  await expect(page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' })).toBeVisible();
  await evidence(page, 'TC-028', 1);
});
