import { expect, test } from '@playwright/test';
import { DESKTOP, badge, closeOpened, evidence, guide, missionsButton, newHv, offerOnS32, openMap, openTopic, playStage, preset, stagesViaApi, village, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-4.4] TC-025 the badge is fresh whenever S26 shows: "1" after S32, "2" after S31, ≤ 3 s after reaching the bridge on the open map', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser, { viewport: { width: 1280, height: 720 } });
  await wallet(page, 100, 0);
  await preset(page, ['topic@nha-hang', 'temple', 'run-1'], [4, 1, 0]);
  await openMap(page);
  // 1. S26 → S32, offering 10 xu, "Quay lại" → S26
  await offerOnS32(page, 10);
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: 'Quay lại' }).first().click();
  await expect(missionsButton(page)).toBeVisible({ timeout: 30_000 });
  await expect(badge(page)).toHaveText('1', { timeout: 1500 });
  await evidence(page, 'TC-025', 1);
  // 2. S31 Nhà hàng: a stage not learnt today (stages 1 – 4 of today's run recorded), "Quay lại"
  await stagesViaApi(page, null, 4);
  await openTopic(page, 'nha-hang');
  await playStage(page);
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: 'Quay lại' }).first().click();
  await expect(missionsButton(page)).toBeVisible({ timeout: 30_000 });
  await expect(badge(page)).toHaveText('2', { timeout: 1500 });
  await evidence(page, 'TC-025', 2);
  // 3. old mission "bridge" on the open S26
  await page.setViewportSize(DESKTOP);
  await preset(page, ['bridge', 'temple', 'run-1'], [0, 2, 0]);
  await openMap(page);
  await expect(badge(page)).toHaveText('1');
  await guide(page, 'Công viên', 'Hồ và cầu gỗ');
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 10_000 }).toBe(true);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 60_000 }).toBe(false);
  const t0 = Date.now();
  await expect(badge(page)).toHaveText('2', { timeout: 3000 });
  console.log('badge changed', Date.now() - t0, 'ms after arrival');
  await evidence(page, 'TC-025', 3);
});
