import { expect, test } from '@playwright/test';
import { PRAYERS, closeOpened, evidence, hvOf, newWorkspace, prayApi, prayerRows } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-13.1] TC-085 search by text or HV name, ignoring case and diacritics: back to page 1, "Tìm thấy {m} lời cầu nguyện"', async ({ browser }) => {
  test.setTimeout(150_000);
  // Lời "Cầu cho Lân thi tốt" của Học viên Một; Học viên Hai có lời khác (and enough prayers for a page 2)
  const g = await newWorkspace(browser);
  const mot = await hvOf(browser, g.page, 'Học viên Một');
  const hai = await hvOf(browser, g.page, 'Học viên Hai');
  const ba = await hvOf(browser, g.page, 'Học viên Ba');
  expect((await prayApi(mot.page, 'Cầu cho Lân thi tốt')).status).toBe(201);
  for (let i = 1; i <= 9; i++) expect((await prayApi(mot.page, `Một cầu bình an ${i}`)).status).toBe(201);
  for (let i = 1; i <= 10; i++) expect((await prayApi(hai.page, `Mong cả nhà mạnh khỏe ${i}`)).status).toBe(201);
  for (let i = 1; i <= 5; i++) expect((await prayApi(ba.page, `Ba cầu học giỏi ${i}`)).status).toBe(201);
  await g.page.goto(PRAYERS);
  await expect(g.page.getByText('Tổng: 25 lời cầu nguyện', { exact: true })).toBeVisible();
  const pager = g.page.getByRole('navigation', { name: 'Phân trang' });
  await pager.getByRole('button', { name: 'Trang 2' }).click();
  await expect(g.page.locator('.prayers-table tbody tr')).toHaveCount(5);
  const search = g.page.getByRole('searchbox', { name: 'Tìm theo nội dung hoặc tên học viên' }).or(g.page.getByRole('textbox', { name: 'Tìm theo nội dung hoặc tên học viên' }));
  // 1. Gõ "lan"
  await search.fill('lan');
  await expect(g.page.getByText('Tìm thấy 1 lời cầu nguyện', { exact: true })).toBeVisible();
  const r1 = await prayerRows(g.page);
  expect(r1.map((r) => r.text)).toEqual(['Cầu cho Lân thi tốt']);
  await expect(pager).toHaveCount(0); // one page: page 1
  await evidence(g.page, 'TC-085', 1);
  // the same with capitals / diacritics
  await search.fill('LÂN');
  await expect(g.page.getByText('Tìm thấy 1 lời cầu nguyện', { exact: true })).toBeVisible();
  // 2. Gõ "hoc vien hai"
  await search.fill('hoc vien hai');
  await expect(g.page.getByText('Tìm thấy 10 lời cầu nguyện', { exact: true })).toBeVisible();
  const r2 = await prayerRows(g.page);
  expect(r2).toHaveLength(10);
  expect(new Set(r2.map((r) => r.student))).toEqual(new Set(['Học viên Hai']));
  await evidence(g.page, 'TC-085', 2);
  // back to page 1 from page 2 with a search of many results ("bình an" / "cầu": Một 9 + Ba 5 + 1)
  await search.fill('');
  await expect(g.page.getByText('Tổng: 25 lời cầu nguyện', { exact: true })).toBeVisible();
  await pager.getByRole('button', { name: 'Trang 2' }).click();
  await expect(g.page.locator('.prayers-table tbody tr')).toHaveCount(5);
  await search.fill('cau');
  await expect(g.page.getByText('Tìm thấy 15 lời cầu nguyện', { exact: true })).toBeVisible();
  await expect(g.page.locator('.prayers-table tbody tr')).toHaveCount(15);
});
