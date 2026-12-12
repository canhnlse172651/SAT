import { expect, test } from '@playwright/test';
import { PRAYERS, closeOpened, evidence, hvOf, newWorkspace, prayApi, prayerRows } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-13.5] TC-089 new prayers are "Chưa đọc" (label, bold); "Chưa đọc: 3" next to "Tổng: 3 lời cầu nguyện"', async ({ browser }) => {
  test.setTimeout(90_000);
  const g = await newWorkspace(browser);
  const hv = await hvOf(browser, g.page, 'Học viên Một');
  for (let i = 1; i <= 3; i++) expect((await prayApi(hv.page, `Lời mới ${i}`)).status).toBe(201);
  // 1. Mở T29
  await g.page.goto(PRAYERS);
  const total = g.page.getByText('Tổng: 3 lời cầu nguyện', { exact: true });
  const unread = g.page.getByText('Chưa đọc: 3', { exact: true });
  await expect(total).toBeVisible();
  await expect(unread).toBeVisible();
  const tb = (await total.boundingBox())!;
  const ub = (await unread.boundingBox())!;
  expect(Math.abs(tb.y - ub.y), 'on the same line').toBeLessThan(8);
  expect(ub.x - (tb.x + tb.width), 'right next to it').toBeLessThan(80);
  const rows = await prayerRows(g.page);
  expect(rows.map((r) => r.status)).toEqual(['Chưa đọc', 'Chưa đọc', 'Chưa đọc']);
  const weights = await g.page.locator('.prayers-table tbody .prayers-text').evaluateAll((els) => els.map((e) => Number(getComputedStyle(e).fontWeight)));
  expect(weights.every((w) => w >= 600), `bold text: ${weights}`).toBe(true);
  await evidence(g.page, 'TC-089', 1);
  // after "Đánh dấu đã đọc" the row's text is regular (the contrast of the rule)
  await g.page.getByRole('button', { name: 'Đánh dấu đã đọc' }).first().click();
  await expect(g.page.getByText('Chưa đọc: 2', { exact: true })).toBeVisible();
  const w2 = await g.page.locator('.prayers-table tbody tr').first().locator('.prayers-text').evaluate((e) => Number(getComputedStyle(e).fontWeight));
  expect(w2).toBeLessThan(600);
  await expect(g.page.locator('.prayers-table tbody tr').first().locator('.prayers-chip')).toHaveText('Đã đọc');
});
