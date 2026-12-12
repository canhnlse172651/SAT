import { expect, test } from '@playwright/test';
import { LESSONS, chosenLesson, closeOpened, evidence, gvPage, myScore, openS09, submitScore, tc067Data } from './helpers';

test.afterEach(closeOpened);

test('[008:AC-11.14] TC-068 the "Bài" dropdown starts on the first Bài with a set "Chưa làm", else on the last Bài', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page: gv } = await gvPage(browser);
  const { an: hv, r, A } = await tc067Data(browser, gv);

  // 1. S09 → "Điểm của tôi": Bài 2 (Bài 1 is all submitted).
  await openS09(hv);
  await myScore(hv);
  expect(await chosenLesson(hv)).toBe(LESSONS[1]);
  await evidence(hv, 'TC-068', 1);

  // 2. An submits S2b, S3a, S3b; S09 again → "Điểm của tôi": Bài 3 (no set "Chưa làm" left → the last Bài).
  for (const k of ['S2b', 'S3a', 'S3b'] as const) await submitScore(hv, A.id, r.sets[k], 8, 10);
  await openS09(hv);
  await myScore(hv);
  expect(await chosenLesson(hv)).toBe(LESSONS[2]);
  await evidence(hv, 'TC-068', 2);
});
