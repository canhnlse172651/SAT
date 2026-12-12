import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, newCtx } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-1.3] TC-004 manifest display "standalone", start_url "/", scope "/"', async ({ browser }) => {
  const { page } = await newCtx(browser, { viewport: DESKTOP });
  await page.goto('/');
  // 1. Đọc manifest
  const m = await (await page.request.get('/manifest.webmanifest')).json();
  expect(m.display).toBe('standalone');
  expect(m.start_url).toBe('/');
  expect(m.scope).toBe('/');
});
