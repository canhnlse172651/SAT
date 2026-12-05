import { expect, test } from '@playwright/test';
import { S28, api, buyUi, closeOpened, dismissMapBoxes, evidence, newHv, openLucky, openMap, pause, preset, setVnTimeOn, state, sweep, waitLoaded, wallet, winnersWith } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-13.3] TC-062 the new balance on S28 at once, on S26 / S24 / S27 / S25 at their next opening; the winnings when the result shows', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  await api(page, 'POST', '/api/dev/game/vocabulary', { preset: 'sample' });
  await wallet(page, 500);
  await openLucky(page);
  // 1. two numbers
  await buyUi(page, [3, 30]);
  await expect(page.getByText('Số dư: 300 xu', { exact: true })).toBeVisible();
  // 2. S26, S24, S27 (runner lobby), S25 (018)
  await openMap(page);
  await expect(page.locator('.village-bar__balance')).toHaveText('300 xu');
  await page.goto('/tu-hoc/cua-hang');
  await dismissMapBoxes(page);
  await expect(page.getByText(/\b300 xu\b/).first()).toBeVisible({ timeout: 30_000 });
  await evidence(page, 'TC-062', 'S24');
  await page.goto('/giai-tri/chay-cung-chibi');
  await expect(page.getByText(/\b300 xu\b/).first()).toBeVisible({ timeout: 30_000 });
  await evidence(page, 'TC-062', 'S27');
  await page.goto('/tu-hoc/tro-choi/ai-la-trieu-phu');
  // S25 opens on its 8-step rules walkthrough; the balance shows on the bet step
  const xu300 = page.getByText(/\b300 xu\b/).first();
  for (let k = 0; k < 10 && !(await xu300.isVisible().catch(() => false)); k++) {
    const next = page.getByRole('button', { name: /^(Tiếp|Bắt đầu|Đã hiểu)$/ }).first();
    await next.waitFor({ timeout: 10_000 });
    await next.click();
    await page.waitForTimeout(400);
  }
  await expect(xu300).toBeVisible({ timeout: 10_000 });
  await evidence(page, 'TC-062', 'S25');
  // 3. a win while S28 is open (opened at 19:59:50 of the draw's day, so the screen sees the draw come)
  const day = (await state(page)).open.day as string;
  await preset(page, winnersWith([3], [30]));
  await setVnTimeOn(page, day, '19:59:50');
  await page.goto(S28);
  await waitLoaded(page);
  await expect(page.getByText('Số dư: 300 xu', { exact: true })).toBeVisible();
  await expect(page.getByText('Số dư: 1.300 xu', { exact: true })).toBeVisible({ timeout: 45_000 });
  await expect(page.locator('.lucky-latest').getByText('Bạn trúng 1 số: +1.000 xu')).toBeVisible();
  await evidence(page, 'TC-062', 'S28');
  void pause;
  void sweep;
});
