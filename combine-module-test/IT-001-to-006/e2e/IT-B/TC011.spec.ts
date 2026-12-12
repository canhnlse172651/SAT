import { expect, test } from '@playwright/test';
import {
  DAY,
  advanceClock,
  relogin,
  ensureCurriculum,
  lanPage,
  loginUi,
  newPage,
  outbox,
  resetClock,
  shot,
  wizardStep1,
} from './helpers';

test('TC011 [003:AC-3.4] [001:AC-8.3] [001:AC-7.6] [001:AC-3.3] [001:AC-7.1] [003:AC-8.8] [003:AC-12.1] [001:AC-11.1] Tạo HV mới từ T03 bước 2 (T12) → HV Chưa kích hoạt được chọn sẵn và vào lớp; chưa đăng nhập được; GV kích hoạt ở T11 → HV đăng nhập thấy lớp ở S01, ngày vào lớp giữ nguyên', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  try {
    await ensureCurriculum(lan, 'HSK1 Giao tiếp IT-B1', [
      { name: 'Bài 1 · 你好', steps: ['Chào hỏi'] },
    ]);

    // 1. T03 step 1 → step 2.
    await wizardStep1(lan, 'Lớp HSK1-B1 Sáng', '2026-10-30');
    await expect.soft(lan.getByText('Bước 2/4 · Thêm học viên', { exact: true })).toBeVisible();
    await shot(lan, 'TC011', 1);

    // 2. "Tạo học viên mới" → T12.
    await lan.getByRole('button', { name: 'Tạo học viên mới' }).first().click();
    const t12 = lan.getByRole('dialog', { name: 'Thêm học viên' });
    await t12.getByLabel('Họ tên').fill('Trần Minh');
    await t12.getByLabel('Email').fill('b.tran.minh@sat.dev');
    await t12.getByRole('button', { name: 'Thêm học viên' }).click();
    await expect(t12.getByText('Trần Minh', { exact: true }).first()).toBeVisible();
    await t12.getByRole('button', { name: 'Đóng', exact: true }).last().click();
    await expect(t12).toBeHidden();
    await expect.soft(lan.getByRole('heading', { name: 'Đã chọn (1)' })).toBeVisible();
    const list = lan.getByRole('group', { name: 'Học viên trong workspace' });
    await lan.getByLabel('Tìm học viên').fill('Trần Minh');
    await expect.soft(list.getByRole('checkbox', { name: 'Trần Minh' })).toBeChecked();
    await expect
      .soft(list.locator('.cls-pick-row').filter({ hasText: 'Trần Minh' }))
      .toContainText('Chưa kích hoạt');
    await shot(lan, 'TC011', 2);
    await lan.getByRole('button', { name: 'Quay lại', exact: true }).click();
    await expect.soft(lan.getByLabel('Tên lớp')).toHaveValue('Lớp HSK1-B1 Sáng');
    await lan.getByRole('button', { name: 'Tiếp tục ›' }).click();
    await expect(lan.getByText('Bước 2/4 · Thêm học viên', { exact: true })).toBeVisible();

    // 3. Step 3 → create → tab Học viên.
    await lan.getByRole('button', { name: 'Tiếp tục ›' }).click();
    await expect(lan.getByText(/^Bước 3\/4/)).toBeVisible();
    await lan.getByLabel('Tìm giáo trình').fill('HSK1 Giao tiếp IT-B1');
    await lan.getByRole('radio', { name: /HSK1 Giao tiếp IT-B1/ }).click();
    await lan.getByRole('button', { name: 'Tiếp tục ›' }).click();
    await lan.getByRole('button', { name: 'Tạo lớp' }).click();
    await expect
      .soft(lan.getByText('Đã tạo lớp «Lớp HSK1-B1 Sáng»', { exact: true }))
      .toBeVisible();
    await expect(lan).toHaveURL(/\/gv\/lop-hoc\/[0-9a-f]{24}$/);
    const L = lan.url().split('/').pop()!;
    await lan.getByRole('tab', { name: 'Học viên' }).click();
    const row = lan.getByRole('row').filter({ hasText: 'Trần Minh' });
    await expect.soft(row).toContainText('b.tran.minh@sat.dev');
    await expect.soft(row).toContainText('Chưa kích hoạt');
    await expect.soft(row).toContainText('30/10/2026');
    await expect
      .soft(lan.getByRole('tabpanel').getByText('Sĩ số 1/100', { exact: true }))
      .toBeVisible();
    await shot(lan, 'TC011', 3);

    // 4. HV cannot sign in yet.
    const { page: hv } = await newPage(browser, { width: 390, height: 844 });
    await hv.goto('/dang-nhap');
    await loginUi(hv, 'b.tran.minh@sat.dev', 'HocVien2026');
    await expect
      .soft(hv.getByText('Email hoặc mật khẩu không đúng.', { exact: true }))
      .toBeVisible();
    await shot(hv, 'TC011', 4);

    // 5. +1 day, "Kích hoạt Trần Minh".
    await advanceClock(lan, DAY);
    await relogin(lan); // GV sessions expire after 8 h idle; the clock moved 24 h.
    await lan.goto('/gv/hoc-vien');
    await lan.getByRole('button', { name: 'Kích hoạt Trần Minh' }).click();
    await expect
      .soft(lan.getByText('Đang gửi email đăng nhập tới b.tran.minh@sat.dev…', { exact: true }))
      .toBeVisible();
    await expect
      .poll(
        async () => {
          await lan.reload();
          return lan.getByRole('row').filter({ hasText: 'b.tran.minh@sat.dev' }).innerText({ timeout: 5000 });
        },
        { timeout: 30_000 },
      )
      .toContain('Đã kích hoạt');
    await shot(lan, 'TC011', 5);

    // 6. Activation mail.
    const mails = await outbox(lan, 'b.tran.minh@sat.dev', 'activation');
    expect(mails.length).toBeGreaterThan(0);
    const mail = mails[0];
    expect.soft(mail.subject).toBe('[SAT] Tài khoản học tập của bạn đã sẵn sàng');
    expect.soft(mail.text).toContain('Chào Trần Minh,');
    expect
      .soft(mail.text)
      .toContain('Giáo viên Cô Lan đã tạo cho bạn một tài khoản học tập trên SAT.');
    const pw = /Mật khẩu:\s*(\S+)/.exec(mail.text)?.[1] ?? '';
    expect(pw).not.toBe('');

    // 7. HV signs in → S01 → S02.
    await hv.goto('/dang-nhap');
    await loginUi(hv, 'b.tran.minh@sat.dev', pw);
    await expect.soft(hv).toHaveURL(/\/hv$/);
    const card = hv.getByRole('link', { name: /Lớp HSK1-B1 Sáng/ });
    await expect.soft(card).toContainText('Đang học');
    await expect.soft(card).toContainText('HSK1 Giao tiếp IT-B1');
    await expect.soft(card.locator('.hsk')).toHaveText('HSK1');
    await shot(hv, 'TC011', '7a');
    await card.click();
    await expect.soft(hv.getByText('Bài 1 · 你好').first()).toBeVisible();
    await shot(hv, 'TC011', '7b');

    // 8. T04 tab Học viên + T11 Số lớp.
    await lan.goto(`/gv/lop-hoc/${L}?tab=hoc-vien`);
    const row2 = lan.getByRole('row').filter({ hasText: 'Trần Minh' });
    await expect.soft(row2).toContainText('Đã kích hoạt');
    await expect.soft(row2).toContainText('30/10/2026');
    await expect
      .soft(lan.getByRole('tabpanel').getByText('Sĩ số 1/100', { exact: true }))
      .toBeVisible();
    await shot(lan, 'TC011', '8a');
    await lan.goto('/gv/hoc-vien');
    await lan.getByLabel('Tìm học viên').fill('b.tran.minh');
    const t11 = lan.getByRole('row').filter({ hasText: 'b.tran.minh@sat.dev' });
    await expect.soft(t11.locator('td.r.num').first()).toHaveText('1');
    await shot(lan, 'TC011', '8b');
  } finally {
    await resetClock(lan);
  }
});
