import { expect, test } from '@playwright/test';
import { cart, closeOpened, evidence, hvPage, installButton, offerInstall } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-2.2] TC-009 HV with an install offer: "Cài ứng dụng" in the header right left of the cart on S01, S07, S10 at 390 and 1280 px, tooltip', async ({ browser }) => {
  const { page } = await hvPage(browser);
  // 1. Mở S01
  await page.goto('/hv');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  // 2. Phát lời mời cài
  await offerInstall(page);
  const check = async (n: string) => {
    const head = page.getByRole('banner');
    const btn = head.getByRole('button', { name: 'Cài ứng dụng' });
    await expect(btn).toBeVisible();
    await expect(btn).toHaveAttribute('title', 'Cài ứng dụng');
    await expect(btn.locator('svg[data-icon="download"]')).toHaveCount(1);
    const b = (await btn.boundingBox())!;
    const c = (await head.getByRole('link', { name: 'Cửa hàng' }).boundingBox())!;
    expect(b.x + b.width, 'left of the cart').toBeLessThanOrEqual(c.x + 0.5);
    expect(c.x - (b.x + b.width), 'right next to the cart').toBeLessThanOrEqual(24);
    // nothing between the button and the cart
    const next = await btn.evaluate((el) => (el.nextElementSibling as HTMLElement | null)?.getAttribute('aria-label'));
    expect(next).toBe('Cửa hàng');
    expect(Math.abs(b.y + b.height / 2 - (c.y + c.height / 2)), 'same row').toBeLessThan(4);
    await evidence(page, 'TC-009', n);
  };
  await check('S01');
  // 3. Mở S07, S10; đổi sang 1280 px
  const tabs = page.getByRole('navigation', { name: 'Thanh tab' });
  await tabs.getByRole('link', { name: 'Bài thi' }).click();
  await expect(page).toHaveURL(/\/hv\/bai-thi$/);
  await check('S07');
  await tabs.getByRole('link', { name: 'Tài khoản' }).click();
  await expect(page).toHaveURL(/\/hv\/ho-so$/);
  await check('S10');
  await page.setViewportSize({ width: 1280, height: 800 });
  await check('S10-1280');
  await page.getByRole('link', { name: 'Lớp của tôi' }).first().click();
  await expect(page).toHaveURL(/\/hv$/);
  await check('S01-1280');
  // rê chuột: the tooltip is the button's title "Cài ứng dụng"
  await installButton(page).hover();
  await expect(installButton(page)).toHaveAttribute('title', 'Cài ứng dụng');
  await expect(cart(page)).toBeVisible();
});
