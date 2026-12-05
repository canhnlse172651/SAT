import { expect, test } from '@playwright/test';
import { MAP, balanceOf, btn, closeOpened, evidence, historyRows, mcBubble, newHv, openMap, playUi, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 300_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-10.2] TC-059 Hết 20 câu với 18 đúng: thắng, lời MC, số dư 1.200 xu, "Thắng AI là triệu phú" "+300 xu" một lần', async () => {
  const { page } = await newHv({ balance: 1000 });
  await startRound(page, 100);
  await playUi(page, 'ww' + 'r'.repeat(18));
  await expect(btn(page, 'Xem kết quả')).toBeVisible();
  await expect(mcBubble(page)).toHaveText('Xin chúc mừng! Bạn đã thắng 300 xu!');
  await evidence(page, 'TC-059', 1);
  expect(await balanceOf(page)).toBe(1200);
  await openMap(page);
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect(page.getByText('1.200 xu').first()).toBeVisible({ timeout: 20_000 });
  const rows = await historyRows(page);
  const wins = rows.filter((r) => r.label === 'Thắng AI là triệu phú');
  expect(wins).toHaveLength(1);
  expect(wins[0]).toMatchObject({ amount: '+300 xu', balance: 'Số dư 1.200 xu' });
  await evidence(page, 'TC-059', 2);
});
