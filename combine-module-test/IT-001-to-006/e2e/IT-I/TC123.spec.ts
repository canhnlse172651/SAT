/* eslint-disable @typescript-eslint/no-explicit-any -- IT scripts read untyped API JSON */
import { expect, test } from '@playwright/test';
import {
  GV_VIEW,
  HV_VIEW,
  ORIGIN,
  a05,
  api,
  call,
  clockTo,
  curriculum,
  ensureGv,
  gvPage,
  hvPage,
  i02Data,
  mailedPassword,
  newPage,
  shot,
  submitExam,
  uiLogin,
  useItCleanup,
  vn,
} from './helpers';

useItCleanup();

const NF = 'Không tìm thấy nội dung bạn yêu cầu.';

test('TC123 [001:AC-16.2] [002:AC-17.2] [003:AC-14.5] [005:AC-21.9] [006:AC-16.1] [006:AC-16.2] [008:AC-9.2] [008:AC-9.4] Smoke cô lập workspace: Thầy Bình và HV của Thầy Bình mở đường dẫn giáo trình, Bài, lớp, bài thi, bài nộp, xếp hạng của Cô Lan đều bị chặn', async ({
  browser,
}) => {
  test.setTimeout(240_000);
  const { page: gv } = await gvPage(browser);
  // Cô Lan's I02 data (as the GV smoke): reuse it when TC122 already made it in this run.
  const classes = await api<any>(gv, 'GET', '/api/classes?limit=100');
  let lan: { cur: string; lesson: string; set: string; cls: string; exam: string; hv1: string };
  const existing = (classes.items ?? []).find((c: any) => c.name === 'Lớp HSK1-I02 Sáng');
  if (existing) {
    const cls = await api<any>(gv, 'GET', `/api/classes/${existing.id}`);
    const curId = cls.curriculum?.id ?? cls.curriculumId;
    const curDoc = await api<any>(gv, 'GET', `/api/curricula/${curId}`);
    const lesson = (curDoc.lessons ?? []).find((l: any) => l.name === 'Bài 1 · 你好').id;
    const l = await api<any>(gv, 'GET', `/api/lessons/${lesson}`);
    const set = l.items.find((i: any) => i.section === 'exercise').id;
    const exams = await api<any>(gv, 'GET', '/api/exams');
    const exam = exams.items.find((e: any) => e.name === 'Kiểm tra giữa kỳ HSK1 IT-I02').id;
    const hv1 = (await api<any>(gv, 'GET', '/api/students?limit=100')).items.find(
      (s: any) => s.email === 'hv1@sat.dev',
    ).id;
    lan = { cur: curId, lesson, set, cls: existing.id, exam, hv1 };
  } else {
    await clockTo(gv, vn('2026-10-31', '09:00:00'));
    await ensureGv(gv);
    const d = await i02Data(browser, gv, async (id) => (await hvPage(browser, id)).page);
    await clockTo(gv, vn('2026-10-31', '09:05:30'));
    await submitExam(d.hv1, d.exam.id, d.examContent, [0, 0, 1, 0]);
    lan = {
      cur: d.cur,
      lesson: d.lesson,
      set: d.set,
      cls: d.cls.id,
      exam: d.exam.id,
      hv1: d.ids.hv1,
    };
  }
  const LAN_NAMES = [
    'HSK1 Giao tiếp IT-I02',
    'Lớp HSK1-I02 Sáng',
    'Kiểm tra giữa kỳ HSK1 IT-I02',
    'Học viên Một',
    'Học viên Hai',
  ];

  // Thầy Bình (A02) with HV "Đỗ Quang" (activated) in his own class "Lớp HSK1-I03 Bình".
  const binh = (await newPage(browser, GV_VIEW)).page;
  await binh.request.delete('/api/dev/throttles', { headers: { Origin: ORIGIN } });
  const reg = await call(binh, 'POST', '/api/auth/register', {
    displayName: 'Thầy Bình',
    email: 'binh.it@sat.dev',
    password: 'BinhHSK2026',
    passwordConfirm: 'BinhHSK2026',
  });
  if (reg.status !== 201) await uiLogin(binh, 'binh.it@sat.dev', 'BinhHSK2026');
  const dq = await api<{ id: string }>(binh, 'POST', '/api/students', {
    displayName: 'Đỗ Quang',
    email: 'i.do.quang@sat.dev',
  });
  await api(binh, 'POST', `/api/students/${dq.id}/activate`);
  await expect
    .poll(async () => (await api<any>(binh, 'GET', `/api/students/${dq.id}`)).status, {
      timeout: 20_000,
    })
    .toBe('active');
  const dqPassword = await mailedPassword(binh, 'i.do.quang@sat.dev');
  const bc = await curriculum(binh, 'HSK1 Giao tiếp IT-I03');
  await api(binh, 'POST', '/api/classes', {
    name: 'Lớp HSK1-I03 Bình',
    startDate: '2026-10-26',
    curriculumId: bc.cur,
    studentIds: [dq.id],
    createKey: crypto.randomUUID(),
  });
  await binh.context().clearCookies();

  // 1. Thầy Bình signs in; T02, T05, T10, T11.
  await uiLogin(binh, 'binh.it@sat.dev', 'BinhHSK2026');
  await expect(binh).toHaveURL(/\/gv/);
  for (const [k, path] of [
    '/gv/lop-hoc',
    '/gv/giao-trinh',
    '/gv/bai-thi',
    '/gv/hoc-vien',
  ].entries()) {
    await binh.goto(path);
    await binh.waitForLoadState('networkidle');
    for (const n of LAN_NAMES) await expect(binh.getByText(n)).toHaveCount(0);
    await shot(binh, 'TC123', `1-${k + 1}`);
  }
  await binh.goto('/gv/lop-hoc');
  await expect(binh.getByText('Lớp HSK1-I03 Bình').first()).toBeVisible();

  // 2. Direct links to Cô Lan's T06, T07, T04, T22, T16, T14.
  const links = [
    `/gv/giao-trinh/${lan.cur}`,
    `/gv/giao-trinh/${lan.cur}/bai/${lan.lesson}/bai-hoc`,
    `/gv/lop-hoc/${lan.cls}`,
    `/gv/bai-thi/${lan.exam}`,
    `/gv/bai-thi/${lan.exam}/ket-qua?lop=${lan.cls}`,
    `/gv/bai-nop?lop=${lan.cls}&hv=${lan.hv1}&bo=${lan.set}`,
  ];
  for (const [k, path] of links.entries()) {
    await binh.goto(path);
    await expect(a05(binh), path).toBeVisible();
    await expect(binh.getByText(NF)).toBeVisible();
    for (const n of LAN_NAMES) await expect(binh.getByText(n), `${path} leaks ${n}`).toHaveCount(0);
    await shot(binh, 'TC123', `2-${k + 1}`);
  }

  // 3. T04 tab "Xếp hạng" of Cô Lan's class.
  await binh.goto(`/gv/lop-hoc/${lan.cls}?tab=xep-hang`);
  await expect(a05(binh)).toBeVisible();
  await shot(binh, 'TC123', 3);
  await expect
    .soft(binh.getByText('Không tìm thấy lớp.'), '008 AC-9.4 "Không tìm thấy lớp."')
    .toBeVisible();

  // 4. Đỗ Quang signs in; S02 and S05 of Cô Lan's class.
  const dqPage = (await newPage(browser, HV_VIEW)).page;
  await uiLogin(dqPage, 'i.do.quang@sat.dev', dqPassword);
  await expect(dqPage).toHaveURL(/\/hv/);
  for (const [k, path] of [
    `/hv/lop/${lan.cls}`,
    `/hv/lop/${lan.cls}/bai-tap/${lan.set}`,
  ].entries()) {
    await dqPage.goto(path);
    await expect(
      dqPage.getByText('Bạn không thuộc lớp này hoặc lớp không còn tồn tại'),
    ).toBeVisible();
    await shot(dqPage, 'TC123', `4-${k + 1}`);
    await expect(dqPage).toHaveURL(/\/hv$/, { timeout: 10_000 });
    await expect(dqPage.getByText('Lớp HSK1-I03 Bình').first()).toBeVisible();
    await expect(dqPage.getByText('Lớp HSK1-I02 Sáng')).toHaveCount(0);
  }

  // 5. S08 of Cô Lan's exam.
  await dqPage.goto(`/hv/bai-thi/${lan.exam}`);
  await expect(a05(dqPage)).toBeVisible();
  await expect(dqPage.getByText(NF)).toBeVisible();
  await expect(dqPage.getByText('Câu 1: 你好?')).toHaveCount(0);
  await shot(dqPage, 'TC123', 5);

  // 6. S09 of Cô Lan's class.
  await dqPage.goto(`/hv/xep-hang?lop=${lan.cls}`);
  await dqPage.waitForLoadState('networkidle');
  await shot(dqPage, 'TC123', 6);
  await expect(dqPage.getByText('Không tìm thấy lớp.')).toBeVisible();
  await expect(dqPage.getByText('Học viên Một')).toHaveCount(0);
});
