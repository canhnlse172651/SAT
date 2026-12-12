import { expect, test } from '@playwright/test';
import { S10, closeAll, curriculum, deadline, evidence, hideExercises, hvPage, newClass, newGv, rowText, student, submit } from './part-a';

test.afterEach(closeAll);

test('[011:AC-2.4] [011:AC-11.6] TC-008 exercise section hidden: "—" + "Chưa có bài tập", score and rank still shown, nothing of the hidden sets', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const cur = await curriculum(gv.page, [2]);
  const k12 = await newClass(gv.page, cur.id, [hv1.id], 'TC-008 HSK1-K12', -1);
  for (const s of cur.sets[0]!) await deadline(gv.page, k12.id, s);
  const a = await hvPage(browser, hv1.id);
  await submit(a.page, k12.id, cur.sets[0]![0]!, 8, 10);
  await hideExercises(gv.page, k12.id, cur.lessons[0]!);

  // 1. hv1 opens S10
  await a.page.goto(S10);
  await expect(a.page.getByRole('link', { name: 'TC-008 HSK1-K12', exact: true })).toBeVisible();
  const row = await rowText(a.page, 'TC-008 HSK1-K12');
  expect(row).toContain('—');
  expect(row).toContain('Chưa có bài tập');
  expect(row, 'score still shown').toMatch(/\d{1,3},\d điểm/);
  expect(row, 'rank still shown').toMatch(/Hạng 1\/1/);
  expect(row, 'no count or name of the hidden sets').not.toMatch(/Bộ bài tập|1\/2|0\/2|Bộ 1\.1|Bộ 1\.2|%/);
  const api = await a.page.request.get('/api/me/profile');
  const body = await api.text();
  expect(body, 'no hidden set name sent').not.toMatch(/Bộ 1\.1|Bộ 1\.2/);
  await evidence(a.page, 'TC-008', 1);
  console.log(`[TC-008] row: ${row}`);
});
