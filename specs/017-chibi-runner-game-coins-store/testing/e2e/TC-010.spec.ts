import { expect, test } from '@playwright/test';
import { closeOpened, evidence, isolatedHv, makeWords, openLobby, words } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-2.2] TC-010 HSK 3 có đúng 10 từ thì chọn được', async ({ browser }) => {
  const h = await isolatedHv(browser);
  await words(h.gvPage, makeWords(3, 10), false);
  const page = h.page;
  await openLobby(page);
  const sel = page.getByLabel('Cấp HSK');
  const o3 = sel.locator('option[value="3"]');
  await expect(o3).toHaveText('HSK 3');
  expect(await o3.evaluate((o) => (o as HTMLOptionElement).disabled)).toBe(false);
  await sel.selectOption('3');
  await expect(sel).toHaveValue('3');
  await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeEnabled();
  await evidence(page, 'TC-010');
});
