import { expect, test } from '@playwright/test';
import { PRAYERS, closeOpened, evidence, hvOf, newWorkspace, prayApi, prayerRows, vnDate } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-13.3] TC-087 nothing matches: the no-match line with "Xóa bộ lọc", which puts search, "Học viên", "Từ ngày", "Đến ngày" back to their defaults', async ({ browser }) => {
  test.setTimeout(120_000);
  const g = await newWorkspace(browser);
  const mot = await hvOf(browser, g.page, 'Học viên Một');
  const hai = await hvOf(browser, g.page, 'Học viên Hai');
  for (const hv of [mot, hai]) for (let i = 1; i <= 3; i++) expect((await prayApi(hv.page, `${hv.name} cầu nguyện ${i}`)).status).toBe(201);
  await g.page.goto(PRAYERS);
  await expect(g.page.getByText('Tổng: 6 lời cầu nguyện', { exact: true })).toBeVisible();
  // every filter set first (so that "Xóa bộ lọc" has something to reset): "Học viên", "Từ ngày", "Đến ngày"
  await g.page.getByRole('combobox', { name: 'Học viên' }).selectOption({ label: 'Học viên Một' });
  await g.page.getByRole('textbox', { name: 'Từ ngày' }).fill(await vnDate(g.page, -1));
  await g.page.getByRole('textbox', { name: 'Đến ngày' }).fill(await vnDate(g.page, 0));
  await expect(g.page.getByText('Tìm thấy 3 lời cầu nguyện', { exact: true })).toBeVisible();
  // 1. Gõ "khongcochuoinay"
  const search = g.page.getByRole('searchbox', { name: 'Tìm theo nội dung hoặc tên học viên' }).or(g.page.getByRole('textbox', { name: 'Tìm theo nội dung hoặc tên học viên' }));
  await search.fill('khongcochuoinay');
  await expect(g.page.getByText('Không có lời cầu nguyện nào khớp với tìm kiếm và bộ lọc.', { exact: true })).toBeVisible();
  await expect(g.page.getByRole('table')).toHaveCount(0);
  const clear = g.page.locator('.empty').getByRole('button', { name: 'Xóa bộ lọc' });
  await expect(clear).toBeVisible();
  await evidence(g.page, 'TC-087', 1);
  // 2. "Xóa bộ lọc"
  await clear.click();
  await expect(search).toHaveValue('');
  await expect(g.page.getByRole('combobox', { name: 'Học viên' }).locator('option:checked')).toHaveText('Tất cả học viên');
  await expect(g.page.getByRole('textbox', { name: 'Từ ngày' })).toHaveValue('');
  await expect(g.page.getByRole('textbox', { name: 'Đến ngày' })).toHaveValue('');
  await expect(g.page.getByText(/^Tìm thấy/)).toHaveCount(0);
  expect(await prayerRows(g.page)).toHaveLength(6);
  await evidence(g.page, 'TC-087', 2);
});
