import { expect, test } from '@playwright/test';
import { closeOpened, evidence, examsGroup, gvPage, hvPage, lessonPicker, myScore, newClass, openS09, people, r1, setsGroup } from './helpers';

test.afterEach(closeOpened);

test('[008:AC-11.6] [008:AC-11.9] TC-055 nothing to count yet', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page: gv } = await gvPage(browser);
  const { An } = await people(gv, ['An']);
  const r = await r1(gv);
  await newClass(gv, r.cur, [An]);
  const { page: hv } = await hvPage(browser, An);
  await openS09(hv);
  await myScore(hv);
  await expect(setsGroup(hv).getByText('Lớp chưa có bài tập nào để tính điểm.')).toBeVisible();
  await expect(lessonPicker(hv)).toHaveCount(0);
  await expect(setsGroup(hv).locator('.rk-row')).toHaveCount(0);
  await expect(examsGroup(hv).getByText('Lớp chưa có bài thi nào.')).toBeVisible();
  await expect(examsGroup(hv).locator('.rk-row')).toHaveCount(0);
  await evidence(hv, 'TC-055', 1);
});
