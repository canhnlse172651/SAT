import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openMap, openPanel, preset, row, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-11.4] TC-056 after +50 xu the S26 corner reads "1.050 xu" at once; S24, S25, S27, S28 show "1.050 xu" when opened', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await wallet(page, 1000, 0);
  await preset(page, ['topic@khach-san', 'temple', 'run-1'], [5, 0, 0]);
  await openMap(page);
  await openPanel(page);
  await row(page, 'topic@khach-san').getByRole('button', { name: 'Nhận thưởng' }).click();
  await expect(page.getByText('1.050 xu', { exact: true }).first()).toBeVisible({ timeout: 3000 });
  await evidence(page, 'TC-056', 'S26');
  for (const [screen, path] of [
    ['S24', '/tu-hoc/cua-hang'],
    ['S25', '/tu-hoc/tro-choi/ai-la-trieu-phu'],
    ['S27', '/giai-tri/chay-cung-chibi'],
    ['S28', '/giai-tri/so-may-man'],
  ] as const) {
    await page.goto(path);
    // S25 starts with the 8 rules steps; the balance shows at the bet step
    if (screen === 'S25') for (let k = 0; k < 9 && !(await page.getByText(/1.050 xu/).first().isVisible().catch(() => false)); k++) await page.getByRole('button', { name: 'Tiếp' }).click({ timeout: 10_000 }).catch(() => undefined);
    await expect(page.getByText(/1\.050 xu/).first(), screen).toBeVisible({ timeout: 20_000 });
    await evidence(page, 'TC-056', screen);
  }
});
