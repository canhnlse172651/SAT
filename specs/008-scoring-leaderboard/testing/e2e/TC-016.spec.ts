import { expect, test } from '@playwright/test';
import {
  LESSONS, chooseLesson, closeOpened, evidence, expectMine, gvPage, hiddenNote, hideExercises, lessonOptions, myScore, mySetRow, openS09,
  refresh, tc016Data, useClockReset,
} from './helpers';

test.afterEach(closeOpened);

useClockReset();

test('[008:AC-4.1] [008:AC-4.2] [008:AC-4.5] [008:AC-11.3] TC-016 hiding a Bài tập section keeps submitted points in one anonymous line', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page: gv } = await gvPage(browser);
  const d = await tc016Data(browser, gv);

  // 1. Before hiding.
  await openS09(d.an);
  await myScore(d.an);
  await expectMine(d.an, { score: '26,5' });
  await openS09(d.dung);
  await myScore(d.dung);
  await expectMine(d.dung, { avgEx: '46,7', score: '14,0' });

  // 2. GV hides the Bài tập section of Bài 3 in class A. 3. "Làm mới".
  await hideExercises(gv, d.A.id, d.r.lessons[2]!);
  await refresh(d.an);
  await expectMine(d.an, { avgEx: '88,3', score: '26,5', submitted: '1/1' });
  // No group "Bài 3 – 再见": not in the "Bài" dropdown, not anywhere on the page.
  expect(await lessonOptions(d.an)).toEqual([LESSONS[0]]);
  await expect(d.an.locator('body')).not.toContainText(LESSONS[2]);
  await expect(hiddenNote(d.an)).toHaveCount(1);
  await expect(hiddenNote(d.an)).toHaveText('Nội dung đã ẩn: 2 bộ bài tập · 175 điểm');
  await expect(hiddenNote(d.an).getByRole('link')).toHaveCount(0);
  await expect(d.an.getByRole('link').filter({ hasText: 'Nội dung đã ẩn' })).toHaveCount(0);
  await evidence(d.an, 'TC-016', 1);

  await refresh(d.dung);
  await expectMine(d.dung, { avgEx: '70,0', score: '21,0' });
  await expect(hiddenNote(d.dung)).toHaveCount(1);
  await expect(hiddenNote(d.dung)).toHaveText('Nội dung đã ẩn: 1 bộ bài tập · 80 điểm');
  await evidence(d.dung, 'TC-016', 2);

  // 4. Shown again: Bài 3 is back with names, states and points; no hidden line.
  await hideExercises(gv, d.A.id, d.r.lessons[2]!, false);
  await refresh(d.an);
  expect(await lessonOptions(d.an)).toEqual([LESSONS[0], LESSONS[2]]);
  await chooseLesson(d.an, LESSONS[2]);
  await expect(mySetRow(d.an, 'Luyện từ mới')).toContainText('Đã có điểm');
  await expect(mySetRow(d.an, 'Luyện từ mới').locator('.rk-row__pts')).toHaveText('100/100');
  await expect(mySetRow(d.an, 'Luyện mẫu câu')).toContainText('Đã có điểm');
  await expect(mySetRow(d.an, 'Luyện mẫu câu').locator('.rk-row__pts')).toHaveText('75/100');
  await expect(hiddenNote(d.an)).toHaveCount(0);
  await evidence(d.an, 'TC-016', 3);
  await refresh(d.dung);
  await chooseLesson(d.dung, LESSONS[2]);
  const s3b = mySetRow(d.dung, 'Luyện mẫu câu');
  await expect(s3b).toContainText('Quá hạn');
  await expect(s3b.locator('.rk-row__pts')).toHaveText('0/100');
  await expectMine(d.dung, { avgEx: '46,7', score: '14,0' });
  await expect(hiddenNote(d.dung)).toHaveCount(0);
  await evidence(d.dung, 'TC-016', 4);
});
