import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openMap, preset, village } from './helpers';

test.afterEach(closeOpened);

for (const how of ['Để sau', 'Esc']) {
  test(`[023:AC-5.3] TC-029 "${how}" closes the box, no panel opens, the map keeps its view`, async ({ browser }) => {
    test.setTimeout(120_000);
    const { page } = await newHv(browser, { viewport: DESKTOP });
    await preset(page, ['topic@khach-san', 'temple', 'quiz-1'], undefined, false);
    await openMap(page, { keepBox: true });
    const box = page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' });
    await expect(box).toBeVisible({ timeout: 8000 });
    const v0 = await village(page);
    if (how === 'Esc') await page.keyboard.press('Escape');
    else await box.getByRole('button', { name: 'Để sau' }).click();
    await expect(box).toHaveCount(0);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    const v1 = await village(page);
    expect([v1.zoom, v1.target]).toEqual([v0.zoom, v0.target]);
    await evidence(page, 'TC-029', how === 'Esc' ? 'esc' : 'later');
  });
}
