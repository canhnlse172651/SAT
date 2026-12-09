import { expect, test } from '@playwright/test';
import { cart, closeOpened, evidence, headerButtons, hvPage, installButton, offerInstall } from './helpers';

test.afterEach(closeOpened);

// V26-105: no cart icon on the HV header any more — "Cài ứng dụng" is the rightmost button of the header.
test('[025:AC-2.2] TC-009 HV with an install offer: "Cài ứng dụng" is the rightmost button of the HV header on S01, S07, S10 at 390 and 1280 px, no cart, tooltip', async ({ browser }) => {
  const { page } = await hvPage(browser);
  // 1. Mở S01
  await page.goto('/hv');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  // 2. Phát lời mời cài
  await offerInstall(page);
  const seen: Record<string, unknown> = {};
  const check = async (n: string) => {
    const head = page.getByRole('banner');
    const btn = head.getByRole('button', { name: 'Cài ứng dụng' });
    await expect(btn).toBeVisible();
    await expect(btn).toHaveAttribute('title', 'Cài ứng dụng');
    await expect(btn.locator('svg[data-icon="download"]')).toHaveCount(1);
    // 4. hộp bao của mọi nút trên thanh đầu
    const all = await headerButtons(page);
    seen[n] = all.map((x) => `${x.name} ${Math.round(x.left)}–${Math.round(x.right)}`);
    const me = all.find((x) => x.name === 'Cài ứng dụng');
    expect(me, 'measured').toBeTruthy();
    for (const x of all) if (x !== me) expect(x.right, `"${x.name}" right edge vs "Cài ứng dụng" (${n})`).toBeLessThanOrEqual(me!.right + 0.5);
    // the header has no cart icon / "Cửa hàng"
    await expect(cart(page)).toHaveCount(0);
    expect(all.filter((x) => /Cửa hàng/.test(x.name))).toEqual([]);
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
  await page.getByRole('link', { name: 'Bài thi' }).first().click();
  await expect(page).toHaveURL(/\/hv\/bai-thi$/);
  await check('S07-1280');
  await page.getByRole('link', { name: 'Lớp của tôi' }).first().click();
  await expect(page).toHaveURL(/\/hv$/);
  await check('S01-1280');
  console.log(JSON.stringify(seen));
  // rê chuột: the tooltip is the button's title "Cài ứng dụng"
  await installButton(page).hover();
  await expect(installButton(page)).toHaveAttribute('title', 'Cài ứng dụng');
});
