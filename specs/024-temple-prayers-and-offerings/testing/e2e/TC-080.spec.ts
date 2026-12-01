import { expect, test } from '@playwright/test';
import { PRAYERS, api, call, closeOpened, evidence, hvOf, newWorkspace, prayApi, prayerRows, vnStampOf } from './helpers';

let clockPage: import('@playwright/test').Page | null = null;
test.afterEach(async () => {
  if (clockPage) await call(clockPage, 'DELETE', '/api/dev/clock');
  await closeOpened();
});

test('[024:AC-12.2] TC-080 T29 lists the 25 prayers of 2 HVs newest first, 20 per page, "Thời gian" / "Học viên" / "Lời cầu nguyện" / "Trạng thái"', async ({ browser }) => {
  test.setTimeout(150_000);
  // 25 lời của 2 HV (10 / HV / ngày: Một 10 lời hôm qua; Hai 10 lời và Một 5 lời hôm nay)
  const g = await newWorkspace(browser);
  const mot = await hvOf(browser, g.page, 'Học viên Một');
  const hai = await hvOf(browser, g.page, 'Học viên Hai');
  clockPage = g.page;
  const sent: { n: number; who: string; at: string; text: string }[] = [];
  const send = async (hv: typeof mot, n: number) => {
    const text = `Lời ${n} — ${hv.name} cầu mong mọi điều tốt đẹp`;
    const r = await prayApi(hv.page, text);
    expect(r.status).toBe(201);
    sent.push({ n, who: hv.name, at: r.body.prayer.at, text });
  };
  await api(g.page, 'POST', '/api/dev/clock', { advanceMs: -86_400_000 });
  for (let n = 1; n <= 10; n++) await send(mot, n);
  await call(g.page, 'DELETE', '/api/dev/clock');
  for (let n = 11; n <= 20; n++) await send(hai, n);
  for (let n = 21; n <= 25; n++) await send(mot, n);
  const newest = [...sent].sort((a, b) => b.n - a.n);
  // 1. Mở T29
  await g.page.goto(PRAYERS);
  await expect(g.page.getByText('Tổng: 25 lời cầu nguyện', { exact: true })).toBeVisible();
  const head = await g.page.locator('.prayers-table thead th').allInnerTexts();
  expect(head.map((h) => h.trim())).toEqual(['Thời gian', 'Học viên', 'Lời cầu nguyện', 'Trạng thái']);
  const p1 = await prayerRows(g.page);
  expect(p1).toHaveLength(20);
  expect(p1.map((r) => r.text)).toEqual(newest.slice(0, 20).map((s) => s.text));
  expect(p1.map((r) => r.student)).toEqual(newest.slice(0, 20).map((s) => s.who));
  expect(p1.map((r) => r.time)).toEqual(newest.slice(0, 20).map((s) => vnStampOf(s.at)));
  for (const r of p1) {
    expect(r.time).toMatch(/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/);
    expect(['Chưa đọc', 'Đã đọc']).toContain(r.status);
  }
  await evidence(g.page, 'TC-080', 1);
  // 2. Trang 2
  await g.page.getByRole('navigation', { name: 'Phân trang' }).getByRole('button', { name: 'Trang 2' }).click();
  await expect(g.page.locator('.prayers-table tbody tr')).toHaveCount(5);
  const p2 = await prayerRows(g.page);
  expect(p2.map((r) => r.text)).toEqual(newest.slice(20).map((s) => s.text));
  expect(p2.map((r) => r.time)).toEqual(newest.slice(20).map((s) => vnStampOf(s.at)));
  expect(p2.map((r) => r.student)).toEqual(newest.slice(20).map((s) => s.who));
  await evidence(g.page, 'TC-080', 2);
});
