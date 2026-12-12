import { expect, test } from '@playwright/test';
import {
  S05,
  T04,
  T11,
  T16,
  acceptLeave,
  blankPage,
  choose,
  clockTo,
  curriculum,
  goToQuestion,
  gvPage,
  newClass,
  newStudent,
  reloginGv,
  s05,
  scheduledExam,
  seedIds,
  setDeadline,
  shot,
  startAndSave,
  t11Action,
  t11Row,
  t16Row,
  uiLogin,
  useCleanup,
  hvPage,
} from './helpers';

useCleanup();

const EXAM = 'Kiểm tra giữa kỳ HSK1 IT-G06';

test('TC076 [001:AC-13.2] [001:AC-3.3] [005:AC-14.8] [006:AC-13.3] [003:AC-8.1] Xóa HV chỉ có lượt làm dở bộ bài tập và kết quả "Không làm bài" của bài thi → xóa được, phiên HV kết thúc, HV biến mất khỏi lớp và T16', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'G06');
  const linh = await newStudent(gv, 'Phan Linh', 'g.phan.linh@sat.dev');
  const cls = await newClass(gv, g.cur, [linh.id, ids.hv1], 'Lớp HSK1-G06 Sáng');
  await setDeadline(gv, cls.id, g.set, '2026-12-15');
  const ex = await scheduledExam(gv, {
    name: EXAM,
    classIds: [cls.id],
    opensAt: '2026-10-31T09:00:00',
    dur: 30,
    closesAt: '2026-10-31T10:00:00',
  });
  await startAndSave(await hvPage(browser, linh.id), cls.id, g.set, g.content, ['Xin chào', null]);

  // 1. 10:00:30 31/10: T16.
  await clockTo(gv, '2026-10-31T10:00:30');
  await reloginGv(gv);
  await gv.goto(T16(ex.id, cls.id));
  await expect(t16Row(gv, linh.id)).toContainText('Không làm bài · 0/100');
  await expect(t16Row(gv, ids.hv1)).toContainText('Không làm bài · 0/100');
  await shot(gv, 'TC076', 1);

  // 2. Phan Linh signs in and continues S05.
  const hv = await blankPage(browser);
  acceptLeave(hv);
  await hv.goto(S05(cls.id, g.set));
  await uiLogin(hv, linh.email, linh.password);
  await expect(hv).toHaveURL(new RegExp(`${S05(cls.id, g.set)}$`));
  const main = s05(hv);
  await expect(main.locator('.hv-row__chips .chip').first()).toHaveText('Đang làm');
  await main.getByRole('button', { name: 'Tiếp tục làm' }).click();
  await goToQuestion(hv, 1);
  await expect(hv.getByRole('radio', { name: /Xin chào$/ })).toBeChecked();
  await goToQuestion(hv, 2);
  await hv.waitForTimeout(1200);
  await shot(hv, 'TC076', 2);

  // 3. T11: delete Phan Linh.
  await gv.goto(T11);
  await t11Action(gv, 'Xóa', 'Phan Linh');
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Xóa' }).click();
  await expect(t11Row(gv, 'Phan Linh')).toHaveCount(0);
  await expect(gv.getByText('Học viên đã có bài nộp nên không thể xóa')).toHaveCount(0);
  await shot(gv, 'TC076', 3);

  // 4. Phan Linh chooses "Cảm ơn".
  await choose(hv, 'Cảm ơn');
  await expect(hv).toHaveURL(/\/dang-nhap/, { timeout: 10_000 });
  await expect(hv.getByText('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')).toBeVisible();
  await shot(hv, 'TC076', 4);

  // 5. Old password.
  await uiLogin(hv, linh.email, linh.password);
  await expect(hv.getByText('Email hoặc mật khẩu không đúng.')).toBeVisible();
  await shot(hv, 'TC076', 5);

  // 6. T04 tab Học viên, T16.
  await gv.goto(T04(cls.id, 'hoc-vien'));
  await expect(gv.getByRole('row', { name: /Học viên Một/ })).toBeVisible();
  await expect(gv.getByRole('row', { name: /Phan Linh/ })).toHaveCount(0);
  await expect(gv.getByText('Sĩ số 1/100').first()).toBeVisible();
  await shot(gv, 'TC076', 6);
  await gv.goto(T16(ex.id, cls.id));
  await expect(t16Row(gv, ids.hv1)).toBeVisible();
  await expect(gv.locator('tr[data-sid]')).toHaveCount(1);
  await expect(gv.getByText('Phan Linh')).toHaveCount(0);
  await shot(gv, 'TC076', '6b');
});
