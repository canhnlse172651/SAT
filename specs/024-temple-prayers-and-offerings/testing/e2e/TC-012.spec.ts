import { expect, test } from '@playwright/test';
import { MAP, PHONE, TEMPLE, closeOpened, evidence, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

const TAIL = ['Sân bay', 'Ga tàu', 'Chùa', 'Nhà sinh hoạt cộng đồng', 'Trang trại bò sữa'];

// V26-96: no 2D cards any more; V26-97 Q1: "Chùa" is the last list item that opens a place (#18, #19 are scenery).
test('[024:AC-2.4] TC-012 the equivalent list ends Sân bay, Ga tàu, Chùa, Nhà sinh hoạt cộng đồng, Trang trại bò sữa — the two after "Chùa" only walk there, "Chùa" opens S32; without 3D no 2D card grid', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  // 1. Mở S26, Tab vào danh sách tương đương, đọc mọi mục từ "Sân bay" tới hết
  await openMap(page);
  const list = page.getByRole('list', { name: 'Công trình trên bản đồ' });
  const items = list.getByRole('button');
  const names = await items.evaluateAll((es) => es.map((e) => (e.getAttribute('aria-label') ?? e.textContent ?? '').trim().split('.')[0]!.replace(/\s+Hôm nay\s+\d+\/\d+$/, '').trim()));
  const from = names.indexOf('Sân bay');
  const tail = names.slice(from);
  console.log('list tail', JSON.stringify(tail));
  expect(tail).toEqual(TAIL);
  await evidence(page, 'TC-012', 1);
  // 2. Lần lượt chọn bằng Enter "Nhà sinh hoạt cộng đồng", "Trang trại bò sữa", chờ nhân vật tới nơi; rồi chọn "Chùa"
  const scenery: Record<string, { url: string; dialogs: number; walked: boolean }> = {};
  for (const name of ['Nhà sinh hoạt cộng đồng', 'Trang trại bò sữa']) {
    const item = items.nth(names.indexOf(name));
    const before = (await village(page)).player;
    await item.focus();
    await page.keyboard.press('Enter');
    let walked = false;
    for (let i = 0; i < 300; i++) {
      const p = (await village(page)).player;
      if (p.walking) walked = true;
      if (walked && !p.walking) break;
      if (!walked && i > 40 && (Math.abs(p.x - before.x) > 1 || Math.abs(p.z - before.z) > 1)) walked = true;
      await page.waitForTimeout(200);
    }
    await page.waitForTimeout(1500);
    scenery[name] = { url: page.url(), dialogs: await page.getByRole('dialog').count(), walked };
    await evidence(page, 'TC-012', `2-${name === 'Trang trại bò sữa' ? 'farm' : 'house'}`);
  }
  const temple = items.nth(names.indexOf('Chùa'));
  await temple.focus();
  const t0 = Date.now();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${TEMPLE}$`));
  const openMs = Date.now() - t0;
  await expect(page.locator('[data-screen="S32"]')).toBeVisible();
  await evidence(page, 'TC-012', 2);
  // 3. Mở S26 khi không có 3D
  const no3d = await newHv(browser, { viewport: PHONE, noWebGL: true });
  await no3d.page.goto(MAP);
  await expect(no3d.page.getByRole('heading', { name: 'Không tải được hình 3D' })).toBeVisible({ timeout: 20_000 });
  const grid = await no3d.page.locator('.village-grid, .village-grid__list, .village-card').count();
  const card = await no3d.page.getByRole('button', { name: /^Chùa/ }).count();
  await evidence(no3d.page, 'TC-012', 3);
  console.log(JSON.stringify({ scenery, openMs, grid, card }));
  for (const [name, s] of Object.entries(scenery)) {
    expect.soft(s.url.endsWith(MAP), `${name}: no screen opens`).toBe(true);
    expect.soft(s.dialogs, `${name}: no box opens`).toBe(0);
    expect.soft(s.walked, `${name}: the chibi walks there`).toBe(true);
  }
  expect.soft(openMs, '"Chùa" opens S32 at once').toBeLessThan(3000);
  expect.soft(grid, 'step 3: no 2D card grid').toBe(0);
  expect.soft(card, 'step 3: no "Chùa" card').toBe(0);
});
