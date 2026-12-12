import { expect, test } from '@playwright/test';
import { PRAYERS, closeOpened, evidence, hvOf, newWorkspace, prayApi, prayerRows } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-13.4] TC-088 "Từ ngày" after "Đến ngày": the error line under the two fields, the list not filtered by date', async ({ browser }) => {
  test.setTimeout(90_000);
  const g = await newWorkspace(browser);
  const hv = await hvOf(browser, g.page, 'Học viên Một');
  for (let i = 1; i <= 3; i++) expect((await prayApi(hv.page, `Cầu nguyện ${i}`)).status).toBe(201);
  await g.page.goto(PRAYERS);
  await expect(g.page.getByText('Tổng: 3 lời cầu nguyện', { exact: true })).toBeVisible();
  // 1. "Từ ngày" 05/12/2026, "Đến ngày" 01/12/2026 (the prayers are of 01/12/2026)
  await g.page.getByRole('textbox', { name: 'Từ ngày' }).fill('05/12/2026');
  await g.page.getByRole('textbox', { name: 'Đến ngày' }).fill('01/12/2026');
  await g.page.keyboard.press('Tab');
  const err = g.page.getByText('Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.', { exact: true });
  await expect(err).toBeVisible();
  // under the two fields
  const from = (await g.page.getByRole('textbox', { name: 'Đến ngày' }).boundingBox())!;
  const e = (await err.boundingBox())!;
  console.log('error line y', e.y, 'date field bottom', from.y + from.height);
  expect(e.y).toBeGreaterThanOrEqual(from.y + from.height - 1);
  await g.page.waitForTimeout(800);
  expect(await prayerRows(g.page), 'not filtered by date: all 3 prayers').toHaveLength(3);
  await expect(g.page.getByText('Không có lời cầu nguyện nào khớp với tìm kiếm và bộ lọc.', { exact: true })).toHaveCount(0);
  await evidence(g.page, 'TC-088', 1);
});
