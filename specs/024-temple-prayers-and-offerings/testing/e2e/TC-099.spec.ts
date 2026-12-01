import { expect, test } from '@playwright/test';
import { PRAYERS, api, call, closeOpened, evidence, gv, newHv, offerApi, prayApi, setBalance, studentAction } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-14.6] TC-099 the GV deletes Học viên Ba: their prayers vanish from T29 at once ("Tổng" −2), their prayers, wallet and transactions are gone', async ({ browser }) => {
  test.setTimeout(120_000);
  // Học viên Ba có 2 lời và đã cúng dường
  const ba = await newHv(browser);
  await setBalance(ba.page, 300);
  expect((await offerApi(ba.page, 100)).status).toBe(201);
  const tag = `Ba ${Date.now()}`;
  expect((await prayApi(ba.page, `${tag} cầu thứ nhất`)).status).toBe(201);
  expect((await prayApi(ba.page, `${tag} cầu thứ hai`)).status).toBe(201);
  const t = await gv(browser);
  await t.page.goto(PRAYERS);
  const totalText = async () => (await t.page.locator('.prayers-counts span').first().innerText()).trim();
  await expect(t.page.getByText(`${tag} cầu thứ nhất`)).toBeVisible();
  const before = await totalText();
  const n = Number(before.replace(/\D/g, ''));
  // 1. GV xóa Học viên Ba (danh sách học viên)
  await studentAction(t.page, ba.name, 'Xóa', 'Xóa');
  await expect(t.page.getByRole('button', { name: `Xóa ${ba.name}`, exact: true })).toHaveCount(0);
  // 2. Mở T29
  await t.page.goto(PRAYERS);
  await expect(t.page.locator('.prayers-counts span').first()).toBeVisible();
  const after = await totalText();
  console.log('Tổng before / after:', before, '/', after);
  expect(Number(after.replace(/\D/g, ''))).toBe(n - 2);
  await t.page.getByRole('searchbox', { name: 'Tìm theo nội dung hoặc tên học viên' }).or(t.page.getByRole('textbox', { name: 'Tìm theo nội dung hoặc tên học viên' })).fill(tag);
  await expect(t.page.getByText('Không có lời cầu nguyện nào khớp với tìm kiếm và bộ lọc.', { exact: true })).toBeVisible();
  const list = await api(t.page, 'GET', `/api/temple-prayers?q=${encodeURIComponent(tag)}`);
  expect(list.items).toEqual([]);
  expect(list.students.some((s: any) => s.id === ba.id)).toBe(false);
  await evidence(t.page, 'TC-099', 1);
  // Ba's data: the account is gone (sign-in impossible), the student 404, Ba's old session refused
  expect((await call(t.page, 'GET', `/api/students/${ba.id}`)).status).toBe(404);
  expect((await call(t.page, 'POST', '/api/dev/session', { role: 'HV', userId: ba.id })).status).toBe(404);
  expect((await call(ba.page, 'GET', '/api/temple')).status).toBe(401);
  expect((await call(ba.page, 'GET', '/api/game/transactions')).status).toBe(401);
});
