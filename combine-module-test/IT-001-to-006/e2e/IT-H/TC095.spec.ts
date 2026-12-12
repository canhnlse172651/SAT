import { expect, test } from '@playwright/test';
import {
  GV_VIEW,
  ORIGIN,
  S08,
  T16,
  T22,
  a05,
  api,
  clockTo,
  curriculum,
  gvPage,
  hvPage,
  newClass,
  newPage,
  scheduledExam,
  seedHv,
  shot,
  uiLogin,
  useItCleanup,
  vn,
} from './helpers';

useItCleanup();

test('TC095 [006:AC-16.1] [006:AC-16.2] [001:AC-16.2] [001:AC-16.3] [005:AC-20.5] Cô lập bài thi: GV workspace khác mở T22/T16/T14 → A05; HV không thuộc lớp được giao mở S08 → A05; HV mở T16 → S01', async ({
  browser,
}) => {
  const { page: gv } = await gvPage(browser);
  const ids = await seedHv(gv);
  const { cur } = await curriculum(gv, 'HSK1 Giao tiếp IT-H14');
  const sang = await newClass(gv, 'Lớp HSK1-H14 Sáng', cur, [ids.hv1]);
  await newClass(gv, 'Lớp HSK1-H14 Chiều', cur, []);
  const NAME = 'Kiểm tra giữa kỳ HSK1 IT-H14';
  const ex = await scheduledExam(gv, {
    name: NAME,
    classIds: [sang.id],
    opensAt: vn('2026-10-31', '09:00'),
    dur: 45,
    closesAt: vn('2026-10-31', '11:00'),
  });
  // hv1 submitted at 09:10 through the real 006 API (Câu 1 right, Câu 2 wrong → 50/100).
  const stored = await api<any>(gv, 'GET', `/api/exams/${ex.id}`);
  const [q1, q2] = stored.content.questions;
  const answers = { [q1.id]: { optionIds: [q1.options[0].id] }, [q2.id]: { optionIds: [q2.options[1].id] } };
  await clockTo(gv, vn('2026-10-31', '09:10:00'));
  const hv1 = (await hvPage(browser, ids.hv1)).page;
  const holder = `h${Date.now()}xxxxxxxxxxxx`.slice(0, 40);
  await api(hv1, 'POST', `/api/learn/exams/${ex.id}/start`, { holder });
  await api(hv1, 'POST', `/api/learn/exams/${ex.id}/submit`, { holder, submitKey: `k${Date.now()}xxxxxxxxxx`, answers });
  // Thầy Bình registered at A02.
  const binh = (await newPage(browser, GV_VIEW)).page;
  await binh.request.delete('/api/dev/throttles', { headers: { Origin: ORIGIN } });
  const reg = await binh.request.post('/api/auth/register', {
    headers: { Origin: ORIGIN },
    data: {
      displayName: 'Thầy Bình',
      email: 'binh.it@sat.dev',
      password: 'BinhHSK2026',
      passwordConfirm: 'BinhHSK2026',
    },
  });
  expect([201, 409]).toContain(reg.status());
  await binh.context().clearCookies();

  // 1. Thầy Bình signs in and opens T22 of Cô Lan's exam.
  await uiLogin(binh, 'binh.it@sat.dev', 'BinhHSK2026');
  await expect(binh).toHaveURL(/\/gv/);
  await binh.goto(T22(ex.id));
  await expect(a05(binh)).toBeVisible();
  await expect(binh.getByText('Không tìm thấy nội dung').first()).toBeVisible();
  await expect(binh.getByText(NAME)).toHaveCount(0);
  await expect(binh.getByText('你好?')).toHaveCount(0);
  await shot(binh, 'TC095', 1);

  // 2. T16 of the class.
  await binh.goto(T16(ex.id, sang.id));
  await expect(a05(binh)).toBeVisible();
  await expect(binh.getByText('Học viên Một')).toHaveCount(0);
  await expect(binh.getByText('50/100')).toHaveCount(0);
  await shot(binh, 'TC095', 2);

  // 3. T14 of hv1's submission.
  await binh.goto(`/gv/bai-nop?thi=${ex.id}&lop=${sang.id}&hv=${ids.hv1}`);
  await expect(a05(binh)).toBeVisible();
  await expect(binh.getByText('Học viên Một')).toHaveCount(0);
  await expect(binh.getByText('Câu trả lời:')).toHaveCount(0);
  await shot(binh, 'TC095', 3);

  // 4. hv3 (not in an assigned class) opens S08.
  const hv3 = (await newPage(browser, { width: 390, height: 844 })).page;
  await uiLogin(hv3, 'hv3@sat.dev', 'HocVien2026');
  await expect(hv3).toHaveURL(/\/hv/);
  await hv3.goto(S08(ex.id));
  await expect(a05(hv3)).toBeVisible();
  await expect(hv3.getByText('Không tìm thấy nội dung').first()).toBeVisible();
  await expect(hv3.getByText(NAME)).toHaveCount(0);
  await shot(hv3, 'TC095', 4);

  // 5. hv1 opens T16.
  await hv1.goto(T16(ex.id, sang.id));
  await expect(hv1).toHaveURL(/\/hv$/);
  await expect(hv1.getByRole('heading', { name: 'Lớp của tôi' }).first()).toBeVisible();
  await expect(hv1.getByText('50/100')).toHaveCount(0);
  await shot(hv1, 'TC095', 5);
});
