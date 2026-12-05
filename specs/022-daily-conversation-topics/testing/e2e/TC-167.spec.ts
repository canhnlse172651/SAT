import { expect, test, type Page } from '@playwright/test';
import { closeOpened, evidence, openMap3d, seedHv } from './helpers';

test.afterEach(closeOpened);

async function measure(page: Page, menu: string) {
  return page.getByRole('menu', { name: menu }).evaluate((m) => {
    const list = (m.matches('.village-guide__list') ? m : m.querySelector('.village-guide__list')) as HTMLElement;
    const box = (m.closest('.village-guide') as HTMLElement | null) ?? (m as HTMLElement);
    const lr = list.getBoundingClientRect();
    const rows = Array.from(list.querySelectorAll('[role="menuitem"]')).map((r) => r.getBoundingClientRect());
    const whole = rows.filter((r) => r.top >= lr.top - 0.5 && r.bottom <= lr.bottom + 0.5).length;
    const cs = getComputedStyle(list);
    return {
      h: box.getBoundingClientRect().height,
      win: innerHeight,
      scrollH: list.scrollHeight,
      clientH: list.clientHeight,
      barW: list.offsetWidth - list.clientWidth,
      sbw: cs.scrollbarWidth,
      whole,
      rows: rows.length,
    };
  });
}

for (const vp of [{ width: 640, height: 360 }, { width: 800, height: 400 }]) {
  test(`[022:AC-24.4] TC-167 ${vp.width}×${vp.height}: menu and "Giao tiếp" group ≤ 70 % high, scroll inside without a visible scrollbar, ≥ 5 whole rows, every row by keys`, async ({ browser }) => {
    test.setTimeout(150_000);
    const { page } = await seedHv(browser, 2, { viewport: vp });
    await openMap3d(page);
    await page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
    await expect(page.getByRole('menu', { name: 'Chỉ đường' })).toBeVisible();
    const m1 = await measure(page, 'Chỉ đường');
    // wheel / keys scroll
    await page.getByRole('menu', { name: 'Chỉ đường' }).hover();
    await page.mouse.wheel(0, 200);
    await page.waitForTimeout(300);
    await page.getByRole('menu', { name: 'Chỉ đường' }).getByRole('menuitem', { name: 'Giao tiếp' }).click();
    await expect(page.getByRole('menu', { name: 'Giao tiếp' })).toBeVisible();
    await page.waitForTimeout(300);
    const m2 = await measure(page, 'Giao tiếp');
    console.log('[TC-167]', vp.width, 'menu', JSON.stringify(m1), 'group', JSON.stringify(m2));
    for (const [k, m] of [['menu', m1], ['group', m2]] as const) {
      expect(m.h / m.win, `${k} ≤ 70 % of the window`).toBeLessThanOrEqual(0.7);
      expect(m.barW, `${k}: no visible scrollbar`).toBe(0);
      if (m.scrollH > m.clientH) expect(m.whole, `${k}: ≥ 5 whole rows at once`).toBeGreaterThanOrEqual(vp.height <= 360 ? 5 : 5);
    }
    // every row by keys: the last two rows of the group come into view
    await page.getByRole('menu', { name: 'Giao tiếp' }).getByRole('menuitem').first().focus();
    const names: string[] = [];
    for (let i = 0; i < 9; i++) {
      const vis = await page.evaluate(() => {
        const e = document.activeElement as HTMLElement;
        const l = e.closest('.village-guide__list')!.getBoundingClientRect();
        const r = e.getBoundingClientRect();
        return { name: e.querySelector('.village-guide__name')?.textContent?.trim() ?? '', inView: r.top >= l.top - 1 && r.bottom <= l.bottom + 1 };
      });
      names.push(vis.name);
      expect(vis.inView, `${vis.name} scrolled into view`).toBe(true);
      await page.keyboard.press('ArrowDown');
    }
    expect(names.slice(-2)).toEqual(['Ga tàu', 'Sân bay']);
    await evidence(page, 'TC-167', `${vp.width}`);
  });
}
