import { test, expect } from '@playwright/test';
import { devSession, evidence, GV_VIEW } from './helpers';

test.use({ viewport: GV_VIEW });

test('[001:AC-16.4] TC-065 GV mở màn hình HV: về T01', async ({ page }) => {
  await devSession(page, { role: 'GV' });
  let n = 0;
  for (const path of ['/hv', '/hv/ho-so', '/hv/xep-hang']) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/gv(\/|$)/, { timeout: 15_000 });
    await expect(page.getByRole('navigation', { name: 'Thanh tab' })).toHaveCount(0);
    await evidence(page, 'TC-065', ++n);
    // "chuyển về T01" (/gv, Dashboard) — D-REL-1 opens T02 "Lớp học" instead.
    await expect.soft(page, `AC-16.4: ${path} → T01 (/gv)`).toHaveURL(/\/gv$/);
  }
});
