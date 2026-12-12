/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import {
  MAP_CANVAS, PHONE, bringIntoView, clickAt, clientEvents, closeExtra, closeOpened, error3d, evidence, expectError3d, guideButton, label, loseContext,
  newHv, openMap, setBalance, village,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-11.7] TC-107 the map context is lost and not restored: "Đang tải lại hình…" from 1 s, the error screen from 3 s, nothing pending', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await setBalance(page, 500);
  await openMap(page);
  const events = clientEvents(page);
  // 1. the "Sân bay" name: the chibi walks to its door (≈ 14 s); "Chỉ đường" and its "Giao tiếp" submenu open
  await bringIntoView(page, 'airport');
  await clickAt(page, label(page, 'airport'));
  await expect.poll(async () => (await village(page)).pending, { timeout: 5000 }).toBe('airport');
  await clickAt(page, guideButton(page));
  await clickAt(page, page.getByRole('menuitem', { name: 'Giao tiếp', exact: true }));
  await expect(page.locator('#village-guide-submenu')).toBeVisible();
  expect((await village(page)).player.walking).toBe(true);
  // 2. lose the map's context (never restored); read every 250 ms for 5 s
  await loseContext(page, MAP_CANVAS);
  const t0 = Date.now();
  const s: { t: number; err: boolean; restore: boolean; restoreRole: string | null; map: boolean; menu: boolean }[] = [];
  while (Date.now() - t0 < 5000) {
    const st = await page.evaluate(() => {
      const r = document.querySelector('.village-soon--restore');
      return {
        err: !!document.querySelector('[data-scene3d="error"]'),
        restore: !!r && (r as HTMLElement).getClientRects().length > 0 && getComputedStyle(r).visibility !== 'hidden',
        restoreRole: r?.getAttribute('role') ?? null,
        restoreText: r?.textContent?.trim() ?? null,
        map: !!document.querySelector('.village-map__canvas'),
        menu: !!document.querySelector('#village-guide-menu'),
      };
    });
    s.push({ t: Date.now() - t0, ...st });
    await page.waitForTimeout(250);
  }
  console.log('[TC-107] samples', s.map((x) => `${x.t}:${x.err ? 'E' : '-'}${x.restore ? 'R' : '-'}${x.map ? 'M' : '-'}`).join(' '));
  const firstRestore = s.find((x) => x.restore)?.t ?? null;
  const firstErr = s.find((x) => x.err)?.t ?? null;
  expect(s.filter((x) => x.t < 950).every((x) => !x.err && !x.restore), '0 – 1 s: nothing yet').toBe(true);
  expect(firstRestore, '"Đang tải lại hình…" from ≈ 1 s').not.toBeNull();
  expect(firstRestore!).toBeLessThanOrEqual(1500);
  expect(s.find((x) => x.restore)!.restoreRole).toBe('status');
  expect(firstErr).not.toBeNull();
  expect(firstErr!).toBeGreaterThanOrEqual(2900);
  expect(firstErr!).toBeLessThanOrEqual(4000);
  await expectError3d(page);
  // gone: map, chibi, marker, menu + submenu, round buttons, building list, "Nhiệm vụ", chat, the restore line
  for (const sel of ['.village-map__canvas', '.village-label', '#village-guide-menu', '#village-guide-submenu', '.village-soon--restore', '[data-village]'])
    await expect(page.locator(sel), sel).toHaveCount(0);
  for (const name of ['Phóng to', 'Thu nhỏ', 'Về nhân vật', 'Chỉ đường'])
    await expect(page.getByRole('button', { name, exact: true }), name).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Nhiệm vụ/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Kênh chung/ })).toHaveCount(0);
  // the top bar stays
  await expect(page.getByRole('button', { name: 'Quay lại' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Giải trí' })).toBeVisible();
  await expect(page.locator('.village-bar__balance')).toHaveText('500 xu');
  await expect(page.getByRole('button', { name: 'Lịch sử xu' })).toBeVisible();
  console.log('[TC-107] client events', JSON.stringify(events.map((e) => e.body)));
  expect(events).toHaveLength(1);
  expect(events[0].body.reason).toBe('contextLost');
  await evidence(page, 'TC-107', 2);
  // 3. 10 s more: no retry, no "Thử lại", no loading screen, no S31 (the pending action is dropped)
  await page.waitForTimeout(10_000);
  await expect(error3d(page)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Thử lại' })).toHaveCount(0);
  await expect(page.locator('.village-loading')).toHaveCount(0);
  await expect(page).toHaveURL(/\/giai-tri$/);
  expect(events).toHaveLength(1);
  // 4. reload (WebGL still there): "Đang tải Giải trí…", then the 3D map again
  await page.reload();
  await expect(page.getByText('Đang tải Giải trí…')).toBeVisible({ timeout: 10_000 });
  await expect.poll(async () => (await village(page).catch(() => ({}))).scene, { timeout: 40_000 }).toBe('3d');
  await expect(error3d(page)).toHaveCount(0);
  await evidence(page, 'TC-107', 4);
});
