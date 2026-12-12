import { test, expect } from '@playwright/test';
import { activeStudent, api, bodyRows, evidence, loginApi, newGvPage, newPage, newStudent, row, seedGvPage, T11, uid } from './helpers';

const vnStamp = (d: Date) => {
  const v = new Date(d.getTime() + 7 * 3_600_000).toISOString();
  return `${v.slice(8, 10)}/${v.slice(5, 7)}/${v.slice(0, 4)} ${v.slice(11, 13)}:${v.slice(14, 16)}`;
};

test('[001:AC-11.1] [001:AC-16.1] TC-044 T11 chỉ có HV của workspace; các cột của mỗi dòng', async ({ browser }) => {
  // GV thứ hai có 1 HV "Người Ngoài"
  const outsider = `Người Ngoài ${uid().slice(-5)}`;
  const b = await newGvPage(browser, 'Cô B Cô Lập');
  await newStudent(b.page, { name: outsider });
  await b.ctx.close();

  const { ctx, page } = await seedGvPage(browser);
  // two own students: one that has signed in, one that has not
  const tag = uid().slice(-5);
  const logged = await activeStudent(page, { name: `Đã Vào ${tag}` });
  const before = new Date();
  const hvCtx = await newPage(browser);
  expect((await loginApi(hvCtx.page, logged.email, logged.password!)).status).toBe(200);
  const after = new Date();
  await hvCtx.ctx.close();
  const fresh = await newStudent(page, { name: `Chưa Vào ${tag}`, phone: '0912345678' });

  // 1. open T11
  await page.goto(T11);
  await expect(bodyRows(page).first()).toBeVisible();
  const list = await api(page, 'GET', '/api/students?page=1');
  await expect(page.getByText(`${list.total} học viên khớp`)).toBeVisible();
  await expect(page.getByRole('main')).not.toContainText(outsider);
  await evidence(page, 'TC-044', 1);

  // each row: avatar (initials), name, e-mail, phone or "—", status, number of classes, last sign-in
  const r1 = row(page, logged.email);
  await expect(r1.getByRole('img', { name: logged.name })).toBeVisible();
  await expect(r1).toContainText(logged.name);
  const cells = r1.getByRole('cell');
  await expect(cells.nth(2)).toHaveText('—');
  await expect(cells.nth(3)).toContainText('Đã kích hoạt');
  await expect(cells.nth(4)).toHaveText('0');
  const stamp = (await cells.nth(5).innerText()).trim();
  // expected "dd/MM/yyyy HH:mm" (VN time)
  expect.soft([vnStamp(before), vnStamp(after)], 'AC-11.1: lần đăng nhập gần nhất dạng dd/MM/yyyy HH:mm').toContain(stamp);

  const r2 = row(page, fresh.email);
  await expect(r2.getByRole('img', { name: fresh.name })).toBeVisible();
  const c2 = r2.getByRole('cell');
  await expect(c2.nth(2)).toHaveText('0912345678');
  await expect(c2.nth(3)).toContainText('Chưa kích hoạt');
  await expect(c2.nth(4)).toHaveText('0');
  await expect(c2.nth(5)).toHaveText('Chưa đăng nhập');
  await evidence(page, 'TC-044', 2);

  // search for the other workspace's student: nothing
  await page.getByRole('searchbox', { name: 'Tìm học viên' }).fill(outsider);
  await expect(page.getByText('Không tìm thấy học viên phù hợp.')).toBeVisible();
  expect((await api(page, 'GET', `/api/students?q=${encodeURIComponent(outsider)}`)).total).toBe(0);
  await evidence(page, 'TC-044', 3);
  await ctx.close();
});
