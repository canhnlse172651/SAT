import { test, expect } from '@playwright/test';
import { call, devSession, evidence, freshEmail, HV_VIEW, seedGvPage, api } from './helpers';

test.use({ viewport: HV_VIEW });

test('[001:AC-16.3] [001:AC-20.10] TC-064 HV mở màn hình / API của GV: về S01, API 404', async ({ page, browser }) => {
  await devSession(page, { role: 'HV' });
  let n = 0;
  // 1. GV screens
  for (const path of ['/gv', '/gv/hoc-vien', '/gv/tai-khoan', '/gv/kho-tu-hoc']) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/hv$/, { timeout: 15_000 });
    await expect(page.getByRole('navigation', { name: 'Thanh tab' })).toBeVisible();
    await expect(page.getByRole('main')).not.toContainText('hv2@sat.dev');
    await expect(page.getByRole('heading', { name: 'Học viên', level: 1 })).toHaveCount(0);
    await evidence(page, 'TC-064', ++n);
  }
  // 2. GV API
  const email = freshEmail('hvtao');
  const list = await call(page, 'GET', '/api/students');
  const create = await call(page, 'POST', '/api/students', { displayName: 'HV Tự Tạo', email });
  expect(list.status).toBe(404);
  expect(create.status).toBe(404);
  expect(JSON.stringify(list.body)).not.toContain('@sat.dev');
  const gv = await seedGvPage(browser);
  expect((await api(gv.page, 'GET', `/api/students?q=${encodeURIComponent(email)}`)).total).toBe(0);
  await gv.ctx.close();
});
