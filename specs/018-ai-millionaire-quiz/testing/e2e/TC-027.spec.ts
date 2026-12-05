import { expect, test } from '@playwright/test';
import { MAP, btn, closeOpened, evidence, historyRows, newHv, quietMap, quitUi, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-4.3] TC-027 Xác nhận cược: câu 1 ngay, số dư mới 400 xu trên S25, dòng "Cược AI là triệu phú" trong "Lịch sử xu"', async () => {
  const { page } = await newHv({ balance: 500 });
  await quietMap(page);
  await startRound(page, 100);
  await expect(page.getByText('Câu 1/20')).toBeVisible();
  await evidence(page, 'TC-027', 1);
  const s25Text = await page.locator('.quiz').innerText();
  const shows400 = /(^|\D)400 xu/.test(s25Text);
  // step 2: after quitting, "Lịch sử xu" at the corner of S26
  await quitUi(page);
  await btn(page, 'Về Trò chơi').click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`), { timeout: 20_000 });
  const rows = await historyRows(page);
  expect(rows[0]).toMatchObject({ label: 'Cược AI là triệu phú', amount: '−100 xu', balance: 'Số dư 400 xu' });
  await evidence(page, 'TC-027', 2);
  expect(shows400, `S25 sau khi xác nhận cược phải hiện số dư mới "400 xu"; thấy: ${s25Text.replace(/\s+/g, ' ')}`).toBe(true);
});
