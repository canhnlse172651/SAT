/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { HD, clickAt, closeExtra, closeOpened, evidence, newHv, quietMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const rowsOf = (page: Page, sel: string) =>
  page.locator(`${sel} [role=menuitem]`).evaluateAll((els) =>
    els.map((e) => {
      const r = e.getBoundingClientRect();
      const ic = e.querySelector('[class*="village-guide__icon"]') as HTMLElement | null;
      const ib = ic?.getBoundingClientRect();
      return { name: e.querySelector('.village-guide__name')?.textContent?.trim(), y: r.y, h: r.height, icon: ic ? { tag: ic.tagName, cls: ic.className, w: ib!.width, h: ib!.height, x: ib!.x, y: ib!.y } : null };
    }));

async function openEarly(page: Page) {
  await page.goto('/giai-tri');
  await expect.poll(async () => (await village(page).catch(() => ({}))).scene ?? 'loading', { timeout: 120_000, intervals: [50] }).not.toBe('loading');
  const icons = (await village(page)).icons;
  const b = (await page.locator('.village-zoom__guide').boundingBox())!;
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await expect(page.locator('#village-guide-menu')).toBeVisible();
  return icons;
}

test('[019:AC-14.8] TC-092 rows without their 3D icon yet show a same-size placeholder; nothing moves when the icon arrives', async ({ browser }) => {
  test.setTimeout(400000);
  const { page } = await newHv(browser, { viewport: HD });
  await quietMap(page);
  const cdp = await page.context().newCDPSession(page);
  // 4× is the test case's slowdown; on this machine's GPU the icons are ready before the first tap at 4×, so the
  // precondition (icons not yet ready) needs more: RATE (logged)
  const RATE = Number(process.env.QA_TC092_RATE ?? 12);
  console.log('[TC-092] CPU slowdown', RATE);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  // 1.
  const icons0 = await openEarly(page);
  console.log('[TC-092] icons when the menu opened', icons0);
  expect(icons0, 'opened before the 20 icons were ready').toBeLessThan(20);
  await page.waitForTimeout(300); // the menu's opening animation
  const main1 = await rowsOf(page, '#village-guide-menu');
  await clickAt(page, page.getByRole('menuitem', { name: 'Giao tiếp', exact: true }));
  await expect(page.locator('#village-guide-submenu')).toBeVisible();
  await page.waitForTimeout(400); // the submenu's opening animation
  const sub1 = await rowsOf(page, '#village-guide-submenu');
  await evidence(page, 'TC-092', 'placeholders');
  const placeholders = [...main1, ...sub1].filter((r) => r.icon && r.icon.tag !== 'IMG');
  console.log('[TC-092] placeholders', placeholders.length, JSON.stringify(placeholders.slice(0, 2)));
  expect(placeholders.length, 'rows still showing a placeholder').toBeGreaterThan(0);
  for (const r of [...main1, ...sub1]) {
    expect(r.icon, `${r.name}: an icon or a placeholder`).not.toBeNull();
    expect(Math.round(r.icon!.w), `${r.name}: 44 px wide`).toBe(44);
    expect(Math.round(r.icon!.h), `${r.name}: 44 px high`).toBe(44);
  }
  // 2. the icons arrive: nothing moves
  await expect.poll(async () => (await village(page)).icons, { timeout: 120_000 }).toBe(20);
  await page.waitForTimeout(500);
  const sub2 = await rowsOf(page, '#village-guide-submenu');
  const main2 = await rowsOf(page, '#village-guide-menu');
  for (const [before, after] of [[main1, main2], [sub1, sub2]] as const)
    before.forEach((r, i) => {
      const n = after[i]!;
      expect(n.icon!.tag, `${r.name}: now a picture`).toBe('IMG');
      expect(Math.abs(n.y - r.y), `${r.name}: row y unchanged`).toBeLessThanOrEqual(0.5);
      expect(Math.abs(n.h - r.h), `${r.name}: row height unchanged`).toBeLessThanOrEqual(0.5);
      expect(Math.abs(n.icon!.w - r.icon!.w) + Math.abs(n.icon!.h - r.icon!.h), `${r.name}: icon size unchanged`).toBeLessThanOrEqual(0.5);
    });
  // 3. reload, open at once, choose a row that still shows its placeholder
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  const icons3 = await openEarly(page);
  const rows3 = await rowsOf(page, '#village-guide-menu');
  const dest = rows3.find((r) => r.icon && r.icon.tag !== 'IMG' && !['Công viên', 'Giao tiếp'].includes(r.name!));
  const group = rows3.find((r) => r.icon && r.icon.tag !== 'IMG' && ['Công viên', 'Giao tiếp'].includes(r.name!));
  console.log('[TC-092] 3: icons', icons3, 'placeholder rows', rows3.filter((r) => r.icon?.tag !== 'IMG').map((r) => r.name).join(', '));
  if (group) {
    await clickAt(page, page.getByRole('menuitem', { name: group.name!, exact: true }));
    await expect(page.getByRole('menu', { name: group.name! }), 'a group row still opens its submenu').toBeVisible();
    await page.keyboard.press('Escape');
  }
  expect(dest, 'a destination row still showing its placeholder').toBeTruthy();
  if (!(await page.locator('#village-guide-menu').isVisible())) await clickAt(page, page.locator('.village-zoom__guide'));
  await clickAt(page, page.getByRole('menuitem', { name: dest!.name!, exact: true }));
  await expect(page.locator('#village-guide-menu')).toBeHidden();
  await expect.poll(async () => { const v = await village(page); return v.goal !== null || v.player.walking; }, { timeout: 10_000 }).toBe(true);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
});
