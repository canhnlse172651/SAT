import { expect, test } from '@playwright/test';
import {
  LESSON,
  S01,
  S05,
  T04,
  call,
  choose,
  curriculum,
  goToQuestion,
  gvPage,
  hvPage,
  newClass,
  s05,
  saveStatus,
  seedIds,
  setDeadline,
  setRow,
  shot,
  useCleanup,
} from './helpers';

useCleanup();

const NOT_MEMBER = 'Bạn không thuộc lớp này hoặc lớp không còn tồn tại';
const CLASS = 'Lớp HSK1-G09 Sáng';

test('TC079 [005:AC-21.9] [003:AC-14.5] [003:AC-8.5] [003:AC-8.6] [003:AC-8.3] Regression BUG-005-TC-130: gỡ HV khỏi lớp khi HV đang làm S05 → lần lưu kế tiếp "Bạn không thuộc lớp này…" và về S01; thêm lại → tiếp tục với câu đã lưu', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'G09');
  const cls = await newClass(gv, g.cur, [ids.hv1], CLASS);
  await setDeadline(gv, cls.id, g.set, '2026-11-05');
  const hv = await hvPage(browser, ids.hv1);
  const main = s05(hv);
  await hv.goto(S05(cls.id, g.set));
  await main.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await choose(hv, 'Xin chào');
  await expect(saveStatus(hv)).toHaveText('Đã lưu');
  await goToQuestion(hv, 2);
  await hv.waitForTimeout(1200);

  // 1. T04 tab Học viên → "Gỡ khỏi lớp" at Học viên Một.
  await gv.goto(T04(cls.id, 'hoc-vien'));
  await expect(gv.getByText('Sĩ số 1/100').first()).toBeVisible();
  await gv.getByRole('button', { name: 'Gỡ khỏi lớp: Học viên Một' }).click();
  const dlg = gv.getByRole('alertdialog');
  await expect(dlg).toContainText(
    `Gỡ Học viên Một khỏi lớp ${CLASS}? Học viên sẽ không còn thấy lớp này.`,
  );
  await shot(gv, 'TC079', 1);

  // 2. Confirm.
  await dlg.getByRole('button', { name: 'Gỡ khỏi lớp' }).click();
  await expect(gv.getByRole('row', { name: /Học viên Một/ })).toHaveCount(0);
  await expect(gv.getByText('Sĩ số 0/100').first()).toBeVisible();
  await shot(gv, 'TC079', 2);

  // 3. ≥ 5 s later the HV (still on S05) chooses "Cảm ơn".
  await hv.waitForTimeout(5000);
  await choose(hv, 'Cảm ơn');
  await expect(hv.getByText(NOT_MEMBER).first()).toBeVisible();
  await hv.waitForTimeout(1500);
  await shot(hv, 'TC079', 3);
  await expect.soft(hv, 'HV is taken to S01').toHaveURL(new RegExp(`${S01}$`), { timeout: 5000 });
  await expect.soft(main.getByText('谢谢?'), 'question no longer shown').toHaveCount(0);
  await expect.soft(hv.getByText('Bộ 1 · Chào hỏi'), 'set title no longer shown').toHaveCount(0);
  // S01 has no card of the class.
  await hv.goto(S01);
  await expect(hv).toHaveTitle(/Lớp của tôi/);
  await expect(hv.getByRole('link', { name: new RegExp(CLASS) })).toHaveCount(0);
  await shot(hv, 'TC079', '3b');

  // 4. S05 by its address.
  await hv.goto(S05(cls.id, g.set));
  await expect(hv.getByText(NOT_MEMBER).first()).toBeVisible();
  await expect(hv).toHaveURL(new RegExp(`${S01}$`));
  await expect(hv.getByText('你好?')).toHaveCount(0);
  await shot(hv, 'TC079', 4);

  // 5. "Thêm học viên" → Học viên Một → "Thêm (1)".
  await gv.getByRole('tabpanel').getByRole('button', { name: 'Thêm học viên' }).first().click();
  const add = gv.getByRole('dialog', { name: 'Thêm học viên' });
  await add
    .getByRole('group', { name: 'Học viên trong workspace' })
    .getByRole('checkbox', { name: 'Học viên Một' })
    .check();
  await add.getByRole('button', { name: 'Thêm (1)' }).click();
  await expect(gv.getByText('Đã thêm 1 học viên vào lớp')).toBeVisible();
  await shot(gv, 'TC079', 5);

  // 6. S01 → class → Bài 1 → tab Bài tập → set → "Tiếp tục làm".
  await hv.goto(S01);
  await hv.getByRole('link', { name: new RegExp(CLASS) }).click();
  await hv.getByRole('link', { name: new RegExp(LESSON) }).click();
  await hv.getByRole('tab', { name: /Bài tập/ }).click();
  await expect(setRow(hv)).toContainText('Đang làm');
  await setRow(hv).click();
  await main.getByRole('button', { name: 'Tiếp tục làm' }).click();
  await goToQuestion(hv, 1);
  await expect(hv.getByRole('radio', { name: /Xin chào$/ })).toBeChecked();
  await shot(hv, 'TC079', 6);
  const review = await call(hv, 'GET', `/api/learn/classes/${cls.id}/sets/${g.set}/review`);
  expect(review.body?.submitted ?? false, 'no submission recorded').toBe(false);
});
