import { expect, test } from '@playwright/test';
import { api, call, closeOpened, evidence, gv, MAP, newPage, openLobby, quietMap, S24, seedHv, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-11.4] TC-102 khóa rồi mở khóa: ví, kỷ lục, lịch sử, trang bị giữ nguyên', async ({ browser }) => {
  test.setTimeout(120_000);
  const h = await seedHv(browser, 1);
  await wallet(h.page, { balance: 1250, earnedToday: 120, best: 860, owned: ['shoes:leather'] });
  const txBefore = await api(h.page, 'GET', '/api/game/transactions');
  // 1. GV khóa rồi mở khóa
  const g = await gv(browser);
  await api(g.page, 'POST', `/api/students/${h.id}/lock`);
  expect((await call(h.page, 'GET', '/api/game')).status).toBe(401);
  await api(g.page, 'POST', `/api/students/${h.id}/unlock`);
  // 2. HV đăng nhập ở A01
  const { page } = await newPage(browser);
  await call(page, 'DELETE', '/api/dev/throttles');
  await page.goto('/dang-nhap');
  await page.getByLabel('Email').fill('hv1@sat.dev');
  await page.getByLabel('Mật khẩu', { exact: true }).fill('HocVien2026');
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  await expect(page).not.toHaveURL(/dang-nhap/, { timeout: 20_000 });
  await quietMap(page);
  await page.goto(MAP);
  await expect(page.getByText('1.250 xu').first()).toBeVisible({ timeout: 40_000 });
  await page.getByRole('button', { name: 'Lịch sử xu' }).first().click();
  await expect(page.getByRole('dialog', { name: 'Lịch sử xu' })).toBeVisible();
  expect(await api(page, 'GET', '/api/game/transactions')).toEqual(txBefore);
  await openLobby(page);
  await expect(page.getByText('Hôm nay: 120/300 xu')).toBeVisible();
  await expect(page.getByText('Kỷ lục: 860 m')).toBeVisible();
  await evidence(page, 'TC-102', 1);
  await page.goto(S24);
  await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Chung' }).click();
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Giày dép' }).click();
  await expect(page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Giày da, Đã sở hữu/ })).toBeVisible();
  await evidence(page, 'TC-102', 2);
});
