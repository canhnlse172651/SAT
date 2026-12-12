import { test, expect } from '@playwright/test';
import { devSession, evidence, GV_VIEW } from './helpers';

test.use({ viewport: GV_VIEW });

test('[001:AC-20.2] TC-075 Thanh bên GV có "Kho tự học" (không có "Tự học"), mở T23', async ({ page }) => {
  await devSession(page, { role: 'GV' });
  // 1. the sidebar on the GV home (T01 — D-REL-1 opens T02)
  await page.goto('/gv');
  const nav = page.getByRole('navigation', { name: 'Điều hướng chính' });
  await expect(nav.getByRole('link', { name: 'Kho tự học', exact: true })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Tự học', exact: true })).toHaveCount(0);
  await evidence(page, 'TC-075', 1);
  // 2. "Kho tự học" → T23 (/gv/kho-tu-hoc)
  await nav.getByRole('link', { name: 'Kho tự học', exact: true }).click();
  await page.waitForLoadState('networkidle');
  await evidence(page, 'TC-075', 2);
  await expect(page, 'AC-20.2: T23 (/gv/kho-tu-hoc) — D-REL-1 opens T28').toHaveURL(/\/gv\/kho-tu-hoc$/);
});
