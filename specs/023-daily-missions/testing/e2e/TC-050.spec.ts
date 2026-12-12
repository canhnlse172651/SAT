import { expect, test } from '@playwright/test';
import { PHONE, api, balanceOf, clockToVn, closeOpened, evidence, newHv, openMap, openPanel, preset, resetClock, row } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-10.2] TC-050 a claim reaching the system after 00:00: "Đã sang ngày mới. Phần thưởng của ngày {dd/MM/yyyy} không còn nhận được.", no xu, the new day\'s 3 missions', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  try {
    await clockToVn(page, '23:59:30');
    const t = await preset(page, ['topic@khach-san', 'temple', 'run-1'], [5, 0, 0]);
    await openMap(page);
    const panel = await openPanel(page);
    const before = await balanceOf(page);
    const claimBtn = row(page, 'topic@khach-san').getByRole('button', { name: 'Nhận thưởng' });
    await expect(claimBtn).toBeVisible();
    await clockToVn(page, '23:59:58');
    // 1. +3 s (QA 2026-12-08: the click follows at once — on a loaded machine the open panel may already have turned to
    // the new day by itself (AC-10.4, ≤ 5 s), which is not what this case looks at)
    await api(page, 'POST', '/api/dev/clock', { advanceMs: 3_000 });
    // 2. "Nhận thưởng" of "Hoàn thành chủ đề Khách sạn" (reaches the system after 00:00)
    await claimBtn.click({ timeout: 5_000 });
    const [y, m, d] = t.day.split('-');
    await expect(panel.locator('.missions-panel__line')).toHaveText(`Đã sang ngày mới. Phần thưởng của ngày ${d}/${m}/${y} không còn nhận được.`);
    expect(await balanceOf(page)).toBe(before);
    const now = await (await page.request.get('/api/missions/today')).json();
    expect(now.day > t.day).toBe(true);
    for (const mm of now.missions) await expect(panel.locator(`[data-mission="${mm.id}"]`)).toHaveCount(1);
    await expect(panel.locator('[data-mission="topic@khach-san"][data-state="done"]')).toHaveCount(0);
    await evidence(page, 'TC-050', 1);
  } finally {
    await resetClock(page);
  }
});
