import { test, expect } from '@playwright/test';
import { devSession, evidence, GV_VIEW, HV_VIEW, newPage } from './helpers';

const AUTH = ['/dang-nhap', '/dang-ky', '/quen-mat-khau'];

test('[001:AC-3.5] TC-013 Đã đăng nhập mở A01/A02/A03 → trang chủ theo vai trò', async ({ browser }) => {
  const gv = await newPage(browser, GV_VIEW);
  await devSession(gv.page, { role: 'GV' });
  let n = 0;
  for (const path of AUTH) {
    await gv.page.goto(path);
    await expect(gv.page).toHaveURL(/\/gv(\/|$)/);
    await expect(gv.page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
    // T01 (/gv) — D-REL-1 sends the GV home to T02 (/gv/lop-hoc).
    await expect.soft(gv.page, `AC-3.5: ${path} → T01 (/gv)`).toHaveURL(/\/gv$/);
    await evidence(gv.page, 'TC-013', ++n);
  }
  await gv.ctx.close();

  const hv = await newPage(browser, HV_VIEW);
  await devSession(hv.page, { role: 'HV' });
  for (const path of AUTH) {
    await hv.page.goto(path);
    await expect(hv.page).toHaveURL(/\/hv$/, { timeout: 15_000 });
    await evidence(hv.page, 'TC-013', ++n);
  }
  await hv.ctx.close();
});
