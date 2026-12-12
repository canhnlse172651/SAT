/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, closeOpened, dismissMapBoxes, label, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-12.10] TC-072 the figure fails to load: the default chibi walks, a note ≥ 3 s', async ({ browser }) => {
  test.setTimeout(150000);
  const { page } = await newHv(browser, { viewport: HD });
  await page.route('**/api/game', (r) => r.abort());
  await page.evaluate(() => undefined).catch(() => undefined);
  await page.addInitScript(() => {
    (window as any).__note = {};
    const tick = () => {
      const on = !!document.querySelector('.village-soon--figure');
      const n = (window as any).__note;
      if (on && n.on === undefined) n.on = performance.now();
      if (!on && n.on !== undefined && n.off === undefined) n.off = performance.now();
      const loading = !!document.querySelector('.village-loading[data-loading="page"]');
      if (loading) n.seenLoading = true;
      if (!loading && n.seenLoading && n.loadGone === undefined) n.loadGone = performance.now();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.goto('/giai-tri');
  await expect.poll(async () => (await village(page)).scene, { timeout: 30_000 }).toMatch(/3d|still/);
  await page.waitForTimeout(4000);
  const n0 = await page.evaluate(() => (window as any).__note);
  console.log('[TC-072] note timeline', JSON.stringify(n0));
  const ok = page.getByRole('button', { name: 'Tôi đã hiểu' });
  await ok.click({ timeout: 5000 }).catch(() => undefined);
  await dismissMapBoxes(page);
  expect((await village(page)).player).not.toBeNull();
  const s = (await village(page)).spots.farSidewalk as [number, number];
  await page.mouse.click(s[0], s[1]);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 3000 }).toBe(true);
  await expect(page.getByText('Không tải được nhân vật của bạn. Đang dùng nhân vật mặc định.')).toBeHidden({ timeout: 20_000 }).catch(() => undefined);
  const life = await page.evaluate(() => { const n = (window as any).__note; return n.on === undefined ? 0 : (n.off ?? performance.now()) - Math.max(n.on, n.loadGone ?? 0); });
  console.log('[TC-072] note visible after the loading screen', Math.round(life), 'ms');
  expect(life).toBeGreaterThanOrEqual(3000);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 30_000 }).toBe(false);
  await label(page, 'store').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang/);
});
