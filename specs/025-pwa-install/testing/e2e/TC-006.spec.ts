import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, newCtx } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-1.5] TC-006 manifest theme_color = brand red #c0362c, background_color = page cream #f6f3ec', async ({ browser }) => {
  const { page } = await newCtx(browser, { viewport: DESKTOP });
  await page.goto('/');
  // 1. Đọc manifest
  const m = await (await page.request.get('/manifest.webmanifest')).json();
  expect(m.theme_color).toBe('#c0362c');
  expect(m.background_color).toBe('#f6f3ec');
  // they are the design tokens of the page (--brand, --bg)
  const tokens = await page.evaluate(() => {
    const s = getComputedStyle(document.documentElement);
    return { brand: s.getPropertyValue('--brand').trim(), bg: s.getPropertyValue('--bg').trim() };
  });
  expect(tokens.brand.toLowerCase()).toBe('#c0362c');
  expect(tokens.bg.toLowerCase()).toBe('#f6f3ec');
});
