/* eslint-disable @typescript-eslint/no-explicit-any */
// Updated 2026-12-08 (V26-100): step 4 also measures the white text of the "Giao tiếp" submenu; the menu's outer edge is TC-098's.
import { type Page, expect, test } from '@playwright/test';
import { axe } from './a11y';
import { HD, MAIN_ROWS, PARK_ROWS, PHONE, TALK_ROWS, closeExtra, closeOpened, error3d, evidence, expectError3d, guideButton, label, newHv, openMap, plainBackdrop, setBalance, shotContrast, voc30, waitScene } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const focusedName = (page: Page) => page.evaluate(() => { const a = document.activeElement as HTMLElement; return `${a.tagName}|${a.getAttribute('aria-label') ?? a.textContent?.trim().slice(0, 40)}|${a.dataset.item ?? ''}`; });

test('[019:NFR-6] TC-060 accessibility of S26, its menus, the loading screens and S27', async ({ browser }) => {
  test.setTimeout(600000);
  const { page } = await newHv(browser, { viewport: HD });
  await voc30(page);
  await setBalance(page, 100);
  const violations: string[] = [];
  const run = async (where: string) => { const v = await axe(page); if (v.length) violations.push(`${where}: ${v.join('; ')}`); console.log(`[TC-060] axe ${where}: ${v.length ? v.join('; ') : '0'}`); };
  const focusProblems: string[] = [];
  const focusIs = async (what: string, ok: (f: string) => boolean) => {
    await page.waitForTimeout(250);
    const f = await focusedName(page);
    if (!ok(f)) focusProblems.push(`${what}: focus on ${f}`);
  };
  // "Đang tải Giải trí…" (the 3D map held back 3 s) — announced as a status
  let hold = true;
  await page.route('**/assets/city-scene-*.js', async (r) => { if (hold) await new Promise((res) => setTimeout(res, 3000)); await r.continue(); });
  await page.goto('/giai-tri');
  const pageLoading = page.locator('.village-loading[data-loading="page"]');
  await expect(pageLoading).toBeVisible();
  await expect(pageLoading.getByRole('status')).toHaveText('Đang tải Giải trí…');
  await run('loading S26');
  hold = false;
  // S26: focus on the title when it opens
  await openMap(page);
  await page.goto('/giai-tri');
  // QA 2026-12-08: the loading screen is mounted only once the app has started — wait for the 3D map first, otherwise
  // "no loading screen" holds before the page exists and the menu button is pressed while S26 is still loading
  await waitScene(page, 60_000);
  await expect(page.locator('.village-loading[data-loading="page"]')).toHaveCount(0, { timeout: 60_000 });
  await focusIs('S26 opens', (f) => f.startsWith('H1|') && f.includes('Giải trí'));
  await run('S26');
  // 2. the menu: first row on open; ArrowRight on a group → first destination; ArrowLeft / Escape / "Quay lại" → the group row
  const g = guideButton(page);
  await g.focus();
  await page.keyboard.press('Enter');
  await focusIs('menu opens', (f) => f.includes('Khu trò chơi'));
  await run('S26 menu open');
  // 3. roles of the menu and the submenus
  const menu = page.getByRole('menu', { name: 'Chỉ đường' });
  await expect(menu.getByRole('menuitem')).toHaveCount(8);
  const pos = await menu.getByRole('menuitem').evaluateAll((els) => els.map((e) => [e.getAttribute('aria-posinset'), e.getAttribute('aria-setsize'), e.closest('li')?.getAttribute('role'), e.parentElement?.closest('[role=menu]')?.id]));
  console.log('[TC-060] menu rows (posinset, setsize, li role, menu)', JSON.stringify(pos));
  const names = await menu.getByRole('menuitem').evaluateAll((els) => els.map((e) => e.textContent?.trim()));
  expect(names).toEqual(MAIN_ROWS);
  for (const grp of ['Công viên', 'Giao tiếp']) {
    const row = page.getByRole('menuitem', { name: grp, exact: true });
    await expect(row).toHaveAttribute('aria-haspopup', 'menu');
    await expect(row).toHaveAttribute('aria-expanded', 'false');
  }
  const images = await page.locator('.village-guide img').evaluateAll((els) => els.map((e) => [e.getAttribute('alt'), e.getAttribute('aria-hidden')]));
  expect(images.every(([alt, hidden]) => alt === '' || hidden === 'true'), 'the 3D icons are skipped by screen readers').toBe(true);
  const canvasHidden = await page.locator('.village canvas').evaluate((c) => c.getAttribute('aria-hidden') === 'true' || !!c.closest('[aria-hidden="true"]') || c.getAttribute('role') === 'presentation');
  expect(canvasHidden, 'the canvas is skipped by screen readers').toBe(true);
  for (const [grp, rows, back] of [['Giao tiếp', TALK_ROWS, 'ArrowLeft'], ['Công viên', PARK_ROWS, 'Escape']] as const) {
    const row = page.getByRole('menuitem', { name: grp, exact: true });
    await row.focus();
    await page.keyboard.press('ArrowRight');
    const sub = page.getByRole('menu', { name: grp });
    await expect(sub).toBeVisible();
    await expect(row).toHaveAttribute('aria-expanded', 'true');
    expect(await sub.getByRole('menuitem').evaluateAll((els) => els.map((e) => e.textContent?.trim()))).toEqual(rows);
    await focusIs(`${grp} submenu opens`, (f) => f.includes(rows[0]!));
    if (grp === 'Giao tiếp') await run('S26 submenu Giao tiếp');
    await page.keyboard.press(back);
    await expect(sub).toBeHidden();
    await focusIs(`${grp} closed by ${back}`, (f) => f.includes(grp));
  }
  // close the menu: Escape, the button again, a tap outside → the button
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await focusIs('menu closed by Escape', (f) => f.includes('Chỉ đường'));
  const gb = (await g.boundingBox())!;
  await page.mouse.click(gb.x + gb.width / 2, gb.y + gb.height / 2);
  await expect(menu).toBeVisible();
  await page.mouse.click(gb.x + gb.width / 2, gb.y + gb.height / 2);
  await expect(menu).toBeHidden();
  await focusIs('menu closed by the button', (f) => f.includes('Chỉ đường'));
  await page.mouse.click(gb.x + gb.width / 2, gb.y + gb.height / 2);
  await expect(menu).toBeVisible();
  await page.mouse.click(420, 420);
  await expect(menu).toBeHidden();
  await focusIs('menu closed by a tap outside', (f) => f.includes('Chỉ đường'));
  // 4. contrast of the menu text and the button icons on a black and a white backdrop (scenes: TC-094)
  for (const bg of ['#000000', '#ffffff']) {
    await plainBackdrop(page, bg);
    await page.mouse.click(gb.x + gb.width / 2, gb.y + gb.height / 2);
    await expect(menu).toBeVisible();
    await page.mouse.move(5, 5);
    await page.waitForTimeout(500);
    const shot = await page.screenshot();
    const rects = await page.locator('#village-guide-menu .village-guide__name').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; }));
    const ratios = await shotContrast(page, shot, rects);
    console.log(`[TC-060] ${bg} menu text`, ratios.map((r) => r.toFixed(2)).join(' '));
    for (const r of ratios) if (r < 4.5) violations.push(`contrast ${bg}: menu text ${r.toFixed(2)}`);
    // V26-100: the white text of the "Giao tiếp" submenu (the outer edge of the dark frame is TC-098's)
    await page.getByRole('menuitem', { name: 'Giao tiếp', exact: true }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('menu', { name: 'Giao tiếp' })).toBeVisible();
    await page.waitForTimeout(500);
    const shot2 = await page.screenshot();
    const subRects = await page.locator('#village-guide-submenu .village-guide__name').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; }));
    const subRatios = await shotContrast(page, shot2, subRects);
    console.log(`[TC-060] ${bg} submenu text`, subRatios.map((r) => r.toFixed(2)).join(' '));
    if (subRects.length !== 9) violations.push(`contrast ${bg}: submenu rows measured ${subRects.length}`);
    for (const r of subRatios) if (r < 4.5) violations.push(`contrast ${bg}: submenu text ${r.toFixed(2)}`);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await plainBackdrop(page, null);
  }
  // the game's loading screen (S27 held back 3 s) — announced; then S27: focus on the game name; back → the building
  let holdLobby = true;
  await page.route('**/assets/LobbyPage-*.js', async (r) => { if (holdLobby) await new Promise((res) => setTimeout(res, 3000)); await r.continue(); });
  await page.goto('/giai-tri');
  await expect(page.locator('.village-loading[data-loading="page"]')).toHaveCount(0, { timeout: 60_000 });
  await label(page, 'runner').focus();
  await page.keyboard.press('Enter');
  const gameLoading = page.locator('.village-loading[data-loading="loading"]');
  await expect(gameLoading).toBeVisible();
  await expect(gameLoading.getByRole('status')).toHaveText(/^Đang tải .+…$/);
  await run('game loading screen');
  await page.waitForURL(/chay-cung-chibi/, { timeout: 30_000 });
  holdLobby = false;
  await expect(page.locator('.lobby__panel')).toBeVisible({ timeout: 30_000 });
  await focusIs('S27 opens', (f) => f.startsWith('H1|') && f.includes('Chạy cùng chibi'));
  await run('S27 runner');
  await evidence(page, 'TC-060', 's27');
  await page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.locator('.village-loading[data-loading="page"]')).toHaveCount(0, { timeout: 60_000 });
  await focusIs('back from S27', (f) => f.endsWith('|runner'));
  await label(page, 'store').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang/);
  await page.getByRole('button', { name: 'Quay lại' }).first().click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.locator('.village-loading[data-loading="page"]')).toHaveCount(0, { timeout: 60_000 });
  await focusIs('back from S24', (f) => f.endsWith('|store'));
  console.log('[TC-060] focus problems', JSON.stringify(focusProblems));
  console.log('[TC-060] violations', JSON.stringify(violations));
  expect(focusProblems).toEqual([]);
  expect(violations).toEqual([]);
});

test('[019:NFR-6] TC-060 accessibility of the 3D error screens (WebGL off): 0 AA errors, focus on the title, the line announced', async ({ browser }) => {
  test.setTimeout(240000);
  const { page } = await newHv(browser, { viewport: PHONE, noWebGL: true });
  await voc30(page);
  const out: string[] = [];
  for (const [where, path] of [['S26 error', '/giai-tri'], ['S27 error', '/giai-tri/chay-cung-chibi']] as const) {
    await page.goto(path);
    await expectError3d(page, 15_000);
    const ok = page.getByRole('button', { name: 'Tôi đã hiểu' });
    if (await ok.isVisible().catch(() => false)) await ok.click();
    await expect(error3d(page).getByRole('heading', { name: 'Không tải được hình 3D' })).toBeFocused();
    await expect(error3d(page).getByRole('alert')).toHaveCount(1);
    const v = await axe(page);
    console.log(`[TC-060] axe ${where}: ${v.length ? v.join('; ') : '0'}`);
    if (v.length) out.push(`${where}: ${v.join('; ')}`);
    await evidence(page, 'TC-060', where.replace(' ', '-'));
  }
  expect(out).toEqual([]);
});
