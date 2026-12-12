import { expect, test } from '@playwright/test';
import {
  B1,
  GV_VIEW,
  HV_VIEW,
  ORIGIN,
  api,
  apiSubmitSet,
  boardRows,
  call,
  curriculum,
  gvAt,
  hvPage,
  itHooks,
  loginA01,
  newClass,
  newCtx,
  newStudent,
  openS09,
  resetClock,
  seeded,
  setDeadline,
  settle,
  shot,
  tableRows,
} from './helpers';

itHooks();

test('TC116 [008:AC-9.4] [008:AC-9.2] [008:AC-9.5] [008:AC-7.5] [001:AC-16.2] [001:AC-1.1] Cô lập workspace: Thầy Bình mở T04 "Xếp hạng" lớp Cô Lan → "Không tìm thấy lớp."; HV của Thầy Bình bị chặn; chưa đăng nhập → A01 rồi quay lại đúng tab', async ({
  browser,
}) => {
  const gv = await gvAt(browser, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J21', [{ name: B1.name, sets: B1.sets }]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const sang = await newClass(gv, 'Lớp HSK1-J21 Sáng', cur.cur, [ids.hv1]);
  await setDeadline(gv, sang, s1.id, '2026-10-31');
  await apiSubmitSet(await hvPage(browser, ids.hv1), sang, s1, 'AAAB'); // 9 → 27,0

  // Second workspace: Thầy Bình registers at A02 (API of A02), his HV Đỗ Quang, his class.
  const binhCtx = await newCtx(browser, GV_VIEW);
  const binh = await binhCtx.newPage();
  await call(binh, 'DELETE', '/api/dev/throttles');
  const reg = await call(binh, 'POST', '/api/auth/register', {
    displayName: 'Thầy Bình',
    email: 'binh.it@sat.dev',
    password: 'BinhHSK2026',
    passwordConfirm: 'BinhHSK2026',
  });
  expect(reg.status, JSON.stringify(reg.body)).toBe(201);
  const quang = await newStudent(binh, 'Đỗ Quang', 'j.do.quang@sat.dev', { activate: true });
  const curB = await api(binh, 'POST', '/api/curricula', {
    name: 'HSK1 Giao tiếp IT-J21 Bình',
    hsk: 1,
  });
  const lopB = await newClass(binh, 'Lớp HSK1-J21 Bình', curB.id, [quang]);
  const mails = (await api(binh, 'GET', '/api/dev/outbox?to=j.do.quang@sat.dev&tag=activation'))
    .emails as { text: string }[];
  const quangPw = /Mật khẩu\W+([A-Za-z0-9]{10})/.exec(mails[0]!.text)?.[1];
  expect(quangPw, mails[0]?.text).toBeTruthy();
  await binhCtx.clearCookies();

  // 1. Signed out: T04 tab "Xếp hạng" of Cô Lan's class → A01 → sign in → back on that tab.
  const ctx = await newCtx(browser, GV_VIEW);
  const page = await ctx.newPage();
  await page.goto(`/gv/lop-hoc/${sang}?tab=xep-hang`);
  await expect(page.locator('[data-screen="A01"]')).toBeVisible();
  await expect(page).toHaveURL(/\/dang-nhap\?returnTo=/);
  await shot(page, 'TC116', 1);
  await call(page, 'DELETE', '/api/dev/throttles');
  await loginA01(page, 'lan@sat.dev', 'LanHSK2026');
  await expect(page).toHaveURL(new RegExp(`/gv/lop-hoc/${sang}\\?tab=xep-hang$`));
  await expect(page.locator('[data-screen="T04-xep-hang"]')).toBeVisible();
  await settle(page);
  const t1 = await tableRows(page);
  expect(t1.map((r) => [r.name, r.score])).toEqual([['Học viên Một', '27,0']]);
  await shot(page, 'TC116', 2);

  // 2. Sign out; Thầy Bình signs in and opens the same URL.
  await ctx.clearCookies();
  await page.goto('/dang-nhap');
  await call(page, 'DELETE', '/api/dev/throttles');
  await loginA01(page, 'binh.it@sat.dev', 'BinhHSK2026');
  await expect(page.locator('[data-screen="A01"]')).toHaveCount(0);
  await page.goto(`/gv/lop-hoc/${sang}?tab=xep-hang`);
  await expect(page.getByText('Không tìm thấy lớp.', { exact: true })).toBeVisible();
  for (const s of ['Lớp HSK1-J21 Sáng', 'Học viên Một', '27,0'])
    await expect(page.locator('body'), s).not.toContainText(s);
  await shot(page, 'TC116', 3);

  // 3. Thầy Bình's own class, tab "Xếp hạng".
  await page.goto(`/gv/lop-hoc/${lopB}?tab=xep-hang`);
  await expect(page.locator('[data-screen="T04-xep-hang"]')).toBeVisible();
  await settle(page);
  const t3 = await tableRows(page);
  expect(t3.map((r) => [r.rank, r.name, r.score])).toEqual([['—', 'Đỗ Quang', '0,0']]);
  for (const n of ['Học viên Một', 'Học viên Hai', 'Học viên Ba']) await expect(page.locator('body'), n).not.toContainText(n);
  await shot(page, 'TC116', 4);

  // 4. Đỗ Quang signs in, opens S09 of Cô Lan's class.
  const hctx = await newCtx(browser, HV_VIEW);
  const hp = await hctx.newPage();
  await hp.goto('/dang-nhap');
  await call(hp, 'DELETE', '/api/dev/throttles');
  await loginA01(hp, 'j.do.quang@sat.dev', quangPw!);
  await expect(hp).toHaveURL(/\/hv/);
  await hp.goto(`/hv/xep-hang?lop=${sang}`);
  await expect(hp.getByText('Không tìm thấy lớp.', { exact: true })).toBeVisible();
  await expect(hp.locator('body')).not.toContainText('Lớp HSK1-J21 Sáng');
  await expect(hp.locator('body')).not.toContainText('27,0');
  await shot(hp, 'TC116', 5);

  // 5. Đỗ Quang /hv/xep-hang.
  await openS09(hp);
  await expect(hp.getByRole('combobox', { name: 'Chọn lớp' })).toHaveCount(0);
  // One class only, so S09 shows no picker; the classes S09 offers this HV (its picker data) = just his class.
  const offered = (await api(hp, 'GET', '/api/learn/ranking/classes')) as any;
  expect(JSON.stringify(offered)).toContain('Lớp HSK1-J21 Bình');
  expect(JSON.stringify(offered)).not.toContain('Lớp HSK1-J21 Sáng');
  await expect(
    hp.getByText('Chưa có học viên nào có điểm. Hãy làm bài tập để ghi điểm đầu tiên!', {
      exact: true,
    }),
  ).toBeVisible();
  expect(await boardRows(hp)).toEqual([]);
  await shot(hp, 'TC116', 6);
  void ORIGIN;
  await resetClock(gv);
});
