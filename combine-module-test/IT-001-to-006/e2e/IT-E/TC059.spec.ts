import { expect, test } from '@playwright/test';
import {
  S02,
  S05,
  SEED,
  SEED_PW,
  api,
  acceptLeave,
  blankPage,
  buttonPath,
  clockTo,
  curriculum,
  gvPage,
  newClass,
  outbox,
  reloginGv,
  s05,
  seedIds,
  setDeadline,
  shot,
  uiLogin,
  useCleanup,
} from './helpers';

useCleanup();

test('TC059 [003:AC-25.4] [003:AC-25.2] [003:AC-25.1] [001:AC-5.5] [005:AC-14.1] Nút "Làm bài ngay": thư 1 bộ → S05 (qua A01 khi chưa đăng nhập), thư 2 bộ → S02 của lớp', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'E12', { set2: true });
  const am = await newClass(gv, g.cur, [ids.hv1], 'Lớp HSK1-E12 Sáng');
  const pm = await newClass(gv, g.cur, [ids.hv1], 'Lớp HSK1-E12 Chiều');
  await setDeadline(gv, am.id, g.set, '2026-10-31');
  await setDeadline(gv, pm.id, g.set, '2026-10-31');
  await setDeadline(gv, pm.id, g.setB!, '2026-10-31');

  // 1. 08:00:30 31/10, sweep, hv1's mails.
  await clockTo(gv, '2026-10-31T08:00:30');
  await reloginGv(gv);
  await api(gv, 'POST', '/api/dev/classes/reminders/run', { reset: true });
  const mails = await outbox(gv, SEED.hv1, 'deadline_reminder');
  expect(mails).toHaveLength(2);
  const mAm = mails.find((m) => m.subject.endsWith(am.name))!;
  const mPm = mails.find((m) => m.subject.endsWith(pm.name))!;
  expect(mPm.text).toContain(
    'Hôm nay (31/10/2026) là hạn nộp 2 bộ bài tập của lớp Lớp HSK1-E12 Chiều mà bạn chưa nộp:',
  );
  const i1 = mPm.text.indexOf('- Bộ 1 · Chào hỏi');
  const i2 = mPm.text.indexOf('- Bộ 2 · Cảm ơn');
  expect(i1).toBeGreaterThan(-1);
  expect(i2).toBeGreaterThan(i1);
  expect(mPm.text.match(/Bài 1 · 你好 · Hạn nộp 23:59 31\/10\/2026/g)).toHaveLength(2);

  // 2. Signed-out browser opens the 1-set mail's button.
  const hv = await blankPage(browser);
  acceptLeave(hv);
  await hv.goto(buttonPath(mAm));
  await expect(hv).toHaveURL(/\/dang-nhap/);
  await expect(hv.locator('[data-screen="A01"]')).toBeVisible();
  await shot(hv, 'TC059', 2);

  // 3. Sign in at A01 → straight to S05 of Bộ 1 in Lớp Sáng.
  await uiLogin(hv, SEED.hv1, SEED_PW);
  await expect(hv).toHaveURL(new RegExp(`${S05(am.id, g.set)}$`));
  const main = s05(hv);
  await expect(main.getByText('Hạn hôm nay', { exact: true })).toBeVisible();
  await expect(main.locator('.hv-row__chips .chip').first()).toHaveText('Chưa làm');
  await expect(main.getByRole('button', { name: 'Bắt đầu làm' })).toBeVisible();
  await shot(hv, 'TC059', 3);

  // 4. The 2-set mail's button (signed in) → S02 of Lớp Chiều.
  await hv.goto(buttonPath(mPm));
  await expect(hv).toHaveURL(new RegExp(`${S02(pm.id)}$`));
  await expect(hv.getByRole('heading', { name: pm.name })).toBeVisible();
  await shot(hv, 'TC059', 4);
});
