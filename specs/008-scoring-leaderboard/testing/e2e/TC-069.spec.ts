import { expect, test } from '@playwright/test';
import { LESSONS, chooseLesson, chosenLesson, closeOpened, evidence, gvPage, myScore, openS09, rankingSeg, refresh, tc067Data } from './helpers';

test.afterEach(closeOpened);

test('[008:AC-11.16] TC-069 the chosen Bài is kept within the visit and chosen again after a class change', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page: gv } = await gvPage(browser);
  const { an: hv, A, B } = await tc067Data(browser, gv, { classB: true });

  await openS09(hv, A.id);
  await myScore(hv);
  // 1. Bài 3.
  await chooseLesson(hv, LESSONS[2]);
  expect(await chosenLesson(hv)).toBe(LESSONS[2]);
  // 2. "Xếp hạng" and back: still Bài 3.
  await rankingSeg(hv);
  await myScore(hv);
  expect(await chosenLesson(hv)).toBe(LESSONS[2]);
  // 3. "Làm mới": still Bài 3.
  await refresh(hv);
  expect(await chosenLesson(hv)).toBe(LESSONS[2]);
  await evidence(hv, 'TC-069', 1);
  // 4. Class B, then back to A, "Điểm của tôi": chosen again by AC-11.14 → Bài 2 (first Bài with a set "Chưa làm").
  const picker = hv.getByRole('combobox', { name: 'Chọn lớp' });
  await picker.selectOption(B!.id);
  await expect(hv.getByRole('button', { name: 'Làm mới' })).toBeEnabled();
  await picker.selectOption(A.id);
  await expect(hv.getByRole('button', { name: 'Làm mới' })).toBeEnabled();
  await rankingSeg(hv);
  await myScore(hv);
  await evidence(hv, 'TC-069', 2);
  expect(await chosenLesson(hv)).toBe(LESSONS[1]);
});
