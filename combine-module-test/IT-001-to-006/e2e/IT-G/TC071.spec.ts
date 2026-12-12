import { expect, test } from '@playwright/test';
import {
  S03,
  T04,
  T11,
  curriculum,
  gvPage,
  hvPage,
  newClass,
  newStudent,
  shot,
  t11Action,
  t11Row,
  uiLogin,
  useCleanup,
} from './helpers';

useCleanup();

const LOCKED = 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ giáo viên của bạn.';

test('TC071 [001:AC-12.2] [001:AC-12.3] [001:AC-3.4] [004:AC-13.2] [003:AC-8.1] GV khóa HV đang xem S03 → thao tác kế tiếp về A01 "Tài khoản của bạn đã bị khóa…"; đăng nhập lại bị từ chối; HV vẫn trong lớp với nhãn "Đã khóa"', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const g = await curriculum(gv, 'G01', { step2: true });
  const ha = await newStudent(gv, 'Lê Thu Hà', 'g.le.thu.ha@sat.dev');
  const cls = await newClass(gv, g.cur, [ha.id], 'Lớp HSK1-G01 Sáng');
  const hv = await hvPage(browser, ha.id);
  await hv.goto(S03(cls.id, g.step));
  await expect(hv.getByRole('button', { name: /^Tiếp/ })).toBeVisible();

  // 1. T11 → "Khóa tài khoản Lê Thu Hà".
  await gv.goto(T11);
  await t11Action(gv, 'Khóa tài khoản', 'Lê Thu Hà');
  const dlg = gv.getByRole('alertdialog');
  await expect(dlg).toContainText('Lê Thu Hà');
  await expect(dlg).toContainText('g.le.thu.ha@sat.dev');
  await expect(dlg).toContainText('Học viên sẽ bị đăng xuất khỏi mọi thiết bị.');
  await shot(gv, 'TC071', 1);

  // 2. Confirm.
  await dlg.getByRole('button', { name: 'Khóa tài khoản' }).click();
  await expect(t11Row(gv, 'Lê Thu Hà')).toContainText('Đã khóa');
  await shot(gv, 'TC071', 2);

  // 3. The HV presses "Tiếp" on S03.
  await hv.getByRole('button', { name: /^Tiếp/ }).click();
  await expect(hv).toHaveURL(/\/dang-nhap/);
  await expect(hv.getByText(LOCKED)).toBeVisible();
  await expect(hv.getByRole('heading', { name: 'Cảm ơn' })).toHaveCount(0);
  await expect(hv.getByText('谢谢 xièxie — Cảm ơn')).toHaveCount(0);
  await shot(hv, 'TC071', 3);

  // 4. Sign in again with the current password.
  await uiLogin(hv, ha.email, ha.password);
  await expect(hv.locator('[data-screen="A01"]').getByText(LOCKED)).toBeVisible();
  await expect(hv).toHaveURL(/\/dang-nhap/);
  await shot(hv, 'TC071', 4);

  // 5. T04 tab Học viên.
  await gv.goto(T04(cls.id, 'hoc-vien'));
  const row = gv.getByRole('row', { name: /Lê Thu Hà/ });
  await expect(row).toContainText('Đã khóa');
  await expect(gv.getByText('Sĩ số 1/100').first()).toBeVisible();
  await shot(gv, 'TC071', 5);
});
