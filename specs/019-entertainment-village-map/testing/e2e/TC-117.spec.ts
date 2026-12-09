/* eslint-disable @typescript-eslint/no-explicit-any */
// V26-105 (2026-12-09): "Đến Cửa hàng" of 011 "Nhân vật của tôi" opens S26 like AC-1.2 — loading screen, initial view, chibi at the spawn.
import { expect, test } from '@playwright/test';
import {
  HD, PHONE, addresses, chooseToStore, closeExtra, closeOpened, evidence, near, recorded, storeWalkHv, waitMapShown, wardrobe,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

for (const vp of [PHONE, HD]) {
  const tag = `${vp.width}x${vp.height}`;
  test(`[019:AC-17.1] TC-117 "Đến Cửa hàng" opens the full-window S26 with its loading screen, initial view and the chibi at the spawn (${tag})`, async ({ browser }) => {
    test.setTimeout(150_000);
    const { page } = await storeWalkHv(browser, { viewport: vp });
    const urls = addresses(page);
    await chooseToStore(page);
    await expect(wardrobe(page)).toHaveCount(0);
    await waitMapShown(page);
    await page.waitForTimeout(5000);
    const rec = await recorded(page);
    // the loading screen "Đang tải Giải trí…" until the map shows
    const onMap = rec.filter((s) => s.url === '/giai-tri');
    expect(onMap.some((s) => s.loading.includes('Đang tải Giải trí…')), `the page loading screen "Đang tải Giải trí…" showed (${[...new Set(onMap.map((s) => s.loading))].join(' | ')})`).toBe(true);
    const firstShown = onMap.findIndex((s) => !s.loading && s.v && /^(3d|still)$/.test(s.v.scene));
    expect(firstShown, 'the map showed').toBeGreaterThan(-1);
    for (const s of onMap.slice(0, firstShown)) expect(!!s.loading || s.v === null || !/^(3d|still)$/.test(s.v?.scene ?? ''), `t=${s.t}: no map without the loading screen first`).toBe(true);
    // the first frame after the loading screen closed: initial view, chibi at the spawn
    const first = onMap[firstShown]!;
    console.log(`[TC-117] ${tag} first frame`, JSON.stringify({ t: first.t, zoom: first.v.zoom, player: first.v.player, spawn: first.v.spawn, goal: first.v.goal }));
    expect(first.v.zoom, 'initial view: zoom 0.5').toBeCloseTo(0.5, 2);
    expect(near(first.v.player, first.v.spawn.x, first.v.spawn.z, 0.3), `chibi at the spawn ${JSON.stringify(first.v.player)}`).toBe(true);
    expect(near(first.v.spawn, 0, 2.5, 0.05), 'the spawn ≈ (0; 2.5)').toBe(true);
    // never S24
    const all = [...urls, ...rec.map((s) => s.url)];
    expect(all.filter((u) => u.startsWith('/tu-hoc/cua-hang')), 'never /tu-hoc/cua-hang').toEqual([]);
    // full window like AC-1.2 (TC-002)
    await expect(page.getByRole('navigation', { name: 'Thanh tab' })).toHaveCount(0);
    for (const sel of ['.hv-tabbar', '.hv-brand', '.hv-head', '.hv-head__cart', '.hv-sidebar']) await expect(page.locator(sel).first()).toBeHidden();
    await expect(page.getByRole('link', { name: 'Cửa hàng', exact: true })).toHaveCount(0);
    const h = page.getByRole('heading', { level: 1, name: 'Giải trí' });
    await expect(h).toBeVisible();
    const b = (await page.getByRole('button', { name: 'Quay lại' }).first().boundingBox())!;
    expect(b.x).toBeLessThan(80);
    expect(b.y).toBeLessThan(80);
    const hb = (await h.boundingBox())!;
    expect(hb.y).toBeLessThan(80);
    expect(hb.x).toBeLessThan(vp.width / 2);
    await evidence(page, 'TC-117', tag);
  });
}
