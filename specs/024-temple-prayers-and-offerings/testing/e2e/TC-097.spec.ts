import { expect, test } from '@playwright/test';
import { PRAYERS, closeOpened, evidence, newHv, prayApi } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-14.4] TC-097 an HV opening T29 by its link lands on S01 "Lớp của tôi", no prayer shown', async ({ browser }) => {
  test.setTimeout(60_000);
  const other = await newHv(browser);
  const text = `Lời của HV khác ${Date.now()}`;
  expect((await prayApi(other.page, text)).status).toBe(201);
  const mot = await newHv(browser);
  const calls: string[] = [];
  mot.page.on('request', (r) => {
    if (r.url().includes('/api/temple-prayers')) calls.push(r.url());
  });
  // 1. Mở /gv/kho-tu-hoc/loi-cau-nguyen
  await mot.page.goto(PRAYERS);
  await mot.page.waitForURL(/\/hv$/);
  await expect(mot.page.getByRole('heading', { level: 1, name: 'Lớp của tôi' })).toBeVisible();
  await mot.page.waitForTimeout(1000);
  await expect(mot.page.getByText(text)).toHaveCount(0);
  await expect(mot.page.getByText('Lời cầu nguyện', { exact: true })).toHaveCount(0);
  expect(calls).toEqual([]);
  await evidence(mot.page, 'TC-097', 1);
});
