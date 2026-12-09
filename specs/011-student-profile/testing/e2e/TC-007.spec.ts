import { expect, test } from '@playwright/test';
import { S02, S09, S10, closeAll, curriculum, deadline, endClass, evidence, hvPage, newClass, newGv, rowText, student, submit, vnDay, watch } from './part-a';

test.afterEach(closeAll);

const ddmmyyyy = (day: string) => `${day.slice(8, 10)}/${day.slice(5, 7)}/${day.slice(0, 4)}`;

test('[011:AC-2.1] [011:AC-2.2] [011:AC-2.3] [011:AC-2.5] TC-007 "Lớp đang học": order, status, progress 8/10, score, rank = S02 / S09', async ({ browser }) => {
  test.setTimeout(240_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv2 = await student(gv.page, 'Học viên Hai');
  const hv3 = await student(gv.page, 'Học viên Ba');
  const cur = await curriculum(gv.page, [5, 5], { name: 'TC-007 Giáo trình HSK1', hsk: 1 });
  const cur2 = await curriculum(gv.page, [1], { name: 'TC-007 Giáo trình HSK2', hsk: 2 });
  const k12 = await newClass(gv.page, cur.id, [hv1.id, hv2.id, hv3.id], 'TC-007 HSK1-K12', -1);
  const old = await newClass(gv.page, cur.id, [hv1.id], 'TC-007 Cũ', -30);
  await endClass(gv.page, old.id);
  const k03 = await newClass(gv.page, cur2.id, [hv1.id], 'TC-007 HSK2-K03', 5);
  const sets = cur.sets.flat();
  for (const s of sets) await deadline(gv.page, k12.id, s);
  const a = await hvPage(browser, hv1.id);
  const b = await hvPage(browser, hv2.id);
  const c = await hvPage(browser, hv3.id);
  for (const s of sets.slice(0, 8)) await submit(a.page, k12.id, s, 742, 1000);
  for (const s of sets) await submit(b.page, k12.id, s, 950, 1000);
  for (const s of sets) await submit(c.page, k12.id, s, 900, 1000);

  const errors = watch(a.page);
  // 1. hv1 opens S10
  await a.page.goto(S10);
  const block = a.page.locator('[data-screen="S10"]').getByRole('region', { name: 'Lớp đang học' });
  await expect(block.locator('a.pf-class__name')).toHaveText(['TC-007 HSK1-K12', 'TC-007 HSK2-K03', 'TC-007 Cũ']);
  const r12 = await rowText(a.page, 'TC-007 HSK1-K12');
  expect(r12).toContain('Đang học');
  expect(r12).toContain('TC-007 Giáo trình HSK1');
  expect(r12).toMatch(/HSK ?1/);
  expect(r12).toContain('80%');
  expect(r12).toContain('Bộ bài tập 8/10');
  const score = /(\d{1,3},\d) điểm/.exec(r12)?.[1];
  expect(score, `"{n} điểm" with one decimal in "${r12}"`).toBeTruthy();
  expect(r12).toContain('Hạng 3/3');
  const r03 = await rowText(a.page, 'TC-007 HSK2-K03');
  expect(r03).toContain('Sắp bắt đầu');
  expect(r03).toContain('TC-007 Giáo trình HSK2');
  expect(r03).toContain(`Bắt đầu ngày ${ddmmyyyy(await vnDay(a.page, 5))}`);
  expect(r03).not.toMatch(/%|điểm|Hạng/);
  const rOld = await rowText(a.page, 'TC-007 Cũ');
  expect(rOld).toContain('Đã kết thúc');
  expect(rOld).toMatch(/—|%/);
  await evidence(a.page, 'TC-007', 1);
  console.log(`[TC-007] S10 K12 row: ${r12}`);

  // 2. the same values on S02 and S09 of K12
  await a.page.goto(S02(k12.id));
  const s02 = a.page.locator('[data-screen="S02"]');
  await expect(s02.locator('.stat-tile', { hasText: 'Bộ bài tập đã làm' }).locator('.stat-tile__v')).toHaveText(/^8\s*\/ 10$/);
  const mine = s02.getByRole('region', { name: 'Tiến độ bài tập của tôi' }).getByRole('progressbar', { name: 'Tiến độ bài tập' });
  await expect(mine).toHaveAttribute('aria-valuenow', '8');
  await expect(mine).toHaveAttribute('aria-valuemax', '10');
  await evidence(a.page, 'TC-007', 2);
  await a.page.goto(S09(k12.id));
  await a.page.getByRole('radio', { name: 'Điểm của tôi' }).click();
  const summary = a.page.getByRole('region', { name: 'Tóm tắt Điểm của tôi' });
  // S09 "Điểm của tôi": "Điểm xếp hạng Hạng 3/3 22,2 / 100 … Bộ bài tập đã nộp 8 / 10"
  await expect(summary).toContainText(new RegExp(`${score}\\s*/\\s*100`));
  await expect(summary).toContainText('Hạng 3/3');
  await expect(summary).toContainText(/Bộ bài tập đã nộp\s*8\s*\/\s*10/);
  await evidence(a.page, 'TC-007', 3);
  expect(errors, 'no console / server errors').toEqual([]);
});
