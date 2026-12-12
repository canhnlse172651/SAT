import { expect, test } from '@playwright/test';
import {
  LESSONS, chooseLesson, closeOpened, ddmmyyyy, evidence, examsGroup, gvPage, lessonOptions, lessonPicker, myScore, mySetRow, openS09,
  setsGroup, summary, tc067Data, vnDay,
} from './helpers';

test.afterEach(closeOpened);

test('[008:AC-11.13] [008:AC-11.1] [008:AC-11.15] TC-067 the "Bài" dropdown lists the Bài with counted sets and switches the list in place', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page: gv } = await gvPage(browser);
  const { an: hv, r } = await tc067Data(browser, gv);
  const today = ddmmyyyy(await vnDay(gv));

  // 1. "Điểm của tôi". 2. The "Bài" dropdown: Bài 1, Bài 2, Bài 3 in Giáo trình order, no Bài 4 (S4a has no Hạn nộp).
  await openS09(hv);
  await myScore(hv);
  await expect(lessonPicker(hv)).toBeVisible();
  expect(await lessonOptions(hv)).toEqual([LESSONS[0], LESSONS[1], LESSONS[2]]);
  const before = { summary: await summary(hv).innerText(), exams: await examsGroup(hv).innerText() };
  // A marker on the page survives only if the page is not reloaded.
  await hv.evaluate(() => ((window as unknown as { __qa067: number }).__qa067 = 1));

  // 3. Bài 3: only S3a, S3b, both "Chưa làm" with their Hạn nộp; summary and "Bài thi" unchanged, no reload.
  await chooseLesson(hv, LESSONS[2]);
  await expect(lessonPicker(hv)).toHaveValue(r.lessons[2]!);
  await expect(setsGroup(hv).locator('.rk-row')).toHaveCount(2);
  for (const t of ['Luyện từ mới', 'Luyện mẫu câu']) {
    await expect(mySetRow(hv, t)).toContainText('Chưa làm');
    await expect(mySetRow(hv, t)).toContainText(`Hạn nộp ${today}`);
  }
  expect(await summary(hv).innerText()).toBe(before.summary);
  expect(await examsGroup(hv).innerText()).toBe(before.exams);
  expect(await hv.evaluate(() => (window as unknown as { __qa067?: number }).__qa067)).toBe(1);
  await evidence(hv, 'TC-067', 1);

  // 4. Bài 1: only S1a "Đã có điểm" "18/20 · 90%" "90/100".
  await chooseLesson(hv, LESSONS[0]);
  await expect(setsGroup(hv).locator('.rk-row')).toHaveCount(1);
  const s1a = mySetRow(hv, 'Luyện từ mới');
  await expect(s1a).toContainText('Đã có điểm');
  await expect(s1a).toContainText('18/20 · 90%');
  await expect(s1a.locator('.rk-row__pts')).toHaveText('90/100');
  expect(await summary(hv).innerText()).toBe(before.summary);
  expect(await hv.evaluate(() => (window as unknown as { __qa067?: number }).__qa067)).toBe(1);
  await evidence(hv, 'TC-067', 2);
});
