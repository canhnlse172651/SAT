import { expect, test } from '@playwright/test';
import { PHONE, api, closeOpened, evidence, newHv, openMap, openPanel, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-1.1] TC-001 an HV in no class gets the panel with 3 missions of today, like hv1 who has classes', async ({ browser }) => {
  test.setTimeout(120_000);
  const a = await newHv(browser, { viewport: PHONE });
  expect((await api(a.page, 'GET', '/api/classes').catch(() => ({ items: [] })))?.items ?? []).toHaveLength(0);
  await openMap(a.page);
  const panel = await openPanel(a.page);
  await expect(panel.locator('.mission-row:not(.mission-row--bonus)')).toHaveCount(3);
  await evidence(a.page, 'TC-001', 1);
  const b = await seedHv(browser, 1, { viewport: PHONE });
  await openMap(b.page);
  const p2 = await openPanel(b.page);
  await expect(p2.locator('.mission-row:not(.mission-row--bonus)')).toHaveCount(3);
  await evidence(b.page, 'TC-001', 2);
});
