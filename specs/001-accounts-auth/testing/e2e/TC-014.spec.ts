import { test, expect } from '@playwright/test';
import { advanceClock, clearThrottles, evidence, HV_VIEW, MIN, resetClock, SEED_HV_PASSWORD, signIn } from './helpers';

test.use({ viewport: HV_VIEW });

const WRONG = 'Email hoặc mật khẩu không đúng.';
const LOCKED = 'Bạn đã nhập sai quá 5 lần. Vui lòng thử lại sau 15 phút.';

test('[001:AC-4.1] [001:AC-4.2] TC-014 5 lần sai → tạm khóa 15 phút theo e-mail, không kéo dài, hết hạn thì vào được', async ({ page }) => {
  await page.goto('/dang-nhap');
  await clearThrottles(page);
  try {
    for (let k = 1; k <= 5; k++) {
      await signIn(page, 'hv2@sat.dev', `SaiMatKhau${k}`);
      await expect(page.getByText(k < 5 ? WRONG : LOCKED)).toBeVisible();
      if (k < 5) await expect(page.getByText(LOCKED)).toHaveCount(0);
    }
    await evidence(page, 'TC-014', 1);
    // 2. right password while locked
    await signIn(page, 'hv2@sat.dev', SEED_HV_PASSWORD);
    await expect(page.getByText(LOCKED)).toBeVisible();
    await expect(page).toHaveURL(/\/dang-nhap/);
    // 3. 14 minutes later
    await advanceClock(page, 14 * MIN);
    await signIn(page, 'hv2@sat.dev', SEED_HV_PASSWORD);
    await expect(page.getByText(LOCKED)).toBeVisible();
    await expect(page).toHaveURL(/\/dang-nhap/);
    await evidence(page, 'TC-014', 2);
    // 4. one more minute (15 after the 5th failure; the attempts while locked did not extend it)
    await advanceClock(page, 1 * MIN);
    await signIn(page, 'hv2@sat.dev', SEED_HV_PASSWORD);
    await expect(page).toHaveURL(/\/hv$/, { timeout: 15_000 });
    await evidence(page, 'TC-014', 3);
  } finally {
    await resetClock(page);
    await clearThrottles(page);
  }
});
