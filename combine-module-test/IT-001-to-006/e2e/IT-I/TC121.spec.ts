/* eslint-disable @typescript-eslint/no-explicit-any -- IT scripts read untyped API JSON */
import { expect, test } from '@playwright/test';
import {
  GV_VIEW,
  HV_VIEW,
  MIN,
  ORIGIN,
  api,
  card,
  clockTo,
  doExamOnScreen,
  doSetOnScreen,
  mailedPassword,
  newPage,
  openS09,
  shot,
  uiLogin,
  useItCleanup,
  vn,
} from './helpers';

useItCleanup();

const GV_NAME = 'Cô Vũ Mai';
const GV_EMAIL = 'i.vu.mai@sat.dev';
const HV_NAME = 'Trần Minh';
const HV_EMAIL = 'i.tran.minh@sat.dev';
const CUR = 'HSK1 Giao tiếp IT-I01';
const LESSON = 'Bài 1 · 你好';
const STEP = 'Chào hỏi';
const SET = 'Bộ 1 · Chào hỏi';
const CLASS = 'Lớp HSK1-I01 Sáng';
const EXAM = 'Kiểm tra giữa kỳ HSK1 IT-I01';
const POINTS = ['5', '2', '2', '1'];

test('TC121 [001:AC-1.1] [001:AC-7.1] [002:AC-9.4] [003:AC-5.3] [003:AC-21.3] [004:AC-14.1] [005:AC-14.1] [005:AC-15.3] [006:AC-3.4] [006:AC-8.3] [008:AC-1.1] [008:AC-7.2] Smoke toàn chuỗi phía HV: GV mới đăng ký → tạo + kích hoạt HV → giáo trình/Bài/bước/bộ → xuất bản → lớp → hạn → bài thi → HV học S03, làm S05, thi S08 → S09 87,0 hạng 1', async ({
  browser,
}) => {
  test.setTimeout(420_000);
  const gv = (await newPage(browser, GV_VIEW)).page;
  // Precondition: throttles cleared, server at 09:00 VN. The TC's day 30/10/2026 is already past in real time and the clock
  // is never moved backwards, so the whole scenario runs one day later: 31/10/2026 09:00, class from 31/10, Hạn nộp 01/11,
  // exam 31/10 09:30–10:30 — every date of the data and of the expected strings shifted by +1 day.
  await gv.request.delete('/api/dev/throttles', { headers: { Origin: ORIGIN } });
  await clockTo(gv, vn('2026-10-31', '09:00:00'));

  // 1. A01 → "Đăng ký tài khoản giáo viên" → A02 → "Tạo tài khoản".
  await gv.goto('/dang-nhap');
  await gv.getByRole('link', { name: 'Đăng ký tài khoản giáo viên' }).click();
  await gv.getByLabel('Họ tên').fill(GV_NAME);
  await gv.getByLabel('Email').fill(GV_EMAIL);
  await gv.getByLabel('Mật khẩu', { exact: true }).fill('MaiHSK2026');
  await gv.getByLabel('Xác nhận mật khẩu').fill('MaiHSK2026');
  await gv.getByRole('button', { name: 'Tạo tài khoản' }).click();
  await expect(gv).toHaveURL(/\/gv$/, { timeout: 15_000 });
  await shot(gv, 'TC121', '1-T01');
  expect((await api<any>(gv, 'GET', '/api/classes')).items).toHaveLength(0);
  for (const [k, path] of ['/gv/lop-hoc', '/gv/giao-trinh', '/gv/hoc-vien'].entries()) {
    await gv.goto(path);
    await expect(gv.locator('.empty').first()).toBeVisible();
    await shot(gv, 'TC121', `1-${k + 1}`);
  }

  // 2. T11 "Thêm học viên" (Trần Minh) → "Kích hoạt".
  await gv.goto('/gv/hoc-vien');
  await gv.getByRole('button', { name: 'Thêm học viên' }).first().click();
  const add = gv.getByRole('dialog', { name: 'Thêm học viên' });
  await add.getByLabel('Họ tên').fill(HV_NAME);
  await add.getByLabel('Email').fill(HV_EMAIL);
  await add.getByRole('button', { name: 'Thêm học viên' }).click();
  await expect(add.getByText(HV_NAME).first()).toBeVisible();
  await add.getByRole('button', { name: 'Đóng', exact: true }).last().click();
  const hvRow = gv.locator('tbody tr', { hasText: HV_EMAIL });
  await hvRow.getByRole('button', { name: `Kích hoạt ${HV_NAME}` }).click();
  await expect(hvRow).toContainText(/Đang gửi email|Đã kích hoạt/);
  await shot(gv, 'TC121', '2a');
  await expect
    .poll(
      async () => {
        await gv.reload();
        return hvRow.innerText();
      },
      { timeout: 30_000 },
    )
    .toContain('Đã kích hoạt');
  await shot(gv, 'TC121', 2);

  // 3. The activation mail.
  const mails = (
    await api<any>(gv, 'GET', `/api/dev/outbox?to=${encodeURIComponent(HV_EMAIL)}&tag=activation`)
  ).emails as any[];
  expect(mails.map((m) => m.subject)).toEqual(['[SAT] Tài khoản học tập của bạn đã sẵn sàng']);
  const password = await mailedPassword(gv, HV_EMAIL);
  expect(password).toHaveLength(10);

  // 4. T05 "Tạo giáo trình"; T06 "Thêm bài".
  await gv.goto('/gv/giao-trinh');
  await gv.getByRole('button', { name: 'Tạo giáo trình' }).first().click();
  const cd = gv.getByRole('dialog', { name: 'Tạo giáo trình' });
  await cd.getByLabel('Tên').fill(CUR);
  await cd.getByRole('button', { name: 'HSK1', exact: true }).click();
  await cd.getByRole('button', { name: 'Tạo giáo trình' }).click();
  await expect(gv).toHaveURL(/\/gv\/giao-trinh\/[0-9a-f]{24}$/);
  const curId = /giao-trinh\/([0-9a-f]{24})/.exec(gv.url())![1]!;
  await gv.getByRole('button', { name: 'Thêm bài' }).last().click();
  const ld = gv.getByRole('dialog', { name: 'Thêm bài' });
  await ld.getByLabel('Tên bài').fill(LESSON);
  await ld.getByRole('button', { name: 'Thêm bài' }).click();
  await expect(gv).toHaveURL(/\/bai\/[0-9a-f]{24}$/);
  const lessonId = /bai\/([0-9a-f]{24})/.exec(gv.url())![1]!;
  await gv.goto(`/gv/giao-trinh/${curId}`);
  await expect(gv.getByRole('heading', { name: CUR })).toBeVisible();
  await expect(gv.getByText(LESSON).first()).toBeVisible();
  await shot(gv, 'TC121', 4);

  // 5. T07 tab "Bài học": step "Chào hỏi" with a text block, "Xuất bản".
  await gv.goto(`/gv/giao-trinh/${curId}/bai/${lessonId}/bai-hoc`);
  await gv.getByRole('button', { name: 'Thêm bước học' }).click();
  const step = gv.getByRole('region', { name: 'Bước học 1' });
  await step.getByLabel('Tên bước học').fill(STEP);
  await step.getByRole('textbox', { name: 'Nội dung khối 1' }).click();
  await gv.keyboard.type('你好 nǐ hǎo — Xin chào');
  await step.getByRole('button', { name: 'Xuất bản' }).click();
  await expect(step.getByText('Đã xuất bản', { exact: true }).first()).toBeVisible();
  await shot(gv, 'TC121', 5);

  // 6. Tab "Bài tập": "Bộ 1 · Chào hỏi", 4 MCQ (5/2/2/1, A), linked to "Chào hỏi", "Xuất bản"; then "Xuất bản bài".
  await gv.getByRole('tab', { name: /^Bài tập/ }).click();
  await gv
    .getByRole('toolbar', { name: 'Phần Bài tập' })
    .getByRole('button', { name: 'Thêm bộ bài tập' })
    .click();
  const setBlock = gv.getByRole('region', { name: 'Bộ bài tập 1', exact: true });
  await setBlock.getByLabel('Tiêu đề', { exact: true }).fill(SET);
  for (let n = 1; n <= 4; n++) {
    if (n > 1) {
      await setBlock.getByRole('button', { name: 'Thêm câu hỏi' }).click();
      await gv.getByRole('menuitem', { name: 'Trắc nghiệm', exact: true }).click();
    }
    const q = setBlock.getByRole('region', { name: `Câu ${n}`, exact: true });
    await q.getByLabel('Đề bài').fill(`Câu ${n}: 你好?`);
    await q.getByRole('textbox', { name: 'Phương án A' }).fill('Xin chào');
    await q.getByRole('textbox', { name: 'Phương án B' }).fill('Tạm biệt');
    await q.getByRole('radio', { name: 'Đáp án đúng A' }).check();
    await q.getByLabel('Điểm', { exact: true }).fill(POINTS[n - 1]!);
  }
  await setBlock.getByLabel('Bước học liên kết').selectOption({ label: `${STEP} (Đã xuất bản)` });
  await setBlock.getByRole('button', { name: 'Xuất bản' }).click();
  await expect(setBlock.getByText('Đã xuất bản', { exact: true }).first()).toBeVisible();
  await gv
    .getByRole('button', { name: /^Xuất bản bài/ })
    .first()
    .click();
  const pd = gv.getByRole('dialog');
  await pd.getByRole('button', { name: 'Xuất bản bài' }).click();
  await expect(pd).toBeHidden();
  await expect(gv.getByRole('button', { name: /^Xuất bản bài/ })).toHaveCount(0);
  await gv.goto(`/gv/giao-trinh/${curId}`);
  await expect(gv.locator('.cur-row', { hasText: LESSON })).toContainText('Đã xuất bản');
  await shot(gv, 'TC121', 6);

  // 7. T02 "Tạo lớp".
  await gv.goto('/gv/lop-hoc');
  await gv.getByRole('button', { name: 'Tạo lớp' }).first().click();
  await gv.getByLabel('Tên lớp').fill(CLASS);
  await gv.getByRole('button', { name: 'Chọn ngày' }).click();
  await gv.getByRole('button', { name: '31 tháng 10 năm 2026', exact: true }).click();
  await gv.getByRole('button', { name: 'Tiếp tục ›' }).click();
  await gv.getByRole('checkbox', { name: HV_NAME }).check();
  await gv.getByRole('button', { name: 'Tiếp tục ›' }).click();
  await gv.getByLabel('Tìm giáo trình').fill(CUR);
  await gv.getByRole('radio', { name: new RegExp(CUR) }).click();
  await gv.getByRole('button', { name: 'Tiếp tục ›' }).click();
  await gv.getByRole('button', { name: 'Tạo lớp' }).click();
  await expect(gv).toHaveURL(/\/gv\/lop-hoc\/[0-9a-f]{24}$/);
  const classId = /lop-hoc\/([0-9a-f]{24})/.exec(gv.url())![1]!;
  await expect(gv.getByRole('heading', { name: new RegExp(CLASS) })).toContainText('Đang học');
  await expect(gv.getByText('Sĩ số 1/100').first()).toBeVisible();
  await shot(gv, 'TC121', 7);

  // 8. T04 tab "Nội dung": "Đặt hạn" of the set → 01/11/2026 (shifted +1 day) → "Áp dụng".
  await gv.getByRole('tab', { name: 'Nội dung' }).click();
  await gv.getByRole('button', { name: new RegExp(`^Hạn nộp ${SET}`) }).click();
  const pop = gv.getByRole('dialog', { name: `Hạn nộp ${SET}` });
  for (let i = 0; i < 3 && !(await pop.getByRole('button', { name: '1 tháng 11 năm 2026', exact: true }).count()); i++)
    await pop.getByRole('button', { name: 'Tháng sau' }).click();
  await pop.getByRole('button', { name: '1 tháng 11 năm 2026', exact: true }).click();
  await pop.getByRole('button', { name: 'Áp dụng' }).click();
  await expect(
    gv.getByText('Đã đặt hạn nộp 23:59 01/11/2026. Nhắc học viên chưa làm lúc 08:00 ngày hạn.'),
  ).toBeVisible();
  await shot(gv, 'TC121', 8);

  // 9. T10 "Tạo bài thi": 4 MCQ 5/2/2/1, class, 31/10/2026 09:30, 45, 10:30 (shifted +1 day), "Lên lịch".
  await gv.goto('/gv/bai-thi');
  await gv.getByRole('button', { name: 'Tạo bài thi' }).first().click();
  await gv.getByLabel('Tên bài thi').fill(EXAM);
  for (let n = 1; n <= 4; n++) {
    await gv.getByRole('button', { name: 'Thêm câu hỏi' }).click();
    await gv.getByRole('menuitem', { name: 'Trắc nghiệm', exact: true }).click();
    const q = gv.getByRole('region', { name: `Câu ${n}`, exact: true });
    await q.getByLabel('Đề bài').fill(`Câu ${n}: 你好?`);
    await q.getByRole('textbox', { name: 'Phương án A' }).fill('A. Xin chào');
    await q.getByRole('textbox', { name: 'Phương án B' }).fill('B. Tạm biệt');
    await q.getByRole('radio', { name: 'Đáp án đúng A' }).check();
    await q.getByLabel('Điểm', { exact: true }).fill(POINTS[n - 1]!);
  }
  await gv.getByRole('button', { name: 'Chọn lớp…' }).click();
  await gv.getByRole('group', { name: 'Chọn lớp được giao' }).getByText(CLASS).click();
  await gv.getByLabel('Giờ mở').fill('31/10/2026 09:30');
  await gv.getByLabel('Thời lượng (phút)').fill('45');
  await gv.getByLabel('Giờ đóng').fill('31/10/2026 10:30');
  await gv.getByRole('button', { name: 'Lên lịch' }).click();
  await expect(gv.getByRole('status').filter({ hasText: 'Đã lên lịch' })).toHaveText(
    'Đã lên lịch · mở lúc 09:30 31/10/2026',
  );
  await shot(gv, 'TC121', 9);

  // 10. HV signs in; S01 → S02 → S11 → S03 "Chào hỏi" → "Luyện tập: Bộ 1 · Chào hỏi".
  const hv = (await newPage(browser, HV_VIEW)).page;
  await uiLogin(hv, HV_EMAIL, password);
  await expect(hv).toHaveURL(/\/hv$/);
  const classCard = hv.getByRole('link', { name: new RegExp(CLASS) }).first();
  await expect(classCard).toBeVisible();
  await shot(hv, 'TC121', '10-S01');
  await classCard.click();
  await hv
    .getByRole('link', { name: new RegExp(LESSON) })
    .first()
    .click();
  await hv.getByRole('tab', { name: /Bài học/ }).click();
  await hv
    .getByRole('link', { name: new RegExp(STEP) })
    .first()
    .click();
  await expect(hv.getByText(/Bước 1\/1/).first()).toBeVisible();
  await expect(hv.getByText('你好', { exact: false }).first()).toBeVisible();
  await shot(hv, 'TC121', '10-S03');
  await hv
    .getByRole('link', { name: `Luyện tập: ${SET}` })
    .or(hv.getByRole('button', { name: `Luyện tập: ${SET}` }))
    .first()
    .click();
  await expect(hv).toHaveURL(new RegExp(`/hv/lop/${classId}/bai-tap/`));
  await expect(hv.getByText('Chưa làm').first()).toBeVisible();
  await expect(hv.getByText(/01\/11/).first()).toBeVisible();
  await shot(hv, 'TC121', 10);

  // 11. S05: "Bắt đầu làm", A A B A, "Nộp bài" ×2 → S06.
  await hv.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await doSetOnScreen(hv, ['A', 'A', 'B', 'A']);
  await expect(hv.getByText('8 / 10 điểm (80%)')).toBeVisible();
  await shot(hv, 'TC121', 11);

  // 12. +30 min (09:30): S07 "Vào thi" → "Bắt đầu làm bài", A A A B, "Nộp bài" ×2.
  await api(gv, 'POST', '/api/dev/clock', { advanceMs: 30 * MIN });
  await hv.goto('/hv/bai-thi');
  await card(hv, EXAM).getByRole('button', { name: 'Vào thi' }).click();
  await hv.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  await doExamOnScreen(hv, ['A', 'A', 'A', 'B']);
  await expect(hv.getByLabel('90/100')).toBeVisible();
  await expect(hv.getByText('9 / 10 điểm')).toBeVisible();
  await shot(hv, 'TC121', 12);

  // 13. S09: "Xếp hạng", then "Điểm của tôi".
  await openS09(hv);
  await expect(hv.getByRole('combobox', { name: 'Chọn lớp' })).toHaveCount(0);
  await expect(hv.locator('.rk-pod--1 .rk-pod__name')).toContainText(HV_NAME);
  await expect(hv.locator('.rk-pod--1 .rk-pod__pts')).toContainText('87,0');
  await expect(hv.locator('.rk-pod--1 .rk-no__medal')).toHaveText('Vàng');
  await expect(hv.getByRole('link', { name: 'Vị trí của tôi' })).toContainText('Hạng 1/1');
  await shot(hv, 'TC121', '13a');
  await hv.getByRole('radio', { name: 'Điểm của tôi' }).click();
  const sum = hv.getByRole('region', { name: 'Tóm tắt Điểm của tôi' });
  await expect(
    sum
      .locator('.rk-cell', { has: hv.getByText('TB bài tập', { exact: true }) })
      .locator('.rk-cell__v'),
  ).toHaveText('80,0');
  await expect(
    sum
      .locator('.rk-cell', { has: hv.getByText('TB bài thi', { exact: true }) })
      .locator('.rk-cell__v'),
  ).toHaveText('90,0');
  await expect(sum).toContainText('30% × 80,0 + 70% × 90,0 = 87,0');
  await shot(hv, 'TC121', 13);
});
