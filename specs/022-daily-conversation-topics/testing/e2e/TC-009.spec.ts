import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, TOPIC, closeOpened, evidence, openMap3d, seedHv, village, villageNow } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-2.3] TC-009 a tap on a topic name walks to the door (highlighted) and opens S31 at once', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  const go = async (id: string, path: string, title: string, shot: number | string) => {
    await openMap3d(page);
    const name = page.locator(`.village-label[data-item="${id}"]`);
    // bring the name into view (focus reveals the building), then a click = a tap on the building
    await name.focus();
    await page.waitForTimeout(800);
    await name.click();
    let sawHighlight = false;
    let sawWalk = false;
    let sawOther = '';
    for (let i = 0; i < 300 && page.url().endsWith(MAP); i++) {
      const v = await villageNow(page);
      if (v) {
        if (v.highlight === id) sawHighlight = true;
        if (v.player?.walking) sawWalk = true;
      }
      const s = await page.locator('[data-screen]').first().getAttribute('data-screen').catch(() => null);
      if (s && s !== 'S26') sawOther = s;
      await page.waitForTimeout(100);
    }
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.locator('[data-screen="S31"]')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    expect(sawWalk, `${id} walked`).toBe(true);
    expect(sawHighlight, `${id} highlighted`).toBe(true);
    expect(['', 'S31'], 'no S29 / lobby / loading screen between').toContain(sawOther);
    await expect(page.locator('[data-screen="S29"], [data-screen="S27"]')).toHaveCount(0);
    await evidence(page, 'TC-009', shot);
  };
  await go('conv2', TOPIC('khach-san'), 'Khách sạn · 酒店 jiǔdiàn', 1);
  await go('conv7', TOPIC('ngan-hang-buu-dien'), 'Ngân hàng & bưu điện · 银行和邮局 yínháng hé yóujú', 2);
  // 3. back at the Khách sạn door, tap again: opens at once
  await page.goto(TOPIC('khach-san'));
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect.poll(async () => (await village(page).catch(() => ({}))).player?.x, { timeout: 60_000 }).not.toBeUndefined();
  const v0 = await village(page);
  const d = v0.doors.conv2;
  expect(Math.hypot(v0.player.x - d[0], v0.player.z - d[1]), 'stands at the Khách sạn door').toBeLessThan(1.5);
  const name = page.locator('.village-label[data-item="conv2"]');
  const t0 = Date.now();
  await name.click();
  await expect(page).toHaveURL(new RegExp(`${TOPIC('khach-san')}$`), { timeout: 5000 });
  expect(Date.now() - t0, 'opens at once').toBeLessThan(3000);
  await evidence(page, 'TC-009', 3);
});
