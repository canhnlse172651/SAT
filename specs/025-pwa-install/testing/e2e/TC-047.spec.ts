import { expect, test } from '@playwright/test';
import { closeOpened, evidence, hvPage, standaloneScript } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-8.2] TC-047 signed in in one page, the installed app opened in a second page of the same browser: S01 without A01 (same session cookie)', async ({ browser }) => {
  // Đăng nhập trong một trang
  const { ctx, page } = await hvPage(browser);
  await page.goto('/hv');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  // giả lập ứng dụng đã cài ở trang thứ hai cùng context
  await ctx.addInitScript(standaloneScript);
  const app = await ctx.newPage();
  const visited: string[] = [];
  app.on('framenavigated', (f) => {
    if (f === app.mainFrame()) visited.push(new URL(f.url()).pathname);
  });
  // 1. Mở / ở trang thứ hai
  await app.goto('/');
  await expect(app).toHaveURL(/\/hv$/);
  await expect(app).toHaveTitle(/Lớp của tôi/);
  expect(await app.evaluate(() => matchMedia('(display-mode: standalone)').matches)).toBe(true);
  expect(visited).not.toContain('/dang-nhap');
  await evidence(app, 'TC-047', 1);
});
