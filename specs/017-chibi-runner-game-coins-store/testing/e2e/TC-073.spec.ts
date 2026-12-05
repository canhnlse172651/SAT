import { expect, test } from '@playwright/test';
import { api, closeOpened, evidence, MAP, newHv, newPage, openLobby, play, quietMap, S24, simplePlay, voc30Words, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-8.3] TC-073 số dư cập nhật ngay trên thiết bị 1 và ở lần tải lại trên thiết bị 2', async ({ browser }) => {
  test.setTimeout(180_000);
  const d1 = await newHv(browser);
  await wallet(d1.page, { balance: 1250, earnedToday: 120 });
  await quietMap(d1.page);
  const d2 = await newPage(browser);
  await api(d2.page, 'POST', '/api/dev/session', { role: 'HV', userId: d1.id }, 201);
  await d2.page.goto(MAP);
  await expect(d2.page.getByText('1.250 xu', { exact: true }).first()).toBeVisible({ timeout: 30_000 });
  // 1. thiết bị 1: lượt đơn giản 10/10 = 50 xu (lượt đơn giản tối đa 50 xu; ca ghi 72 xu)
  const p = d1.page;
  await openLobby(p);
  await play(p, 'Chế độ đơn giản');
  await simplePlay(p, voc30Words(), 10);
  await expect(p.getByText('Được cộng: 50 xu')).toBeVisible({ timeout: 15_000 });
  await p.getByRole('button', { name: 'Về Trò chơi' }).click();
  await expect(p.getByText('1.300 xu', { exact: true }).first()).toBeVisible({ timeout: 20_000 });
  await evidence(p, 'TC-073', 1);
  await openLobby(p);
  await expect(p.getByText('Hôm nay: 170/300 xu')).toBeVisible();
  // 2. mua Bốt 250 xu
  await p.goto(S24);
  await p.getByRole('radio', { name: 'Giày dép' }).click();
  await p.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Bốt,/ }).click();
  await p.getByRole('button', { name: 'Mua · 250 xu' }).click();
  await p.getByRole('alertdialog').filter({ hasText: 'Mua Bốt?' }).getByRole('button', { name: 'Mua', exact: true }).click();
  await expect(p.getByText('1.050 xu', { exact: true }).first()).toBeVisible({ timeout: 15_000 });
  await evidence(p, 'TC-073', 2);
  // 3. thiết bị 2 tải lại S26 và S24
  await d2.page.reload();
  await expect(d2.page.getByText('1.050 xu', { exact: true }).first()).toBeVisible({ timeout: 30_000 });
  await d2.page.goto(S24);
  await expect(d2.page.getByText('1.050 xu', { exact: true }).first()).toBeVisible({ timeout: 30_000 });
  await evidence(d2.page, 'TC-073', 3);
});
