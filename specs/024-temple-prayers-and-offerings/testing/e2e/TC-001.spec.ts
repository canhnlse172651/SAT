import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, newHv, openTemple } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-1.1] TC-001 S32 opens full window with its own top bar', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  // 1. Mở /giai-tri/chua
  await openTemple(page);
  // no tab bar, no HV header, no cart button
  await expect(page.getByRole('navigation', { name: 'Thanh tab' })).toHaveCount(0);
  await expect(page.locator('.hv-head, .hv-tabbar, .hv-brand')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Cửa hàng' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Cửa hàng' })).toHaveCount(0);
  // top bar: "Quay lại" top left, title, area, "Lời cầu nguyện của tôi" top right
  const back = page.getByRole('button', { name: 'Quay lại' });
  const mine = page.getByRole('button', { name: 'Lời cầu nguyện của tôi' });
  await expect(back).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Chùa · 寺庙 sìmiào' })).toBeVisible();
  await expect(page.locator('.temple-bar__area')).toHaveText('Chánh điện'); // V26-101: S32 opens in the main hall
  await expect(mine).toBeVisible();
  const b = (await back.boundingBox())!;
  const m = (await mine.boundingBox())!;
  expect(b.x).toBeLessThan(PHONE.width / 4);
  expect(b.y).toBeLessThan(80);
  expect(m.x + m.width).toBeGreaterThan(PHONE.width * 0.75);
  expect(m.y).toBeLessThan(80);
  // full window: S32 covers the whole viewport
  const s = (await page.locator('[data-screen="S32"]').boundingBox())!;
  expect(s).toEqual({ x: 0, y: 0, width: PHONE.width, height: PHONE.height });
  await evidence(page, 'TC-001', 1);
});
