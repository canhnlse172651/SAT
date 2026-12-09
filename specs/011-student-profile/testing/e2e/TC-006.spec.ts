import { expect, test } from '@playwright/test';
import { LOAD_ERROR, S10, call, closeAll, curriculum, deadline, evidence, hvPage, newClass, newGv, rowText, student } from './part-a';

test.afterEach(closeAll);

test('[011:AC-1.6] [011:AC-3.4] TC-006 S10 load error + "Thử lại"; standings error keeps the classes and progress', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const cur = await curriculum(gv.page, [2]);
  const k12 = await newClass(gv.page, cur.id, [hv1.id], 'TC-006 HSK1-K12', -1);
  await deadline(gv.page, k12.id, cur.sets[0]![0]!);
  await deadline(gv.page, k12.id, cur.sets[0]![1]!);
  const { page } = await hvPage(browser, hv1.id);
  const s10 = page.locator('[data-screen="S10"]');

  // 1. GET /api/me/profile answers 500
  await page.route('**/api/me/profile', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":{"code":"INTERNAL","message":"x","requestId":"qa"}}' }));
  await page.goto(S10);
  await expect(s10.getByText(LOAD_ERROR, { exact: true })).toBeVisible();
  await expect(s10.getByRole('button', { name: 'Thử lại' })).toBeVisible();
  // no empty values or zeros in place of data
  await expect(s10.getByRole('region', { name: 'Thông tin cá nhân' })).toHaveCount(0);
  await expect(s10.getByRole('region', { name: 'Lớp đang học' })).toHaveCount(0);
  const errText = (await s10.innerText()).replace(/\s+/g, ' ');
  expect(errText, 'no 0 shown').not.toMatch(/\b0\b|0%|Chưa có/);
  await evidence(page, 'TC-006', 1);

  // 2. unblock, "Thử lại"
  await page.unroute('**/api/me/profile');
  await s10.getByRole('button', { name: 'Thử lại' }).click();
  await expect(s10.getByRole('heading', { level: 1 })).toHaveText('Học viên Một');
  await expect(s10.getByRole('region', { name: 'Thông tin cá nhân' })).toBeVisible();
  await expect(s10.getByRole('region', { name: 'Lớp đang học' })).toBeVisible();
  await evidence(page, 'TC-006', 2);

  // 3. next opening: only the standings fail (dev fault switch, off again right after)
  try {
    expect((await call(page, 'POST', '/api/dev/profile/faults', { standings: true })).status).toBe(204);
    await page.goto(S10);
    await expect(s10.getByRole('link', { name: 'TC-006 HSK1-K12', exact: true })).toBeVisible();
    const row = await rowText(page, 'TC-006 HSK1-K12');
    expect(row).toContain('0%');
    expect(row).toContain('Bộ bài tập 0/2');
    expect(row).toContain('Chưa tải được xếp hạng');
    expect(row).not.toMatch(/điểm|Hạng \d|Chưa có hạng/);
    const s10row = page.locator('li.pf-class', { has: page.getByRole('link', { name: 'TC-006 HSK1-K12', exact: true }) });
    await expect(s10row.getByRole('button', { name: 'Thử lại' })).toBeVisible();
    await evidence(page, 'TC-006', 3);
  } finally {
    await call(page, 'POST', '/api/dev/profile/faults', { standings: false });
  }
});
