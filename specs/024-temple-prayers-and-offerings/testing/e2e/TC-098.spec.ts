import { expect, test } from '@playwright/test';
import { PRAYERS, api, closeOpened, evidence, gv, newHv, newPage, offerApi, prayApi, prayerRows, setBalance, studentAction, txs } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-14.5] TC-098 a locked HV: their prayers still on T29; wallet and offering transactions kept (checked after unlocking)', async ({ browser }) => {
  test.setTimeout(120_000);
  // Học viên Hai có lời và đã cúng dường; GV khóa Học viên Hai
  const hai = await newHv(browser);
  await setBalance(hai.page, 500);
  expect((await offerApi(hai.page, 120)).status).toBe(201);
  const text = `Hai cầu bình an ${Date.now()}`;
  expect((await prayApi(hai.page, text)).status).toBe(201);
  const before = { balance: (await api(hai.page, 'GET', '/api/temple')).balance, offered: (await api(hai.page, 'GET', '/api/temple')).offered, txs: (await txs(hai.page)).filter((t: any) => t.kind === 'offering') };
  const t = await gv(browser);
  await studentAction(t.page, hai.name, 'Khóa tài khoản', 'Khóa tài khoản');
  await expect(t.page.getByRole('button', { name: `Mở khóa ${hai.name}` })).toBeVisible();
  // 1. Mở T29
  await t.page.goto(PRAYERS);
  await t.page.getByRole('searchbox', { name: 'Tìm theo nội dung hoặc tên học viên' }).or(t.page.getByRole('textbox', { name: 'Tìm theo nội dung hoặc tên học viên' })).fill(hai.name);
  await expect(t.page.getByText('Tìm thấy 1 lời cầu nguyện', { exact: true })).toBeVisible();
  const rows = await prayerRows(t.page);
  expect(rows.map((r) => [r.student, r.text])).toEqual([[hai.name, text]]);
  await evidence(t.page, 'TC-098', 1);
  // mở khóa rồi kiểm tra ví và giao dịch cúng dường
  await t.page.goto('/gv/hoc-vien');
  await t.page.getByRole('searchbox', { name: 'Tìm học viên' }).or(t.page.getByRole('textbox', { name: 'Tìm học viên' })).fill(hai.name);
  await t.page.getByRole('button', { name: `Mở khóa ${hai.name}`, exact: true }).click();
  const confirm = t.page.getByRole('alertdialog').or(t.page.getByRole('dialog'));
  if (await confirm.count()) await confirm.getByRole('button', { name: /Mở khóa/ }).click();
  await expect(t.page.getByRole('button', { name: `Khóa tài khoản ${hai.name}` })).toBeVisible();
  const again = await newPage(browser);
  await api(again.page, 'POST', '/api/dev/session', { role: 'HV', userId: hai.id }, 201);
  const state = await api(again.page, 'GET', '/api/temple');
  const after = { balance: state.balance, offered: state.offered, txs: (await txs(again.page)).filter((x: any) => x.kind === 'offering') };
  console.log(JSON.stringify({ before, after }));
  expect(after).toEqual(before);
  expect(after.balance).toBe(380);
  expect(after.offered).toBe(120);
});
