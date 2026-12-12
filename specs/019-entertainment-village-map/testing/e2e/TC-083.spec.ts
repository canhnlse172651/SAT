/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, clickAt, closeExtra, closeOpened, evidence, guideButton, guideTo, label, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-14.5] TC-083 closing the menu (Escape, button, outside, other button, Tab, submenu) keeps the walk to "Cửa hàng"', async ({ browser }) => {
  test.setTimeout(300000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  // precondition: a long walk to "Cửa hàng" — start at the dairy farm (east outskirts), then tap the shop on the whole map
  await guideTo(page, 'Trang trại bò sữa');
  await expect.poll(async () => (await village(page)).goal !== null, { timeout: 5000 }).toBe(true);
  await expect.poll(async () => { const v = await village(page); return v.goal === null && !v.player.walking; }, { timeout: 60_000 }).toBe(true);
  for (let k = 0; k < 12 && (await village(page)).zoom > 0; k++) {
    await clickAt(page, page.getByRole('button', { name: 'Thu nhỏ' }));
    await page.waitForTimeout(250);
  }
  await clickAt(page, label(page, 'store'));
  await expect.poll(async () => (await village(page)).pending, { timeout: 3000 }).toBe('store');
  await page.waitForTimeout(400);
  const base = await village(page);
  const menu = page.locator('#village-guide-menu');
  const g = guideButton(page);
  const same = async (step: string) => {
    await page.waitForTimeout(400);
    const v = await village(page);
    expect(v.pending, `${step}: pending`).toBe('store');
    expect(v.goal && Math.hypot(v.goal.x - base.goal.x, v.goal.z - base.goal.z), `${step}: goal`).toBeLessThan(0.01);
    expect(v.follow, `${step}: follow`).toBe(base.follow);
    expect(v.player.walking, `${step}: still walking`).toBe(true);
    await expect(page).toHaveURL(/\/giai-tri$/);
    return v;
  };
  const open = async () => {
    await clickAt(page, g);
    await expect(menu).toBeVisible();
  };
  /** A map point (the canvas on top) away from the menu, the buttons and the floating names. */
  const mapPoint = async (): Promise<[number, number]> => {
    for (const [x, y] of [[420, 420], [300, 500], [520, 300], [200, 360], [640, 560]] as [number, number][]) {
      const top = await page.evaluate(([px, py]) => document.elementFromPoint(px!, py!)?.tagName, [x, y]);
      if (top === 'CANVAS') return [x, y];
    }
    throw new Error('no free map point');
  };
  // 1. Escape
  await open();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(g).toBeFocused();
  await same('1 Escape');
  // 2. the button again
  await open();
  await clickAt(page, g);
  await expect(menu).toBeHidden();
  await expect(g).toBeFocused();
  await same('2 button');
  // 3. a map point outside the menu: closes only, sets no destination
  const [mx, my] = await mapPoint();
  await open();
  await page.mouse.click(mx, my);
  await expect(menu).toBeHidden();
  await expect(g).toBeFocused();
  await same('3 outside');
  // 4. "Phóng to"
  await open();
  const z0 = (await village(page)).zoom;
  await clickAt(page, page.getByRole('button', { name: 'Phóng to' }));
  await expect(menu).toBeHidden();
  await expect.poll(async () => (await village(page)).zoom, { timeout: 2000 }).toBeGreaterThan(z0);
  await same('4 zoom in');
  // 5. the round "Kênh chung" icon (020)
  await open();
  await clickAt(page, page.getByRole('button', { name: /^Kênh chung/ }).first());
  await expect(menu).toBeHidden();
  const chat = page.getByRole('tab', { name: /Kênh chung/ }).or(page.getByRole('textbox', { name: /Nhập tin nhắn/ }));
  await expect(chat.first()).toBeVisible();
  await same('5 Kênh chung');
  await evidence(page, 'TC-083', 'chat');
  await clickAt(page, page.getByRole('button', { name: 'Thu gọn' }).first());
  // 6. Tab
  await open();
  await page.keyboard.press('Tab');
  await expect(menu).toBeHidden();
  const focus = await page.evaluate(() => {
    const a = document.activeElement as HTMLElement | null;
    return { tag: a?.tagName, name: a?.getAttribute('aria-label') ?? a?.textContent?.trim().slice(0, 30), inMenu: !!a?.closest('.village-guide'), guide: a?.classList.contains('village-zoom__guide') };
  });
  console.log('[TC-083] focus after Tab', JSON.stringify(focus));
  expect(focus.tag === 'BODY' || focus.inMenu || focus.guide, 'focus moved on to the next element').toBe(false);
  await same('6 Tab');
  const [nx, ny] = await mapPoint();
  // 7. "Giao tiếp" → a tap on the submenu's margin closes nothing; a map tap outside both closes both
  await open();
  await clickAt(page, page.getByRole('menuitem', { name: 'Giao tiếp', exact: true }));
  const sub = page.locator('.village-guide--sub');
  await expect(sub).toBeVisible();
  const sb = (await sub.boundingBox())!;
  const first = (await page.locator('#village-guide-submenu [role=menuitem]').first().boundingBox())!;
  const marginY = (sb.y + first.y) / 2;
  console.log('[TC-083] submenu margin', JSON.stringify({ sb, first }));
  expect(first.y - sb.y, 'the submenu has a margin above its first row').toBeGreaterThan(2);
  await page.mouse.click(sb.x + sb.width / 2, marginY);
  await page.waitForTimeout(300);
  await expect(sub).toBeVisible();
  await expect(menu).toBeVisible();
  await same('7 submenu margin');
  await page.mouse.click(nx, ny);
  await expect(sub).toBeHidden();
  await expect(menu).toBeHidden();
  await same('7 outside both');
  // arrival: S24 opens as AC-12.6
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang/, { timeout: 60_000 });
});
