import { expect, test } from '@playwright/test';
import { PRAYERS, closeOpened, evidence, hvOf, newWorkspace, prayApi } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-13.7] TC-091 T29 has no edit, hide, delete, export, send-for, reply or xu control', async ({ browser }) => {
  test.setTimeout(90_000);
  const g = await newWorkspace(browser);
  const hv = await hvOf(browser, g.page, 'Học viên Một');
  for (let i = 1; i <= 3; i++) expect((await prayApi(hv.page, `Cầu nguyện ${i}`)).status).toBe(201);
  // 1. Xem T29
  await g.page.goto(PRAYERS);
  await expect(g.page.getByText('Tổng: 3 lời cầu nguyện', { exact: true })).toBeVisible();
  const main = g.page.getByRole('main');
  const controls = await main.locator('button, a, input, select, textarea, [role="button"], [role="menuitem"]').evaluateAll((els) =>
    els.map((e) => `${e.tagName.toLowerCase()}:${(e.getAttribute('aria-label') ?? (e as HTMLElement).innerText ?? '').trim() || (e as HTMLInputElement).placeholder || ''}`),
  );
  console.log(JSON.stringify(controls));
  const bad = controls.filter((c) => /sửa|chỉnh|ẩn|xóa(?! bộ lọc)|xuất|tải xuống|export|excel|csv|in |gửi|trả lời|phản hồi|xu\b|tặng|trừ/i.test(c));
  expect(bad).toEqual([]);
  // each row offers only the read toggle
  const perRow = await g.page.locator('.prayers-table tbody tr').evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll('button, a, input, select, textarea')].map((b) => (b as HTMLElement).innerText.trim())));
  for (const r of perRow) expect(r).toEqual(['Đánh dấu đã đọc']);
  // the cells are not editable
  expect(await g.page.locator('.prayers-table [contenteditable="true"]').count()).toBe(0);
  await evidence(g.page, 'TC-091', 1);
});
