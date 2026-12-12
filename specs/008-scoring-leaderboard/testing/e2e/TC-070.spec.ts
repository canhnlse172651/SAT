import { expect, test } from '@playwright/test';
import { GV_VIEW, HV_VIEW, closeOpened, evidence, examsGroup, gvPage, hvPage, lessonPicker, myExamRow, myScore, openS09, setsGroup, summary, tc067Data } from './helpers';

test.afterEach(closeOpened);

test('[008:AC-11.17] [008:AC-11.18] TC-070 "Bài tập" and "Bài thi" side by side from 1024 px, stacked below', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page: gv } = await gvPage(browser);
  const { An, Y } = await tc067Data(browser, gv, { examY: true });

  // 1. 1280 px: under the summary, "Bài tập" (dropdown + list) left and "Bài thi" (Y) right, side by side.
  const { page: wide } = await hvPage(browser, An, GV_VIEW);
  await openS09(wide);
  await myScore(wide);
  await expect(setsGroup(wide).locator(lessonPicker(wide))).toBeVisible();
  await expect(myExamRow(wide, Y!.name)).toBeVisible();
  const [h1, s1, e1] = [await summary(wide).boundingBox(), await setsGroup(wide).boundingBox(), await examsGroup(wide).boundingBox()];
  expect(s1!.y).toBeGreaterThanOrEqual(h1!.y + h1!.height);
  expect(e1!.y).toBeGreaterThanOrEqual(h1!.y + h1!.height);
  expect(Math.abs(s1!.y - e1!.y)).toBeLessThan(2); // same row
  expect(s1!.x + s1!.width).toBeLessThanOrEqual(e1!.x); // "Bài tập" left of "Bài thi"
  await evidence(wide, 'TC-070', 1);

  // 2. 390 px: "Bài tập" then "Bài thi", stacked.
  const { page: narrow } = await hvPage(browser, An, HV_VIEW);
  await openS09(narrow);
  await myScore(narrow);
  const [h2, s2, e2] = [await summary(narrow).boundingBox(), await setsGroup(narrow).boundingBox(), await examsGroup(narrow).boundingBox()];
  expect(s2!.y).toBeGreaterThanOrEqual(h2!.y + h2!.height);
  expect(e2!.y).toBeGreaterThanOrEqual(s2!.y + s2!.height);
  expect(Math.abs(s2!.x - e2!.x)).toBeLessThan(2);
  await evidence(narrow, 'TC-070', 2);
});
