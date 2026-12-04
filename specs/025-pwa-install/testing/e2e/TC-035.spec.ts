import { expect, test } from '@playwright/test';
import { DESKTOP, S02, S05, cacheContents, classWithSet, closeOpened, evidence, gvPage, hvPage, waitSw } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-6.1] TC-035 after S01, S02, S05, S10, S24, S26 the caches hold only program files (offline page + icon), no /api/… URL', async ({ browser }) => {
  test.setTimeout(150_000);
  const g = await gvPage(browser, { viewport: DESKTOP });
  const data = await classWithSet(g.page);
  const h = await hvPage(browser, {}, data.students[0]);
  // Đã đi qua S01, S02, S05, S10, S24, S26
  await h.page.goto('/hv');
  await expect(h.page).toHaveTitle(/Lớp của tôi/);
  await waitSw(h.page);
  await h.page.goto(S02(data.cls));
  await expect(h.page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  await h.page.goto(S05(data.cls, data.sets[0]!));
  await expect(h.page.getByRole('button', { name: 'Bắt đầu làm' })).toBeVisible();
  await h.page.goto('/hv/ho-so');
  await expect(h.page).toHaveTitle(/Hồ sơ/);
  await h.page.goto('/tu-hoc/cua-hang');
  await h.page.waitForTimeout(4000);
  await h.page.goto('/giai-tri');
  await h.page.waitForTimeout(5000);
  // 1. Liệt kê mọi bộ nhớ đệm
  const c = await cacheContents(h.page);
  console.log('TC-035 caches', JSON.stringify(c.entries));
  const urls = Object.values(c.entries).flat().map((u) => new URL(u).pathname);
  expect(urls.length).toBeGreaterThan(0);
  for (const u of urls) expect(u, `${u} is a program file`).toMatch(/^\/(offline\.(html|css|js)|icons\/[\w-]+\.png)$/);
  expect(urls.filter((u) => u.startsWith('/api/'))).toEqual([]);
  await evidence(h.page, 'TC-035', 1);
});
