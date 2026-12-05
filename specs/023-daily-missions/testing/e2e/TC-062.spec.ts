import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, guide, newHv, notice, openMap, openPanel, preset, row, village } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-12.4] [023:AC-3.7] TC-062 the bridge reached while the panel is open: no notice, the row turns "Hoàn thành"', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['bridge', 'temple', 'run-1']);
  await openMap(page);
  await guide(page, 'Công viên', 'Hồ và cầu gỗ');
  await openPanel(page);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 10_000 }).toBe(true);
  let seen = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 60_000) {
    if (await notice(page).isVisible().catch(() => false)) seen = true;
    if (!(await village(page)).player.walking) break;
    await page.waitForTimeout(200);
  }
  await expect(row(page, 'bridge')).toHaveAttribute('data-state', 'done', { timeout: 3000 });
  for (let k = 0; k < 15; k++) {
    if (await notice(page).isVisible().catch(() => false)) seen = true;
    await page.waitForTimeout(200);
  }
  expect(seen, 'a completion notice showed').toBe(false);
  await expect(row(page, 'bridge').locator('.mission-row__state')).toHaveText('Hoàn thành');
  await evidence(page, 'TC-062', 1);
});
