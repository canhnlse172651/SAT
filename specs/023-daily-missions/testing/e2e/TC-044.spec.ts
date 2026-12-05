import { expect, test } from '@playwright/test';
import { PHONE, claim, closeOpened, evidence, newHv, openMap, openPanel, pastMidnight, preset, resetClock } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-8.3] TC-044 after 00:00 the old day\'s missions are gone from the panel and cannot be claimed (409 MISSION_DAY_OVER)', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  try {
    const old = await preset(page, ['topic@khach-san', 'temple', 'run-1'], [0, 2, 0]);
    // 1. past 00:00
    await pastMidnight(page);
    // 2. the panel
    await openMap(page);
    const panel = await openPanel(page);
    const t = await (await page.request.get('/api/missions/today')).json();
    expect(t.day > old.day).toBe(true);
    await expect(panel.locator('[data-mission="temple"][data-state="done"]')).toHaveCount(0);
    await expect(panel.locator('[data-state="done"]')).toHaveCount(0);
    for (const m of t.missions) await expect(panel.locator(`[data-mission="${m.id}"]`)).toHaveAttribute('data-state', 'doing');
    await evidence(page, 'TC-044', 1);
    const r = await claim(page, 'medium', old.day);
    expect(r.status).toBe(409);
    expect(r.body.error.code).toBe('MISSION_DAY_OVER');
  } finally {
    await resetClock(page);
  }
});
