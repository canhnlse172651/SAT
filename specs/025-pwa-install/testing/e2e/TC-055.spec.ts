import { expect, test } from '@playwright/test';
import { DESKTOP, T21, closeOpened, evidence, fullCourse, gvPage } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-8.6] TC-055 installed app, GV on T21: a link to another site opens in a new window / tab outside the app; SAT keeps its screen', async ({ browser }) => {
  test.setTimeout(90_000);
  const { ctx, page } = await gvPage(browser, { viewport: DESKTOP, installed: true });
  // một bài có liên kết ngoài
  const d = await fullCourse(page, '<p>Đọc thêm: <a href="https://example.com/tai-lieu">Tài liệu ngoài</a></p>');
  await ctx.route('https://example.com/**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Ngoài SAT</title>ok' }));
  await page.goto(T21(d.cur, d.les));
  const link = page.getByRole('link', { name: 'Tài liệu ngoài' });
  await expect(link).toBeVisible();
  const url = page.url();
  // 1. Chọn liên kết tới trang khác SAT
  const popup = ctx.waitForEvent('page', { timeout: 5000 });
  await link.click();
  const outside = await popup;
  await outside.waitForLoadState();
  expect(outside.url()).toBe('https://example.com/tai-lieu');
  // SAT stays on T21
  await page.waitForTimeout(500);
  expect(page.url()).toBe(url);
  await expect(link).toBeVisible();
  await evidence(page, 'TC-055', 1);
});
