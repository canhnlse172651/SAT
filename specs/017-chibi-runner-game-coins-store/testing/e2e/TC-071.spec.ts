import { expect, test } from '@playwright/test';
import { api, closeOpened, newHv, openLobby, play } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-8.1] TC-071 mỗi HV một ví: số dư là số nguyên không âm, bắt đầu 0', async ({ browser }) => {
  test.setTimeout(120_000);
  const a = await newHv(browser);
  const b = await newHv(browser);
  for (const h of [a, b]) {
    const w = (await api(h.page, 'GET', '/api/game')).wallet;
    expect(w.balance).toBe(0);
    expect(Number.isInteger(w.balance)).toBe(true);
  }
  await openLobby(a.page);
  await play(a.page, 'Chế độ đơn giản');
  await a.page.getByRole('button', { name: 'Kết thúc lượt' }).click();
  await expect(a.page.getByText(/^Được cộng: 0 xu/)).toBeVisible({ timeout: 15_000 });
  const w = (await api(a.page, 'GET', '/api/game')).wallet;
  expect(Number.isInteger(w.balance) && w.balance >= 0).toBe(true);
  expect(w.balance).toBe(0);
  expect((await api(b.page, 'GET', '/api/game')).wallet.balance).toBe(0);
});
