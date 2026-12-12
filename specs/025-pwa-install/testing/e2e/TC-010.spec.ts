import { expect, test } from '@playwright/test';
import { cart, closeOpened, evidence, headerButtons, hvPage } from './helpers';

test.afterEach(closeOpened);

// V26-105: no cart icon on the HV header — "Cài ứng dụng" is the rightmost button of the header.
test('[025:AC-2.2] TC-010 HV on "iPhone 13": "Cài ứng dụng" is the rightmost button of the HV header on S01 (no browser offer), no cart', async ({ browser }) => {
  const { page } = await hvPage(browser, { device: 'iphone' });
  // 1. Mở S01
  await page.goto('/hv');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  const head = page.getByRole('banner');
  const btn = head.getByRole('button', { name: 'Cài ứng dụng' });
  await expect(btn).toBeVisible();
  // 2. hộp bao của mọi nút trên thanh đầu
  const all = await headerButtons(page);
  console.log(JSON.stringify(all));
  const me = all.find((x) => x.name === 'Cài ứng dụng');
  expect(me, 'measured').toBeTruthy();
  for (const x of all) if (x !== me) expect(x.right, `"${x.name}" right edge`).toBeLessThanOrEqual(me!.right + 0.5);
  await expect(cart(page)).toHaveCount(0);
  await evidence(page, 'TC-010', 1);
});
