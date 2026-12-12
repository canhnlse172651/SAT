import { expect, test } from '@playwright/test';
import {
  S05,
  T11,
  choose,
  curriculum,
  goToQuestion,
  gvPage,
  hvPage,
  newClass,
  newStudent,
  outbox,
  passwordIn,
  s05,
  saveStatus,
  setDeadline,
  shot,
  t11Action,
  t11Row,
  uiLogin,
  useCleanup,
} from './helpers';

useCleanup();

test('TC073 [001:AC-12.1] [001:AC-5.4] [001:AC-17.2] [001:AC-3.3] [005:AC-14.7] GV "Đặt lại mật khẩu" khi HV đang làm S05 → phiên kết thúc, mật khẩu cũ bị từ chối, mật khẩu mới từ thư new_password đăng nhập được và quay lại S05 với bài làm dở', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const g = await curriculum(gv, 'G03');
  const bao = await newStudent(gv, 'Ngô Bảo', 'g.ngo.bao@sat.dev');
  const cls = await newClass(gv, g.cur, [bao.id], 'Lớp HSK1-G03 Sáng');
  await setDeadline(gv, cls.id, g.set, '2026-11-05');
  const hv = await hvPage(browser, bao.id);
  const main = s05(hv);
  await hv.goto(S05(cls.id, g.set));
  await main.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await choose(hv, 'Xin chào');
  await expect(saveStatus(hv)).toHaveText('Đã lưu');

  // 1. T11 → "Đặt lại mật khẩu Ngô Bảo".
  await gv.goto(T11);
  await t11Action(gv, 'Đặt lại mật khẩu', 'Ngô Bảo');
  const dlg = gv.getByRole('alertdialog');
  for (const t of [
    'Ngô Bảo',
    'g.ngo.bao@sat.dev',
    'Học viên sẽ bị đăng xuất khỏi mọi thiết bị.',
    'Mật khẩu mới sẽ được gửi tới email của học viên.',
  ])
    await expect(dlg).toContainText(t);
  await shot(gv, 'TC073', 1);

  // 2. Confirm.
  await dlg.getByRole('button', { name: 'Đặt lại mật khẩu' }).click();
  await expect(gv.getByText('Mật khẩu mới đang được gửi tới g.ngo.bao@sat.dev.')).toBeVisible();
  await expect(t11Row(gv, 'Ngô Bảo')).toContainText(/Đang gửi email|Đã kích hoạt/);
  await shot(gv, 'TC073', 2);
  await expect(t11Row(gv, 'Ngô Bảo'))
    .toContainText('Đã kích hoạt', { timeout: 30_000 })
    .catch(async () => {
      await gv.reload();
      await expect(t11Row(gv, 'Ngô Bảo')).toContainText('Đã kích hoạt', { timeout: 30_000 });
    });
  await shot(gv, 'TC073', '2b');

  // 3. The HV goes to Câu 2 and chooses "Cảm ơn".
  await goToQuestion(hv, 2);
  await choose(hv, 'Cảm ơn').catch(() => undefined);
  await expect(hv).toHaveURL(/\/dang-nhap/, { timeout: 10_000 });
  await expect(hv.getByText('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')).toBeVisible();
  await shot(hv, 'TC073', 3);

  // 4. Old password.
  await uiLogin(hv, bao.email, bao.password);
  await expect(hv.getByText('Email hoặc mật khẩu không đúng.')).toBeVisible();
  await shot(hv, 'TC073', 4);

  // 5. The new-password mail.
  const mails = await outbox(gv, bao.email, 'new_password');
  expect(mails).toHaveLength(1);
  expect(mails[0].subject).toBe('[SAT] Mật khẩu mới cho tài khoản của bạn');
  expect(mails[0].text).toContain('Chào Ngô Bảo,');
  expect(mails[0].text).toContain(
    'Giáo viên Cô Lan đã đặt lại mật khẩu tài khoản SAT của bạn. Mật khẩu cũ không còn dùng được.',
  );
  const fresh = passwordIn(mails[0]);
  expect(fresh).not.toBe('');

  // 6. New password → back to S05 "Đang làm".
  await uiLogin(hv, bao.email, fresh);
  await expect(hv).toHaveURL(new RegExp(`${S05(cls.id, g.set)}$`));
  await expect(main.locator('.hv-row__chips .chip').first()).toHaveText('Đang làm');
  await expect(main.getByRole('heading', { name: 'Bộ 1 · Chào hỏi' })).toBeVisible();
  await shot(hv, 'TC073', 6);

  // 7. "Tiếp tục làm" → Câu 1.
  await main.getByRole('button', { name: 'Tiếp tục làm' }).click();
  await goToQuestion(hv, 1);
  await expect(hv.getByRole('radio', { name: /Xin chào$/ })).toBeChecked();
  await goToQuestion(hv, 2);
  await expect(hv.getByRole('radio', { checked: true })).toHaveCount(0);
  await shot(hv, 'TC073', 7);
});
