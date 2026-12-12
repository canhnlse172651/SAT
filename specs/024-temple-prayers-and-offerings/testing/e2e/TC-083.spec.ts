import { expect, test } from '@playwright/test';
import { PRAYERS, closeOpened, evidence, hvOf, newWorkspace, prayApi } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-12.5] TC-083 the list cannot be loaded: the error line with "Thử lại", no "Tổng: 0" or empty table; after "Thử lại" the table shows', async ({ browser }) => {
  test.setTimeout(90_000);
  const g = await newWorkspace(browser);
  const hv = await hvOf(browser, g.page, 'Học viên Một');
  expect((await prayApi(hv.page, 'Cầu cho mẹ khỏe')).status).toBe(201);
  // Chặn GET /api/temple-prayers (500)
  const block = (route: import('@playwright/test').Route) =>
    route.request().method() === 'GET'
      ? route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: { code: 'INTERNAL', message: 'x', requestId: 'qa' } }) })
      : route.continue();
  await g.page.route('**/api/temple-prayers**', block);
  // 1. Mở T29
  await g.page.goto(PRAYERS);
  await expect(g.page.getByText('Không tải được danh sách lời cầu nguyện. Vui lòng thử lại.', { exact: true })).toBeVisible();
  await expect(g.page.getByRole('button', { name: 'Thử lại' })).toBeVisible();
  await expect(g.page.getByText(/Tổng: 0/)).toHaveCount(0);
  await expect(g.page.getByRole('table')).toHaveCount(0);
  await expect(g.page.getByText('Chưa có lời cầu nguyện nào', { exact: false })).toHaveCount(0);
  await evidence(g.page, 'TC-083', 1);
  // 2. Bỏ chặn, "Thử lại"
  await g.page.unroute('**/api/temple-prayers**', block);
  await g.page.getByRole('button', { name: 'Thử lại' }).click();
  await expect(g.page.getByRole('table')).toBeVisible();
  await expect(g.page.getByText('Tổng: 1 lời cầu nguyện', { exact: true })).toBeVisible();
  await expect(g.page.getByText('Cầu cho mẹ khỏe', { exact: true })).toBeVisible();
  await evidence(g.page, 'TC-083', 2);
});
