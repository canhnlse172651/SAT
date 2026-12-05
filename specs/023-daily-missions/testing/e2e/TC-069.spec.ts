import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, mission, newHv, openMap, openPanel, preset, row } from './helpers';

test.afterEach(closeOpened);

for (const [place, text] of [
  ['bridge', 'Bạn đã tới Hồ và cầu gỗ.'],
  ['gazebo', 'Bạn đã tới Chòi nghỉ mát.'],
] as const) {
  test(`[023:AC-13.6] [023:AC-3.7] TC-069 2D: "Đi tới" of old mission ${place} closes the panel, "${text}", the mission is done`, async ({ browser }) => {
    test.setTimeout(120_000);
    const { page } = await newHv(browser, { viewport: DESKTOP, noWebGL: true });
    await preset(page, [place, 'temple', 'run-1']);
    await openMap(page);
    await openPanel(page);
    await row(page, place).getByRole('button', { name: 'Đi tới' }).click();
    await expect(page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' })).toHaveCount(0);
    await expect(page.locator('.village-soon[role="status"]')).toHaveText(text);
    await evidence(page, 'TC-069', place);
    await expect.poll(async () => (await mission(page, place)).state, { timeout: 5000 }).toBe('done');
    await openPanel(page);
    await expect(row(page, place).locator('.mission-row__state')).toHaveText('Hoàn thành');
  });
}
