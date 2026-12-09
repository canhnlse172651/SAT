import { expect, test } from '@playwright/test';
import { S10, api, closeAll, curriculum, evidence, hvPage, newClass, newGv, student, watch } from './part-a';

test.afterEach(closeAll);

test('[011:AC-15.3] [011:NFR-6] TC-003 class line: 3 names then "+2 lớp"; 100-character name cut with "…"; "Chưa có lớp đang học"', async ({ browser }) => {
  test.setTimeout(240_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv9 = await student(gv.page, 'Học viên Chín'); // no active class (only an upcoming one)
  const cur = await curriculum(gv.page, [1]);
  // L1 newest start first … L5 oldest (S01 order: Đang học, newest start first)
  for (let k = 1; k <= 5; k++) await newClass(gv.page, cur.id, [hv1.id], `TC-003 L${k}`, -k);
  await newClass(gv.page, cur.id, [hv9.id], 'TC-003 Sắp', 5);
  // the GV changes hv1's Họ tên to 100 characters (001 edit)
  const long = ('Nguyễn Thị Phương Thảo Minh Anh ').repeat(4).slice(0, 99) + 'Z';
  expect(long.length).toBe(100);
  const cur1 = await api<any>(gv.page, 'GET', `/api/students/${hv1.id}`);
  await api(gv.page, 'PATCH', `/api/students/${hv1.id}`, { displayName: long, email: cur1.email });

  const { page } = await hvPage(browser, hv1.id);
  const errors = watch(page);
  await page.goto(S10);
  const s10 = page.locator('[data-screen="S10"]');
  const name = s10.getByRole('heading', { level: 1 });
  await expect(name).toHaveText(long);
  // the class line: the first 3 names in the order of "Lớp đang học", then "+2 lớp"
  await expect(s10.locator('.pf-line')).toHaveText('TC-003 L1 · TC-003 L2 · TC-003 L3 +2 lớp');
  const listed = await s10.getByRole('region', { name: 'Lớp đang học' }).locator('li.pf-class a.pf-class__name').allInnerTexts();
  expect(listed.slice(0, 3)).toEqual(['TC-003 L1', 'TC-003 L2', 'TC-003 L3']);
  // the long name is cut with "…" (one line, ellipsis) without breaking the layout
  const cut = await name.evaluate((e) => {
    const s = getComputedStyle(e);
    return { overflow: s.textOverflow, cut: e.scrollWidth > e.clientWidth, lines: Math.round(e.getBoundingClientRect().height / parseFloat(s.lineHeight || '20')) };
  });
  expect(cut.overflow, 'text-overflow: ellipsis').toBe('ellipsis');
  expect(cut.cut, 'the name is cut').toBe(true);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over, 'no horizontal scroll').toBeLessThanOrEqual(0);
  await evidence(page, 'TC-003', 1);
  // the class line must be readable on the screen up to "+2 lớp" (not cut off itself)
  const line = await s10.locator('.pf-line').evaluate((e) => ({ scroll: e.scrollWidth, client: e.clientWidth }));
  expect.soft(line.scroll, '"TC-003 L1 · TC-003 L2 · TC-003 L3 +2 lớp" fully visible at 390 px (not cut with "…")').toBeLessThanOrEqual(line.client + 1);

  // an HV without an active class
  const other = await hvPage(browser, hv9.id);
  await other.page.goto(S10);
  await expect(other.page.locator('[data-screen="S10"] .pf-line')).toHaveText('Chưa có lớp đang học');
  await evidence(other.page, 'TC-003', 2);
  expect(errors, 'no console / server errors').toEqual([]);
});
