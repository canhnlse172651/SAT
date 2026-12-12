import { expect, test } from '@playwright/test';
import { PRAYERS, api, call, closeOpened, evidence, hvOf, newWorkspace, prayApi, prayerRows, vnDate } from './helpers';

let clockPage: import('@playwright/test').Page | null = null;
test.afterEach(async () => {
  if (clockPage) await call(clockPage, 'DELETE', '/api/dev/clock');
  await closeOpened();
});

test('[024:AC-13.2] TC-086 filters "Học viên" (HVs with prayers, by name, "Tất cả học viên") and "Từ ngày" / "Đến ngày" (both days counted) combine with the search', async ({ browser }) => {
  test.setTimeout(150_000);
  // Lời của 2 HV ở nhiều ngày (hôm kia, hôm qua, hôm nay); Học viên Ba không có lời
  const g = await newWorkspace(browser);
  clockPage = g.page;
  const mot = await hvOf(browser, g.page, 'Học viên Một');
  const hai = await hvOf(browser, g.page, 'Học viên Hai');
  await hvOf(browser, g.page, 'Học viên Ba');
  for (const [days, tag] of [[-2, 'hôm kia'], [-1, 'hôm qua'], [0, 'hôm nay']] as const) {
    await call(g.page, 'DELETE', '/api/dev/clock');
    if (days) await api(g.page, 'POST', '/api/dev/clock', { advanceMs: days * 86_400_000 });
    for (const hv of [mot, hai]) {
      expect((await prayApi(hv.page, `${hv.name} cầu buổi sáng ${tag}`)).status).toBe(201);
      expect((await prayApi(hv.page, `${hv.name} cầu buổi tối ${tag}`)).status).toBe(201);
    }
  }
  await call(g.page, 'DELETE', '/api/dev/clock');
  await g.page.goto(PRAYERS);
  await expect(g.page.getByText('Tổng: 12 lời cầu nguyện', { exact: true })).toBeVisible();
  const who = g.page.getByRole('combobox', { name: 'Học viên' });
  const options = (await who.locator('option').allInnerTexts()).map((o) => o.trim());
  expect(options).toEqual(['Tất cả học viên', 'Học viên Hai', 'Học viên Một']);
  await expect(who.locator('option:checked')).toHaveText('Tất cả học viên');
  // 1. "Học viên" = Học viên Một
  await who.selectOption({ label: 'Học viên Một' });
  await expect(g.page.getByText('Tìm thấy 6 lời cầu nguyện', { exact: true })).toBeVisible();
  let rows = await prayerRows(g.page);
  expect(rows).toHaveLength(6);
  expect(new Set(rows.map((r) => r.student))).toEqual(new Set(['Học viên Một']));
  await evidence(g.page, 'TC-086', 1);
  // 2. "Từ ngày" = hôm qua, "Đến ngày" = hôm nay
  const yesterday = await vnDate(g.page, -1);
  const today = await vnDate(g.page, 0);
  await g.page.getByRole('textbox', { name: 'Từ ngày' }).fill(yesterday);
  await g.page.getByRole('textbox', { name: 'Đến ngày' }).fill(today);
  await g.page.keyboard.press('Tab');
  await expect(g.page.getByText('Tìm thấy 4 lời cầu nguyện', { exact: true })).toBeVisible();
  rows = await prayerRows(g.page);
  expect(rows.map((r) => r.text).sort()).toEqual(
    ['Học viên Một cầu buổi sáng hôm qua', 'Học viên Một cầu buổi tối hôm qua', 'Học viên Một cầu buổi sáng hôm nay', 'Học viên Một cầu buổi tối hôm nay'].sort(),
  );
  await evidence(g.page, 'TC-086', 2);
  // 3. Thêm ô tìm
  await g.page.getByRole('searchbox', { name: 'Tìm theo nội dung hoặc tên học viên' }).or(g.page.getByRole('textbox', { name: 'Tìm theo nội dung hoặc tên học viên' })).fill('toi');
  await expect(g.page.getByText('Tìm thấy 2 lời cầu nguyện', { exact: true })).toBeVisible();
  rows = await prayerRows(g.page);
  expect(rows.map((r) => r.text).sort()).toEqual(['Học viên Một cầu buổi tối hôm nay', 'Học viên Một cầu buổi tối hôm qua'].sort());
  await evidence(g.page, 'TC-086', 3);
});
