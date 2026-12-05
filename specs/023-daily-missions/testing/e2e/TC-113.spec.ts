import { expect, test } from '@playwright/test';
import { DESKTOP, OLD_IDS, closeOpened, evidence, newHv, openMap, openPanel, pastMidnight, preset, resetClock, row, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-3.7] TC-113 a day with old missions: labels by slot, old rules and rewards; claim "+30 xu" → 130; the next day the V26-89 pool', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  try {
    await wallet(page, 100, 0);
    await preset(page, ['bridge', 'run-10', 'quiz-5'], [1, 0, 0]);
    // 1. the panel
    await openMap(page);
    const panel = await openPanel(page);
    const expected = [
      ['bridge', 'chủ đề', 'Dạo qua cầu gỗ', '+30 xu', 'Hoàn thành'],
      ['run-10', 'hoạt động', 'Trả lời đúng 10 câu trong Chạy cùng chibi', '+40 xu', '0/10'],
      ['quiz-5', 'trò chơi', 'Trả lời đúng 5 câu trong AI là triệu phú', '+50 xu', '0/5'],
    ] as const;
    for (const [id, tier, name, xu, last] of expected) {
      const r = row(page, id);
      expect((await r.locator('.mission-row__tier').innerText()).trim().toLowerCase()).toBe(tier);
      await expect(r.locator('.mission-row__name')).toHaveText(name);
      await expect(r.locator('.mission-row__xu')).toHaveText(xu);
      if (last === 'Hoàn thành') await expect(r.locator('.mission-row__state')).toHaveText(last);
      else await expect(r.locator('.mission-row__count')).toHaveText(last);
    }
    await evidence(page, 'TC-113', 1);
    // 2. "Nhận thưởng" of "Dạo qua cầu gỗ"
    await row(page, 'bridge').getByRole('button', { name: 'Nhận thưởng' }).click();
    await expect(panel.locator('.missions-panel__line')).toHaveText('+30 xu đã được cộng vào ví.');
    await expect(page.getByText('130 xu', { exact: true }).first()).toBeVisible();
    // 3. past 00:00, the panel again
    await pastMidnight(page);
    await openMap(page);
    await openPanel(page);
    const ids = await page.locator('.missions-panel .mission-row:not(.mission-row--bonus)').evaluateAll((els) => els.map((e) => e.getAttribute('data-mission') ?? ''));
    console.log('next day', ids.join(','));
    expect(ids).toHaveLength(3);
    expect(ids[0]).toMatch(/^topic@/);
    expect(['temple', 'temple-pray', 'lucky']).toContain(ids[1]);
    expect(['run-1', 'quiz-1']).toContain(ids[2]);
    for (const id of ids) expect(id).not.toMatch(OLD_IDS);
    await evidence(page, 'TC-113', 2);
  } finally {
    await resetClock(page);
  }
});
