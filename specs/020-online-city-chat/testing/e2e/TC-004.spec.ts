import { expect, test } from '@playwright/test';
import { api, city, closeOpened, dismissBoxes, evidence, MAP, openCity, player, state, waitOnline, waitScene, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-1.4] TC-004 leaving S26 in the app (lobby, "Quay lại", đăng xuất, game chosen while connecting) removes B from A within 2 s and B never comes back while away', async ({ browser }) => {
  test.setTimeout(300_000);
  const { hvs: [a, b] } = await city(browser, ['', '']);
  await openCity(a!.page);
  await openCity(b!.page);
  await waitOnline(a!.page, 2);
  /** B stays off A's map and "Đang online" never returns to 2 for `ms` (sampled every 250 ms). */
  const staysAway = async (ms: number, label: string) => {
    for (let k = 0; k * 250 < ms; k++) {
      const s = await state(a!.page);
      expect(!!(s.players ?? []).find((p: any) => p.id === b!.id), `${label}: B is back on A ${k * 250} ms later`).toBe(false);
      expect(s.online, `${label}: "Đang online" back to ${s.online} ${k * 250} ms later`).toBe(1);
      await a!.page.waitForTimeout(250);
    }
  };
  const gone = (label: string) => within(async () => !(await player(a!.page, b!.id)) && (await state(a!.page)).online === 1, 15_000, 25).then((t) => {
    console.log(`TC-004 ${label} removal ms`, t);
    expect(t, label).toBeLessThanOrEqual(2000);
  });

  // 1. "Chạy cùng chibi" → loading screen → lobby, stay 15 s
  await b!.page.locator('.village-label[data-item="runner"]').click();
  await b!.page.locator('.village-loading[data-loading="loading"]').waitFor({ timeout: 60_000 });
  await gone('step 1 (loading screen)');
  await expect(b!.page.getByRole('button', { name: 'Vào chơi' })).toBeVisible({ timeout: 60_000 });
  await staysAway(15_000, 'step 1 (lobby)');

  // 2. "Quay lại bản đồ", then "Quay lại"
  await b!.page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
  await waitScene(b!.page);
  await within(async () => (await state(b!.page)).connection === 'online', 30_000);
  await dismissBoxes(b!.page);
  await waitOnline(a!.page, 2);
  await b!.page.getByRole('button', { name: 'Quay lại', exact: true }).click();
  await gone('step 2 ("Quay lại")');

  // 3. reopen S26; second tab S10 "Hồ sơ của tôi" → "Đăng xuất" → confirm "Đăng xuất khỏi SAT?"
  await openCity(b!.page);
  await waitOnline(a!.page, 2);
  const other = await b!.ctx.newPage();
  await other.goto('/hv/ho-so');
  await other.getByRole('button', { name: 'Đăng xuất', exact: true }).first().click();
  const ask = other.getByRole('alertdialog').or(other.getByRole('dialog')).filter({ hasText: 'Đăng xuất khỏi SAT?' });
  await expect(ask).toBeVisible({ timeout: 5000 });
  await ask.getByRole('button', { name: 'Đăng xuất', exact: true }).click();
  await gone('step 3 (đăng xuất)');
  await expect(other).toHaveURL(/dang-nhap/, { timeout: 10_000 });
  await other.close();

  // 4. sign in again, open S26 and choose a game building as soon as the map shows (still connecting), stay 15 s in the lobby
  await api(b!.page, 'POST', '/api/dev/session', { role: 'HV', userId: b!.id }, 201);
  await b!.page.goto(MAP);
  await b!.page.locator('.village-label[data-item="runner"]').click({ timeout: 60_000 });
  await expect(b!.page.getByRole('button', { name: 'Vào chơi' })).toBeVisible({ timeout: 60_000 });
  await within(async () => !(await player(a!.page, b!.id)) && (await state(a!.page)).online === 1, 3000, 25);
  await staysAway(15_000, 'step 4 (lobby)');
  await evidence(a!.page, 'TC-004', 1);
});
