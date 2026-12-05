/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, clickAt, closeExtra, closeOpened, evidence, guideButton, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-16.4] TC-096 taps between rows / on the menu margin and the glass edge of a button never reach the map', async ({ browser }) => {
  test.setTimeout(180000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  await clickAt(page, guideButton(page));
  const menu = page.locator('#village-guide-menu');
  await expect(menu).toBeVisible();
  await page.waitForTimeout(400);
  const panel = page.locator('.village-guide').first();
  const pb = (await panel.boundingBox())!;
  const rows = await page.locator('#village-guide-menu [role=menuitem]').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }));
  console.log('[TC-096] panel', JSON.stringify(pb), 'rows', JSON.stringify(rows.slice(0, 3)));
  const notRow = (x: number, y: number) =>
    page.evaluate(([px, py]) => { const e = document.elementFromPoint(px!, py!); return !!e && !!e.closest('.village-guide') && !e.closest('[role=menuitem]'); }, [x, y]);
  // a point between rows 2 and 3 (scan the seam), and a point on the inner margin (left padding, beside row 4)
  const r2 = rows[1]!;
  const r3 = rows[2]!;
  let between: [number, number] | null = null;
  for (let y = r2.y + r2.h - 3; y <= r3.y + 3; y += 0.5) if (await notRow(r2.x + r2.w / 2, y)) { between = [r2.x + r2.w / 2, y]; break; }
  let margin: [number, number] | null = null;
  for (let x = pb.x + 1; x < rows[3]!.x + 4; x += 1) if (await notRow(x, rows[3]!.y + rows[3]!.h / 2)) { margin = [x, rows[3]!.y + rows[3]!.h / 2]; break; }
  if (!margin) for (let y = pb.y + 1; y < rows[0]!.y; y += 1) if (await notRow(pb.x + pb.width / 2, y)) { margin = [pb.x + pb.width / 2, y]; break; }
  console.log('[TC-096] between', JSON.stringify(between), 'margin', JSON.stringify(margin));
  expect(between, 'a seam between two rows that is not a row').not.toBeNull();
  expect(margin, 'an inner margin of the menu').not.toBeNull();
  const v0 = await village(page);
  const unchanged = async (step: string) => {
    await page.waitForTimeout(400);
    const v = await village(page);
    expect(v.goal, `${step}: goal`).toEqual(v0.goal);
    expect(Math.hypot(v.target[0] - v0.target[0], v.target[1] - v0.target[1]), `${step}: target`).toBeLessThan(0.01);
    expect(v.player.walking, `${step}: the chibi stands`).toBe(false);
    expect(v.highlight, `${step}: nothing chosen`).toBeNull();
    await expect(menu, `${step}: the menu stays open`).toBeVisible();
    await expect(page).toHaveURL(/\/giai-tri$/);
  };
  // 1.
  await page.mouse.click(between![0], between![1]);
  await unchanged('1 between rows');
  await page.mouse.click(margin![0], margin![1]);
  await unchanged('1 margin');
  // 2. press on the margin, drag 80 px
  await page.mouse.move(margin![0], margin![1]);
  await page.mouse.down();
  for (let s = 1; s <= 8; s++) await page.mouse.move(margin![0] - 10 * s, margin![1]);
  await page.mouse.up();
  await unchanged('2 drag on the margin');
  await evidence(page, 'TC-096', 1);
  // 3. close, tap the glass near the edge of "Phóng to"
  await clickAt(page, guideButton(page));
  await expect(menu).toBeHidden();
  const zb = (await page.getByRole('button', { name: 'Phóng to' }).boundingBox())!;
  const r = Math.min(zb.width, zb.height) / 2;
  const edge: [number, number] = [zb.x + zb.width / 2 + (r - 4) * Math.SQRT1_2, zb.y + zb.height / 2 - (r - 4) * Math.SQRT1_2];
  const top = await page.evaluate(([px, py]) => document.elementFromPoint(px!, py!)?.closest('button')?.getAttribute('aria-label'), edge);
  console.log('[TC-096] edge point', JSON.stringify(edge), top);
  const before = await village(page);
  await page.mouse.click(edge[0], edge[1]);
  await page.waitForTimeout(500);
  const after = await village(page);
  expect(after.zoom, 'the map zoomed in').toBeGreaterThan(before.zoom);
  expect(after.goal, 'no destination').toBeNull();
  expect(after.player.walking).toBe(false);
  expect(after.follow, 'no drag of the map').toBe(before.follow);
});
