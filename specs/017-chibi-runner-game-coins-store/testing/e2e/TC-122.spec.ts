import { expect, test, type Page } from '@playwright/test';
import { api, closeOpened, evidence, gv, hvOf, makeClass, MAP, openLobby, quietMap, S24, wallet } from './helpers';

test.afterAll(closeOpened);

async function check(page: Page, n: number) {
  await openLobby(page);
  await expect(page.getByText('1.250 xu', { exact: true })).toBeVisible();
  await expect(page.getByText('Kỷ lục: 860 m')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeEnabled();
  await page.goto(S24);
  await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Chung' }).click();
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Giày dép' }).click();
  await expect(page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Giày da, Đã sở hữu/ })).toBeVisible();
  await quietMap(page);
  await page.goto(MAP);
  await page.getByRole('button', { name: 'Lịch sử xu' }).first().click();
  await expect(page.getByRole('dialog', { name: 'Lịch sử xu' })).toBeVisible();
  await evidence(page, 'TC-122', n);
}

test('[017:AC-13.5] TC-122 gỡ khỏi lớp / lớp kết thúc: ví, giao dịch, kỷ lục, trang bị không đổi', async ({ browser }) => {
  test.setTimeout(180_000);
  const g = await gv(browser);
  const h = await hvOf(browser, g.page);
  const cls = await makeClass(g.page, [h.id]);
  await wallet(h.page, { balance: 1250, best: 860, owned: ['shoes:leather'] });
  const before = { game: await api(h.page, 'GET', '/api/game'), tx: await api(h.page, 'GET', '/api/game/transactions') };
  await check(h.page, 1);
  await api(g.page, 'DELETE', `/api/classes/${cls.id}/students/${h.id}`);
  await api(g.page, 'POST', `/api/classes/${cls.id}/end`);
  await check(h.page, 2);
  expect(await api(h.page, 'GET', '/api/game')).toEqual(before.game);
  expect(await api(h.page, 'GET', '/api/game/transactions')).toEqual(before.tx);
});
