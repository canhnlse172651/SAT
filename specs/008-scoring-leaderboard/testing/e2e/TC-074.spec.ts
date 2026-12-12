import { expect, test } from '@playwright/test';
import { closeOpened, evidence, gvPage, hvPage, learnRanking, lockStudent, newClass, openS09, r1, removeFromClass, stageFigures, student, uid } from './helpers';

test.afterEach(closeOpened);

test('[008:AC-7.9] [008:AC-7.5] TC-074 one figure per HV counted in N, also before anyone has points', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page: gv } = await gvPage(browser);
  // Class B: 6 activated HV (the 6th locked), 1 "Chưa kích hoạt", 1 removed from the class; nobody has points.
  const t = uid();
  const act: string[] = [];
  for (let k = 0; k < 6; k++) act.push(await student(gv, `TC-074 HV${k + 1} ${t}`));
  const inactive = await student(gv, `TC-074 Chưa kích hoạt ${t}`, { activate: false });
  const removed = await student(gv, `TC-074 Đã gỡ ${t}`);
  const r = await r1(gv);
  const B = await newClass(gv, r.cur, [...act, inactive, removed]);
  await lockStudent(gv, act[5]!);
  await removeFromClass(gv, B.id, removed);

  // 1. One HV opens S09 of class B. 2. Count the figures of `data-figures`; check the API answer.
  const { page: hv } = await hvPage(browser, act[0]!);
  await openS09(hv);
  const codes = await stageFigures(hv);
  expect(codes).toHaveLength(6);
  await expect(hv.locator('.rk-scene')).toHaveAttribute('data-figure-count', '6');
  await expect(hv.getByText('Chưa có học viên nào có điểm. Hãy làm bài tập để ghi điểm đầu tiên!')).toBeVisible();
  await evidence(hv, 'TC-074', 1);
  const body = await learnRanking(hv, B.id);
  expect(body.total).toBe(6);
  expect(body.top).toHaveLength(0);
  expect(body.figures.podium.length + body.figures.crowd.length).toBe(6);
  expect(body.figures.crowd.filter((c: { me: boolean }) => c.me)).toHaveLength(1);
});
