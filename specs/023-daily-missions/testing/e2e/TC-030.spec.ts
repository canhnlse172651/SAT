import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, missionsButton, newHv, openMap, preset, sameHvOtherDevice } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-5.4] TC-030 once closed, the box does not come back that day — after a reload or on a second browser', async ({ browser }) => {
  test.setTimeout(120_000);
  const a = await newHv(browser, { viewport: PHONE });
  await preset(a.page, ['topic@khach-san', 'temple', 'quiz-1'], undefined, false);
  await openMap(a.page, { keepBox: true });
  const box = a.page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' });
  await expect(box).toBeVisible({ timeout: 8000 });
  await box.getByRole('button', { name: 'Để sau' }).click();
  await expect(box).toHaveCount(0);
  // 1. reload
  await a.page.reload();
  await expect(missionsButton(a.page)).toBeVisible({ timeout: 30_000 });
  await a.page.waitForTimeout(6000);
  await expect(a.page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' })).toHaveCount(0);
  // 2. a second browser
  const b = await sameHvOtherDevice(browser, a.ctx, { viewport: PHONE });
  await b.page.goto('/giai-tri');
  await expect(missionsButton(b.page)).toBeVisible({ timeout: 30_000 });
  await b.page.waitForTimeout(6000);
  await expect(b.page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' })).toHaveCount(0);
  await evidence(b.page, 'TC-030', 1);
});
