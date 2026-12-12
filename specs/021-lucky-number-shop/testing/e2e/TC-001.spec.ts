import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, closeOpened, evidence, newHv, openLucky, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-1.1] TC-001 S28 full window: title, "Quay lại", "Số dư: 1.250 xu", "Lịch sử quay số", "Cách chơi"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await wallet(page, 1250);
  for (const vp of [PHONE, DESKTOP]) {
    await page.setViewportSize(vp);
    await openLucky(page);
    // no HV shell: tab bar, sidebar, HV header, cart button "Cửa hàng"
    await expect(page.getByRole('navigation')).toHaveCount(0);
    await expect(page.getByRole('link', { name: /Cửa hàng$/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Cửa hàng$/ })).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1, name: 'Cửa hàng số may mắn' })).toBeVisible();
    const back = (await page.getByRole('button', { name: 'Quay lại' }).boundingBox())!;
    expect(back.x).toBeLessThan(vp.width * 0.25);
    expect(back.y).toBeLessThan(80);
    const bal = page.getByText('Số dư: 1.250 xu', { exact: true });
    await expect(bal).toBeVisible();
    const b = (await bal.boundingBox())!;
    expect(b.x + b.width).toBeGreaterThan(vp.width * 0.7);
    expect(b.y).toBeLessThan(80);
    await expect(page.getByRole('button', { name: 'Lịch sử quay số' })).toBeAttached();
    await expect(page.getByRole('button', { name: 'Cách chơi' })).toBeAttached();
    await evidence(page, 'TC-001', vp.width);
  }
});
