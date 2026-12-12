import { expect, test } from '@playwright/test';
import { closeOpened, evidence, levelSelect, makeWords, newHv, toBet, words } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-3.2] TC-018 HSK 1 chỉ 19 từ: "Chưa đủ từ", chọn sẵn "HSK 4" (cấp chọn được đầu tiên)', async () => {
  const h = await newHv({ vocab: false, balance: 100 });
  await words(h.gvPage, [...makeWords(1, 19, { tag: 'a' }), ...makeWords(4, 20, { tag: 'd' })], true);
  await toBet(h.page);
  const one = levelSelect(h.page).locator('option[value="1"]');
  await expect(one).toHaveText(/Chưa đủ từ/);
  expect(await one.evaluate((e) => (e as HTMLOptionElement).disabled)).toBe(true);
  await expect(levelSelect(h.page)).toHaveValue('4');
  await evidence(h.page, 'TC-018', 1);
});
