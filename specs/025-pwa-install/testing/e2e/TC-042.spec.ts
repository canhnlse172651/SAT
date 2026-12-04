import { expect, test } from '@playwright/test';
import { closeOpened, evidence, hvPage, runningEntry, serveNewRelease, waitSw } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-7.1] TC-042 worker active, a new release on the server: the next reload of S01 with network runs the new release\'s files', async ({ browser }) => {
  const { ctx, page } = await hvPage(browser);
  await page.goto('/hv');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  await waitSw(page);
  // 1. Ghi phiên bản đang chạy (tên tệp index-*.js)
  const before = await runningEntry(page);
  expect(before).toMatch(/^\/assets\/index-[\w-]{8}\.js$/);
  // 2. Bản mới trên máy chủ
  const rel = await serveNewRelease(ctx, { renameInChunks: true });
  const loaded: string[] = [];
  page.on('request', (r) => loaded.push(new URL(r.url()).pathname));
  // 3. Tải lại S01 có mạng
  await page.reload();
  await expect(page).toHaveTitle(/Lớp của tôi/);
  expect(await runningEntry(page)).toBe('/assets/index-QAREL2xx.js');
  expect(await page.evaluate(() => (window as any).__satRelease)).toBe('new');
  expect(rel.oldEntry()).toBe(before);
  expect(loaded).toContain('/assets/index-QAREL2xx.js');
  expect(loaded, 'the old entry file is not run').not.toContain(before);
  await expect(page.getByRole('navigation', { name: 'Thanh tab' })).toBeVisible();
  await evidence(page, 'TC-042', 1);
});
