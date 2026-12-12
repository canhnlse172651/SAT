/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, PHONE, closeExtra, closeOpened, error3d, evidence, expectError3d, newHv, setBalance } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-11.7] TC-051 no WebGL: S26 keeps its top bar, the map area is the 3D error screen', async ({ browser }) => {
  test.setTimeout(180_000);
  for (const vp of [PHONE, HD]) {
    const { ctx, page } = await newHv(browser, { viewport: vp, noWebGL: true });
    await setBalance(page, 500);
    // watch for the page loading screen from the very first frame
    await page.addInitScript(() => {
      (window as any).__sawLoading = false;
      const obs = new MutationObserver(() => {
        if (document.querySelector('.village-loading[data-loading="page"]')) (window as any).__sawLoading = true;
      });
      document.addEventListener('DOMContentLoaded', () => obs.observe(document.body, { childList: true, subtree: true }));
    });
    // 1. from S01 choose "Giải trí"
    await page.goto('/hv');
    const nav = vp === PHONE ? page.getByRole('navigation', { name: 'Thanh tab' }) : page.getByRole('navigation').first();
    await nav.getByRole('link', { name: 'Giải trí' }).click();
    await expect(page).toHaveURL(/\/giai-tri$/);
    // 2. read the page
    await expectError3d(page);
    expect(await page.evaluate(() => (window as any).__sawLoading)).toBe(false);
    await expect(page.getByText('Đang tải Giải trí…')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Quay lại' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: 'Giải trí' })).toBeVisible();
    await expect(page.locator('.village-bar__balance')).toHaveText('500 xu');
    await expect(page.getByRole('button', { name: 'Lịch sử xu' })).toBeVisible();
    for (const sel of ['.village-card', '.village-label', '.village-map__canvas', '[data-village]'])
      await expect(page.locator(sel), sel).toHaveCount(0);
    for (const name of ['Phóng to', 'Thu nhỏ', 'Về nhân vật', 'Thử lại'])
      await expect(page.getByRole('button', { name, exact: true }), name).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Chỉ đường', exact: true })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Nhiệm vụ/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Kênh chung/ })).toHaveCount(0);
    await expect(page.getByText(/Đang online/)).toHaveCount(0);
    await evidence(page, 'TC-051', vp === PHONE ? '390' : '1280');
    // 3. "Lịch sử xu" opens and closes
    await page.getByRole('button', { name: 'Lịch sử xu' }).click();
    const dlg = page.getByRole('dialog');
    await expect(dlg).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dlg).toHaveCount(0);
    // 4. no automatic retry within 5 s
    const html0 = await error3d(page).innerHTML();
    await page.waitForTimeout(5000);
    await expect(error3d(page)).toBeVisible();
    expect(await error3d(page).innerHTML()).toBe(html0);
    await expect(page.getByText('Đang tải Giải trí…')).toHaveCount(0);
    // 5. "Quay lại" → S01
    await page.getByRole('button', { name: 'Quay lại' }).click();
    await expect(page).toHaveURL(/\/hv$/);
    await ctx.close();
  }
});
