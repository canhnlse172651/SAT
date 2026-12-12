import { expect, test } from '@playwright/test';
import {
  S01,
  S06,
  SEED,
  SEED_PW,
  SET_TITLE,
  T04,
  api,
  blankPage,
  buttonPath,
  call,
  clockTo,
  curriculum,
  gvPage,
  hvPage,
  newClass,
  outbox,
  reloginGv,
  seedIds,
  setDeadline,
  shot,
  useCleanup,
  GV_VIEW,
  ORIGIN,
} from './helpers';

useCleanup();

test('TC063 [003:AC-14.5] [005:AC-21.9] [003:AC-25.4] [003:AC-14.6] [001:AC-16.2] Link "Làm bài ngay" của hv1 bị chuyển cho hv3 (không thuộc lớp) → "Bạn không thuộc lớp này…" về S01; GV workspace khác mở T04 → A05', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'E16');
  const cls = await newClass(gv, g.cur, [ids.hv1], 'Lớp HSK1-E16 Sáng');
  await setDeadline(gv, cls.id, g.set, '2026-10-31');

  // 1. Sweep; hv1's mail.
  await clockTo(gv, '2026-10-31T08:00:30');
  await reloginGv(gv);
  await api(gv, 'POST', '/api/dev/classes/reminders/run', { reset: true });
  const mails = await outbox(gv, SEED.hv1, 'deadline_reminder');
  expect(mails).toHaveLength(1);
  expect(mails[0].subject).toContain(cls.name);
  const link = buttonPath(mails[0]);

  // 2. hv3 opens hv1's link.
  const hv3 = await hvPage(browser, ids.hv3);
  await hv3.goto(link);
  await expect(hv3.getByText('Bạn không thuộc lớp này hoặc lớp không còn tồn tại')).toBeVisible();
  await expect(hv3).toHaveURL(new RegExp(`${S01}$`));
  await expect(hv3).toHaveTitle(/Lớp của tôi/);
  await expect(hv3.getByText(SET_TITLE)).toHaveCount(0);
  await expect(hv3.getByText(/Hạn nộp|Hạn hôm nay/)).toHaveCount(0);
  await shot(hv3, 'TC063', 2);

  // 3. hv3 opens S06 directly.
  await hv3.goto(S06(cls.id, g.set));
  await expect(hv3.getByText('Bạn không thuộc lớp này hoặc lớp không còn tồn tại')).toBeVisible();
  await expect(hv3).toHaveURL(new RegExp(`${S01}$`));
  await expect(hv3.getByText(/điểm \(/)).toHaveCount(0);
  await shot(hv3, 'TC063', 3);

  // 4. Thầy Bình registers at A02 (another browser) and opens T04 of Cô Lan's class.
  const binh = await blankPage(browser, GV_VIEW);
  await call(binh, 'DELETE', '/api/dev/throttles');
  await binh.goto('/dang-ky');
  const a02 = binh.locator('[data-screen="A02"]');
  await a02.getByLabel('Họ tên').fill('Thầy Bình');
  await a02.getByLabel('Email').fill('binh.it@sat.dev');
  await a02.getByLabel('Mật khẩu', { exact: true }).fill('BinhHSK2026');
  await a02.getByLabel('Xác nhận mật khẩu').fill('BinhHSK2026');
  await a02.getByRole('button', { name: /Đăng ký|Tạo tài khoản/ }).click();
  await expect(binh).toHaveURL(/\/gv/);
  await binh.goto(T04(cls.id));
  await expect(binh.getByText('Không tìm thấy nội dung bạn yêu cầu.')).toBeVisible();
  await expect(binh.getByText(cls.name)).toHaveCount(0);
  await expect(binh.getByText('Học viên Một')).toHaveCount(0);
  await expect(binh.getByText('31/10/2026')).toHaveCount(0);
  await shot(binh, 'TC063', 4);
  void SEED_PW;
  void ORIGIN;
});
