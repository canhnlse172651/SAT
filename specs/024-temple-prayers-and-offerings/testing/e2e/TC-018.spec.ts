import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openMap } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-3.3] TC-018 640 × 360: the 8-row menu (V26-90) scrolls inside without a scrollbar, ≥ 5 full rows, "Chùa" reachable', async ({ browser }) => {
  test.setTimeout(90_000);
  const vp = { width: 640, height: 360 };
  const { page } = await newHv(browser, { viewport: vp });
  await openMap(page);
  // 1. Mở "Chỉ đường"
  await page.getByRole('button', { name: 'Chỉ đường' }).click();
  const menu = page.getByRole('menu', { name: 'Chỉ đường' });
  await expect(menu).toBeVisible();
  const items = menu.getByRole('menuitem');
  await expect(items).toHaveCount(8); // V26-90: 8 top-level rows
  // no visible scrollbar
  const sb = await menu.evaluate((e) => {
    const cs = getComputedStyle(e);
    return { gutter: (e as HTMLElement).offsetWidth - e.clientWidth, sw: cs.scrollbarWidth, sh: e.scrollHeight, ch: e.clientHeight };
  });
  expect(sb.gutter).toBeLessThanOrEqual(1);
  console.log('menu scroll', JSON.stringify(sb));
  const full = async () => {
    const box = (await menu.boundingBox())!;
    let k = 0;
    for (let i = 0; i < 8; i++) {
      const r = (await items.nth(i).boundingBox())!;
      if (r.y >= box.y - 0.5 && r.y + r.height <= box.y + box.height + 0.5 && r.y + r.height <= vp.height) k++;
    }
    return k;
  };
  expect(await full()).toBeGreaterThanOrEqual(5);
  await evidence(page, 'TC-018', 1);
  // 2. Cuộn bằng con lăn
  const box = (await menu.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, 800);
  await page.waitForTimeout(600);
  const chua = items.nth(5);
  await expect(chua).toHaveText('Chùa');
  const r = (await chua.boundingBox())!;
  const mb = (await menu.boundingBox())!;
  expect(r.y + r.height).toBeLessThanOrEqual(Math.min(mb.y + mb.height, vp.height) + 1);
  expect(r.y).toBeGreaterThanOrEqual(mb.y - 1);
  expect(await full()).toBeGreaterThanOrEqual(5);
  await evidence(page, 'TC-018', 2);
});
