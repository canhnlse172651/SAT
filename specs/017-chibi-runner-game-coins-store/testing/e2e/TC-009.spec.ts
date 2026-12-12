import { expect, test } from '@playwright/test';
import { closeOpened, evidence, isolatedHv, makeWords, openLobby, play, words } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-2.2] TC-009 danh sách "Cấp HSK": thứ tự, "Chưa đủ từ", nhớ cấp đã chơi', async ({ browser }) => {
  test.setTimeout(150_000);
  const h = await isolatedHv(browser);
  await words(h.gvPage, makeWords(3, 9), false);
  const page = h.page;
  await openLobby(page);
  const sel = page.getByLabel('Cấp HSK');
  const opts = await sel
    .locator('option')
    .evaluateAll((os) => os.map((o) => ({ t: o.textContent ?? '', d: (o as HTMLOptionElement).disabled })));
  expect(opts.map((o) => o.t.split(' — ')[0])).toEqual(['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6', 'HSK 7–9']);
  await expect(sel).toHaveValue('1');
  for (const o of opts.slice(2)) {
    expect(o.t).toContain('Chưa đủ từ');
    expect(o.d).toBe(true);
  }
  expect(opts[0]!.d || opts[1]!.d).toBe(false);
  await evidence(page, 'TC-009', 1);
  await sel.selectOption('2');
  await play(page, '3D');
  await page.getByRole('button', { name: 'Tạm dừng' }).click();
  await page.getByRole('dialog', { name: 'Tạm dừng' }).getByRole('button', { name: 'Kết thúc lượt' }).click();
  await page.getByRole('button', { name: 'Về Trò chơi' }).click();
  await page.waitForURL(/giai-tri/);
  await openLobby(page);
  await expect(page.getByLabel('Cấp HSK')).toHaveValue('2');
  await evidence(page, 'TC-009', 2);
});
