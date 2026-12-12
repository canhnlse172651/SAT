import { test, expect } from '@playwright/test';
import { api, call, evidence, getStudent, newGvPage, newStudent, seedGvPage } from './helpers';

test('[001:AC-16.2] TC-063 GV thao tác trên HV của workspace khác: cùng 404 như dữ liệu không tồn tại', async ({ browser }) => {
  // GV B with student X
  const b = await newGvPage(browser, 'Cô B Có HV X');
  const x = await newStudent(b.page, { name: 'Học Viên X', phone: '0900000001' });
  const xId = (await api(b.page, 'GET', '/api/students')).items.find((s: { email: string }) => s.email === x.email).id as string;
  const before = await getStudent(b.page, xId);

  const { ctx, page } = await seedGvPage(browser);
  // 1. GET, PATCH, lock, DELETE on X
  const answers = [
    await call(page, 'GET', `/api/students/${xId}`),
    await call(page, 'PATCH', `/api/students/${xId}`, { displayName: 'Đổi Tên Trộm', email: x.email }),
    await call(page, 'POST', `/api/students/${xId}/lock`),
    await call(page, 'DELETE', `/api/students/${xId}`),
  ];
  // 2. an id that does not exist
  const missing = 'ffffffffffffffffffffffff';
  const none = [
    await call(page, 'GET', `/api/students/${missing}`),
    await call(page, 'PATCH', `/api/students/${missing}`, { displayName: 'Không Có', email: 'khong-co@sat.dev' }),
    await call(page, 'POST', `/api/students/${missing}/lock`),
    await call(page, 'DELETE', `/api/students/${missing}`),
  ];
  for (const [k, r] of answers.entries()) {
    expect(r.status).toBe(404);
    expect(r.body.error.code).toBe('NOT_FOUND');
    expect(r.body.error.message).toBe(none[k]!.body.error.message);
    expect(none[k]!.status).toBe(404);
  }
  const after = await getStudent(b.page, xId);
  expect([after.displayName, after.status, after.phone]).toEqual([before.displayName, before.status, before.phone]);

  // 3. open /gv/hoc-vien/<id X> — D-REL-1 (T15 hidden) redirects it to T11 instead of A05
  await page.goto(`/gv/hoc-vien/${xId}`);
  await page.waitForLoadState('networkidle');
  await evidence(page, 'TC-063', 1);
  await expect(page.getByText('Không tìm thấy nội dung bạn yêu cầu.')).toBeVisible();
  await expect(page.getByRole('main')).not.toContainText('Học Viên X');
  await ctx.close();
  await b.ctx.close();
});
