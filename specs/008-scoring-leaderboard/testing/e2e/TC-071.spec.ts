import { expect, test } from '@playwright/test';
import {
  LESSONS, chooseLesson, closeOpened, evidence, expectMine, gvPage, hiddenNote, hideExercises, lessonOptions, myScore, openS09,
  setsGroup, tc016Data, useClockReset,
} from './helpers';

test.afterEach(closeOpened);

useClockReset();

test('[008:AC-11.3] TC-071 the hidden-content line is the same for every Bài of the dropdown', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page: gv } = await gvPage(browser);
  // TC-016 data with Bài 3 hidden in class A (An: 2 counted sets · 175 points there).
  const d = await tc016Data(browser, gv);
  await hideExercises(gv, d.A.id, d.r.lessons[2]!);

  // 1. "Điểm của tôi", each Bài of the dropdown in turn.
  await openS09(d.an);
  await myScore(d.an);
  const options = await lessonOptions(d.an);
  expect(options).not.toContain(LESSONS[2]);
  expect(options.length).toBeGreaterThan(0);
  for (const [k, lesson] of options.entries()) {
    await chooseLesson(d.an, lesson);
    await expect(hiddenNote(d.an)).toHaveCount(1);
    await expect(hiddenNote(d.an)).toHaveText('Nội dung đã ẩn: 2 bộ bài tập · 175 điểm');
    // At the end of the "Bài tập" group, under the list of the chosen Bài.
    const last = setsGroup(d.an).locator(':scope > *').last();
    await expect(last).toHaveText('Nội dung đã ẩn: 2 bộ bài tập · 175 điểm');
    await evidence(d.an, 'TC-071', k + 1);
  }
  await expectMine(d.an, { avgEx: '88,3', score: '26,5' });
});
