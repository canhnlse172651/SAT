/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { PHONE, ITEMS, closeExtra, closeOpened, evidence, label, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-11.1] TC-049 the equivalent list: 19 items in order, arrows, Enter / Space act at once', async ({ browser }) => {
  test.setTimeout(180000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await openMap(page);
  const list = page.getByRole('list', { name: /công trình/i }).or(page.locator('ul.village-labels'));
  const names = await page.locator('.village-label[data-item]').evaluateAll((els) => els.map((e) => [(e as HTMLElement).dataset.item, e.getAttribute('aria-label'), e.querySelector('.village-label__name')?.textContent]));
  expect(names.map((n) => n[0])).toEqual([...ITEMS]);
  for (const [id, aria, name] of names) {
    // "{tên}. {mô tả}" — a topic building carries its 022 badge with the name ("Nhà hàng Hôm nay 0/5. …")
    const topic = String(id).startsWith('conv') || id === 'airport' || id === 'station';
    const rest = aria!.slice(name!.length).replace(topic ? /^ Hôm nay \d+\/\d+/ : /^$/, '');
    expect(aria!.startsWith(name!) && /^\. \S/.test(rest), `${id}: ${aria}`).toBe(true);
    if (String(id).startsWith('soon')) expect(aria).toContain('Sắp ra mắt');
    if (String(id).startsWith('conv') || id === 'airport' || id === 'station') expect(aria, id!).toMatch(/Hôm nay \d\/\d/);
  }
  void list;
  // arrows move through the items
  await label(page, 'runner').focus();
  for (const id of ITEMS.slice(1, 5)) {
    await page.keyboard.press('ArrowRight');
    await expect(label(page, id)).toBeFocused();
  }
  await page.keyboard.press('ArrowLeft');
  await expect(label(page, 'soon1')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(label(page, 'store')).toBeFocused();
  // 2. Enter on "Cửa hàng": S24 at once, the chibi does not walk
  const tEnter = Date.now();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang/, { timeout: 3000 });
  // no walk first: the plaza → store door walk takes seconds (AC-12.7); S24 opens at once
  expect(Date.now() - tEnter, 'S24 at once').toBeLessThan(1000);
  await page.getByRole('button', { name: 'Quay lại' }).first().click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect.poll(async () => (await village(page)).scene, { timeout: 30_000 }).toMatch(/3d|still/);
  await page.waitForTimeout(600);
  await label(page, 'soon1').focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('status').filter({ hasText: 'Trò chơi này sắp ra mắt. Hãy quay lại sau.' })).toBeVisible({ timeout: 1000 });
  // 3. Enter on "Nhà sinh hoạt cộng đồng": walks to its door, nothing opens there
  await page.waitForTimeout(3500);
  await label(page, 'community').focus();
  await page.keyboard.press('Enter');
  const door = (await village(page)).doors.community as number[];
  await expect.poll(async () => (await village(page)).goal, { timeout: 3000 }).not.toBeNull();
  const g = (await village(page)).goal;
  console.log('[TC-049] goal', JSON.stringify(g), 'door', door[0], door[1]);
  expect(Math.hypot(g.x - door[0]!, g.z - door[1]!), 'goal = doors.community').toBeLessThan(0.05);
  await expect.poll(async () => { const v = await village(page); return v.player.walking === false && v.goal === null; }, { timeout: 40_000 }).toBe(true);
  const v = await village(page);
  expect(Math.hypot(v.player.x - door[0]!, v.player.z - door[1]!)).toBeLessThan(0.3);
  await page.waitForTimeout(1000);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.locator('.village-soon:not(.village-soon--figure)')).toHaveCount(0);
  await expect(page.locator('.village-loading')).toHaveCount(0);
  await evidence(page, 'TC-049', 3);
});
