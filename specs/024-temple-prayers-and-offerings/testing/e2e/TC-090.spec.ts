import { expect, test } from '@playwright/test';
import { DESKTOP, PRAYERS, api, call, closeOpened, evidence, hvOf, newWorkspace, prayApi, prayerRows } from './helpers';

let clockPage: import('@playwright/test').Page | null = null;
test.afterEach(async () => {
  if (clockPage) await call(clockPage, 'DELETE', '/api/dev/clock');
  await closeOpened();
});

test('[024:AC-13.6] TC-090 "Đánh dấu đã đọc" / "Đánh dấu chưa đọc" on page 2 with a "Học viên" filter: "Chưa đọc" −1 then +1 at once, page and filter kept, saved for another tab', async ({ browser }) => {
  test.setTimeout(150_000);
  // Học viên Một: 25 lời (10 hôm kia, 10 hôm qua, 5 hôm nay); Học viên Hai: 2 lời
  const g = await newWorkspace(browser);
  clockPage = g.page;
  const mot = await hvOf(browser, g.page, 'Học viên Một');
  const hai = await hvOf(browser, g.page, 'Học viên Hai');
  for (const [days, count] of [[-2, 10], [-1, 10], [0, 5]] as const) {
    await call(g.page, 'DELETE', '/api/dev/clock');
    if (days) await api(g.page, 'POST', '/api/dev/clock', { advanceMs: days * 86_400_000 });
    for (let i = 1; i <= count; i++) expect((await prayApi(mot.page, `Một ${days} · ${i}`)).status).toBe(201);
  }
  await call(g.page, 'DELETE', '/api/dev/clock');
  for (let i = 1; i <= 2; i++) expect((await prayApi(hai.page, `Hai ${i}`)).status).toBe(201);
  await g.page.goto(PRAYERS);
  await expect(g.page.getByText('Chưa đọc: 27', { exact: true })).toBeVisible();
  // Đang ở trang 2 với bộ lọc "Học viên"
  await g.page.getByRole('combobox', { name: 'Học viên' }).selectOption({ label: 'Học viên Một' });
  await expect(g.page.getByText('Tìm thấy 25 lời cầu nguyện', { exact: true })).toBeVisible();
  const pager = g.page.getByRole('navigation', { name: 'Phân trang' });
  await pager.getByRole('button', { name: 'Trang 2' }).click();
  await expect(g.page.locator('.prayers-table tbody tr')).toHaveCount(5);
  const before = await prayerRows(g.page);
  const row = g.page.locator('.prayers-table tbody tr').nth(2);
  const text = before[2]!.text;
  // 1. "Đánh dấu đã đọc" trên một dòng
  await row.getByRole('button', { name: 'Đánh dấu đã đọc' }).click();
  await expect(g.page.getByText('Chưa đọc: 26', { exact: true })).toBeVisible({ timeout: 2000 });
  await expect(row.locator('.prayers-chip')).toHaveText('Đã đọc');
  await expect(pager.getByRole('button', { name: 'Trang 2' })).toHaveAttribute('aria-current', 'page');
  await expect(g.page.getByRole('combobox', { name: 'Học viên' }).locator('option:checked')).toHaveText('Học viên Một');
  expect((await prayerRows(g.page)).map((r) => r.text)).toEqual(before.map((r) => r.text));
  await evidence(g.page, 'TC-090', 1);
  // another tab sees the saved state
  const other = await g.ctx.newPage();
  await other.setViewportSize(DESKTOP);
  await other.goto(PRAYERS);
  await expect(other.getByText('Chưa đọc: 26', { exact: true })).toBeVisible();
  const saved = (await prayerRows(other)).concat(await (async () => {
    await other.getByRole('navigation', { name: 'Phân trang' }).getByRole('button', { name: 'Trang 2' }).click();
    await other.waitForTimeout(800);
    return prayerRows(other);
  })());
  expect(saved.find((r) => r.text === text)?.status).toBe('Đã đọc');
  // 2. "Đánh dấu chưa đọc"
  await row.getByRole('button', { name: 'Đánh dấu chưa đọc' }).click();
  await expect(g.page.getByText('Chưa đọc: 27', { exact: true })).toBeVisible({ timeout: 2000 });
  await expect(row.locator('.prayers-chip')).toHaveText('Chưa đọc');
  await expect(pager.getByRole('button', { name: 'Trang 2' })).toHaveAttribute('aria-current', 'page');
  await expect(g.page.getByRole('combobox', { name: 'Học viên' }).locator('option:checked')).toHaveText('Học viên Một');
  await evidence(g.page, 'TC-090', 2);
  // 3. Mở T29 ở thẻ khác
  await other.reload();
  await expect(other.getByText('Chưa đọc: 27', { exact: true })).toBeVisible();
  await other.getByRole('navigation', { name: 'Phân trang' }).getByRole('button', { name: 'Trang 2' }).click();
  await other.waitForTimeout(800);
  const all = (await prayerRows(other));
  expect(all.find((r) => r.text === text)?.status ?? (await (async () => {
    await other.getByRole('navigation', { name: 'Phân trang' }).getByRole('button', { name: 'Trang 1' }).click();
    await other.waitForTimeout(800);
    return (await prayerRows(other)).find((r) => r.text === text)?.status;
  })())).toBe('Chưa đọc');
  await evidence(other, 'TC-090', 3);
});
