import { expect, test } from '@playwright/test';
import { DESKTOP, api, classWithSet, closeOpened, evidence, gvPage, hvPage, waitSw } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-6.2] TC-036 S01 shown with data, then the class request answers 500: S01 shows its error state, never the old class list', async ({ browser }) => {
  test.setTimeout(90_000);
  const g = await gvPage(browser, { viewport: DESKTOP });
  const data = await classWithSet(g.page);
  const className = (await api<{ name: string }>(g.page, 'GET', `/api/classes/${data.cls}`)).name;
  const h = await hvPage(browser, {}, data.students[0]);
  // Đã mở S01 có dữ liệu
  await h.page.goto('/hv');
  await expect(h.page.getByText(className).first()).toBeVisible();
  await waitSw(h.page);
  // 1. Chặn GET /api/my-classes (S01's class list request) → 500
  await h.page.route('**/api/my-classes', (route) =>
    route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: { code: 'INTERNAL', message: 'x', requestId: 'qa' } }) }),
  );
  // 2. Tải lại S01
  await h.page.reload();
  await expect(h.page.getByText('Không tải được lớp của bạn.')).toBeVisible();
  await expect(h.page.getByText(className)).toHaveCount(0);
  await evidence(h.page, 'TC-036', 1);
});
