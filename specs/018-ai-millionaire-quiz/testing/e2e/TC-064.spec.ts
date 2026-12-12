import { expect, test } from '@playwright/test';
import { MAP, betInput, btn, closeOpened, evidence, levelSelect, makeWords, newHv, placeBet, quitUi, quietMap, startRound, stepChip, words } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-10.6] TC-064 "Chơi lại" mở thẳng "Đặt cược" với "HSK 4" chọn sẵn, ô trống; "Về Trò chơi" mở bản đồ S26', async () => {
  const h = await newHv({ balance: 200 });
  await words(h.gvPage, makeWords(4, 20, { tag: 'd' }), false);
  const page = h.page;
  await quietMap(page);
  await startRound(page, 10, '4');
  await quitUi(page);
  await btn(page, 'Chơi lại').click();
  await expect(page.getByRole('heading', { name: 'Đặt cược' })).toBeVisible();
  await expect(stepChip(page)).toHaveCount(0);
  await expect(levelSelect(page)).toHaveValue('4');
  await expect(betInput(page)).toHaveValue('');
  await evidence(page, 'TC-064', 1);
  await placeBet(page, 10, '4');
  await quitUi(page);
  await btn(page, 'Về Trò chơi').click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`), { timeout: 20_000 });
  await expect(page.locator('[data-village]')).toBeAttached({ timeout: 30_000 });
  await evidence(page, 'TC-064', 2);
});
