import { expect, test } from '@playwright/test';
import { api, Bot, closeOpened, endRun3d, evidence, MAP, newHv, newPage, openLobby, quietMap, S24, serverClockReset, start3d, wallet } from './helpers';

test.afterAll(closeOpened);

// V26-96: lượt 3D (c đọc ở "Được cộng").
test('[017:AC-8.3] TC-073 số dư cập nhật ngay trên thiết bị 1 và ở lần tải lại trên thiết bị 2', async ({ browser }) => {
  test.setTimeout(240_000);
  const d1 = await newHv(browser);
  await wallet(d1.page, { balance: 1250, earnedToday: 120 });
  await quietMap(d1.page);
  const d2 = await newPage(browser);
  await api(d2.page, 'POST', '/api/dev/session', { role: 'HV', userId: d1.id }, 201);
  await d2.page.goto(MAP);
  await expect(d2.page.getByText('1.250 xu', { exact: true }).first()).toBeVisible({ timeout: 30_000 });
  const fmt = (n: number) => n.toLocaleString('vi-VN');
  // 1. thiết bị 1: một lượt 3D nhặt ≥ 1 xu
  const p = d1.page;
  await start3d(p);
  const bot = new Bot(p, { dodge: true, coins: true, answer: 'right' });
  await bot.until((x) => x.coins >= 1, 40_000, 100);
  await endRun3d(p, bot);
  const panel = p.getByRole('dialog', { name: 'Kết thúc lượt' });
  const credited = panel.getByText(/^Được cộng: \d+ xu/);
  await expect(credited).toBeVisible({ timeout: 15_000 });
  const c = Number((await credited.innerText()).match(/Được cộng: (\d+) xu/)![1]);
  expect(c).toBeGreaterThanOrEqual(1);
  await serverClockReset(p);
  await p.clock.resume();
  // 2. "Về Trò chơi" (S26), sảnh trò chạy
  await panel.getByRole('button', { name: 'Về Trò chơi' }).click();
  await expect(p).toHaveURL(new RegExp(`${MAP}$`), { timeout: 20_000 });
  await expect(p.getByText(`${fmt(1250 + c)} xu`, { exact: true }).first()).toBeVisible({ timeout: 20_000 });
  await evidence(p, 'TC-073', 1);
  await openLobby(p);
  await expect(p.getByText(`Hôm nay: ${120 + c}/300 xu`)).toBeVisible();
  // 3. mua Bốt 250 xu
  await p.goto(S24);
  await p.getByRole('radio', { name: 'Giày dép' }).click();
  await p.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Bốt,/ }).click();
  await p.getByRole('button', { name: 'Mua · 250 xu' }).click();
  await p.getByRole('alertdialog').filter({ hasText: 'Mua Bốt?' }).getByRole('button', { name: 'Mua', exact: true }).click();
  await expect(p.getByText(`${fmt(1000 + c)} xu`, { exact: true }).first()).toBeVisible({ timeout: 15_000 });
  await evidence(p, 'TC-073', 2);
  // 4. thiết bị 2 tải lại S26 và S24
  await d2.page.reload();
  await expect(d2.page.getByText(`${fmt(1000 + c)} xu`, { exact: true }).first()).toBeVisible({ timeout: 30_000 });
  await d2.page.goto(S24);
  await expect(d2.page.getByText(`${fmt(1000 + c)} xu`, { exact: true }).first()).toBeVisible({ timeout: 30_000 });
  await evidence(d2.page, 'TC-073', 3);
});
