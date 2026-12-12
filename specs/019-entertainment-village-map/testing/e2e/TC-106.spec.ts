/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { ERROR_BODY, ERROR_TITLE, HD, PHONE, QUIZ, closeExtra, closeOpened, error3d, evidence, expectError3d, newHv, voc30 } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-11.9] TC-106 the 3D error screen: focus on its title, its line announced, "Về trang chủ" opens S01', async ({ browser }) => {
  test.setTimeout(180_000);
  for (const vp of [PHONE, HD]) {
    const { ctx, page } = await newHv(browser, { viewport: vp, noWebGL: true });
    await voc30(page);
    // 1. S26: focus + role of the error line
    await page.goto('/giai-tri');
    await expectError3d(page);
    const title = error3d(page).getByRole('heading', { name: ERROR_TITLE });
    await expect(title).toBeFocused();
    await expect(error3d(page).getByRole('alert')).toHaveText(ERROR_BODY);
    const snap = await page.locator('body').ariaSnapshot();
    expect(snap).toContain(`heading "${ERROR_TITLE}"`);
    expect(snap).toMatch(/alert: .*Thiết bị hoặc kết nối mạng/);
    await evidence(page, 'TC-106', `${vp.width}-s26`);
    // 2. "Về trang chủ" → S01
    await error3d(page).getByRole('button', { name: 'Về trang chủ' }).click();
    await expect(page).toHaveURL(/\/hv$/);
    // 3. straight to /giai-tri/ai-la-trieu-phu: same; Tab to "Về trang chủ", Enter
    await page.goto(QUIZ);
    await expectError3d(page);
    await expect(error3d(page).getByRole('heading', { name: ERROR_TITLE })).toBeFocused();
    await expect(error3d(page).getByRole('alert')).toHaveText(ERROR_BODY);
    const home = error3d(page).getByRole('button', { name: 'Về trang chủ' });
    for (let k = 0; k < 10 && !(await home.evaluate((e) => e === document.activeElement)); k++) await page.keyboard.press('Tab');
    await expect(home).toBeFocused();
    await evidence(page, 'TC-106', `${vp.width}-s27`);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/hv$/);
    await ctx.close();
  }
});
