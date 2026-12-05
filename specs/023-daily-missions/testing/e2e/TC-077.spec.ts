import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openMap, openPanel, preset, row } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-15.3] TC-077 screen reader: row names, "+30 xu đã được cộng vào ví." in the live region, no minute-by-minute countdown', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['topic@khach-san', 'temple', 'run-1'], [0, 0, 1]);
  await openMap(page);
  const panel = await openPanel(page);
  // 1. names of the rows
  const names = await panel.locator('.mission-row').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  console.log(names.join('\n'));
  expect(names).toEqual([
    'Chủ đề, Hoàn thành chủ đề Khách sạn, 0 trên 5, cộng 50 xu, Đang làm',
    'Hoạt động, Cầu nguyện và cúng dường ở Chùa, 0 trên 2, cộng 40 xu, Đang làm',
    'Trò chơi, Chơi 1 lượt Chạy cùng chibi, 1 trên 1, cộng 30 xu, Hoàn thành',
    'Hoàn thành cả 3 nhiệm vụ, 1 trên 3, cộng 50 xu, Đang làm',
  ]);
  // 2. "Nhận thưởng" of "Trò chơi": the live region reads the result
  await row(page, 'run-1').getByRole('button', { name: 'Nhận thưởng' }).click();
  const live = panel.locator('[aria-live]');
  await expect(live.filter({ hasText: '+30 xu đã được cộng vào ví.' })).toHaveCount(1);
  await evidence(page, 'TC-077', 1);
  // 3. 2 minutes open: the countdown is not in a live region, live texts do not change
  const refreshLive = await panel.locator('.missions-panel__refresh').evaluate((e) => !!e.closest('[aria-live]') || e.hasAttribute('aria-live') || e.getAttribute('role') === 'status');
  expect(refreshLive).toBe(false);
  const before = await live.allInnerTexts();
  const refresh0 = await panel.locator('.missions-panel__refresh').innerText();
  await page.waitForTimeout(125_000);
  expect(await live.allInnerTexts()).toEqual(before);
  console.log('countdown', refresh0.split('\n')[0], '→', (await panel.locator('.missions-panel__refresh').innerText()).split('\n')[0]);
});
