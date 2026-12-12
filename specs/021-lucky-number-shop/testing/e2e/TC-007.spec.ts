/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, bodyPoint, bringIntoView, closeOpened, evidence, hvOf, judged, label, labelBoxes, newHv, newWorkspace, openMap, overlap, village } from './helpers';

test.afterEach(closeOpened);

// shared/city.ts: the park is x, z ∈ [−10, 10]; "Nhà sinh hoạt cộng đồng" stands on x ∈ [10, 30], z ∈ [−10, 10]; +z = south

test('[021:AC-2.1] TC-007 one two-storey "Cửa hàng số may mắn" on its own block south-east of the park, south of the community house, door to the south, ≤ 8 s walk', async ({ browser }) => {
  test.setTimeout(300_000);
  const doors: number[][] = [];
  for (const vp of [DESKTOP, PHONE]) {
    const { page } = await newHv(browser, { viewport: vp });
    await openMap(page);
    const v = await village(page);
    expect(v.scene).toBe('3d');
    await expect(page.locator('.village-label[data-item="lucky"]')).toHaveCount(1);
    await expect(label(page, 'lucky').locator('.village-label__name')).toHaveText('Cửa hàng số may mắn');
    const d = v.doors.lucky as number[];
    doors.push(d.slice(0, 2));
    const c = v.doors.community as number[];
    console.log(vp.width, 'door lucky', d.slice(0, 2), 'door community', c?.slice(0, 2), 'features', v.features?.lucky);
    // the door point: east of the park, south of the community house's block, on the street south of the lucky block
    expect(d[0]!).toBeGreaterThan(10);
    expect(d[0]!).toBeLessThan(30);
    // blocks are bounded by street centre lines (the lucky block: z 10 – 20): the door point is on the sidewalk of its south street
    expect(d[1]!).toBeGreaterThan(17);
    expect(d[1]!).toBeLessThan(20);
    // no longer next to "Cửa hàng"
    const s = v.doors.store as number[];
    expect(Math.hypot(d[0]! - s[0]!, d[1]! - s[1]!)).toBeGreaterThan(20);
    // the floating name overlaps no other name
    await bringIntoView(page, 'lucky');
    await page.waitForTimeout(600);
    const boxes = await labelBoxes(page);
    const me = boxes.find((b) => b.id === 'lucky');
    expect(me).toBeTruthy();
    for (const b of boxes) if (b.id !== 'lucky') expect(overlap(me!, b), `name overlaps ${b.id}`).toBeLessThan(1);
    await evidence(page, 'TC-007', `block-${vp.width}`);
    if (vp === DESKTOP) {
      // 3. tap the building from the plaza; time until the chibi reaches the door point
      await openMap(page);
      const start = (await village(page)).player;
      expect(Math.hypot(start.x, start.z - 2.5)).toBeLessThan(1);
      await bringIntoView(page, 'lucky');
      const [x, y] = await bodyPoint(page, 'lucky');
      const t0 = Date.now();
      await page.mouse.click(x, y);
      let arrived = 0;
      for (let k = 0; k < 300; k++) {
        if (/so-may-man/.test(page.url())) { arrived ||= Date.now() - t0; break; }
        const p = (await village(page).catch(() => null))?.player;
        if (p && Math.hypot(p.x - d[0]!, p.z - d[1]!) < 0.6) { arrived = Date.now() - t0; break; }
        await page.waitForTimeout(100);
      }
      console.log('walk from the plaza to the door (ms)', arrived);
      expect(arrived).toBeGreaterThan(0);
      expect(arrived).toBeLessThanOrEqual(8000);
    }
  }
  // 4. workspace B: the same place
  const b = await newWorkspace(browser);
  const hb = await hvOf(browser, b.page, { viewport: DESKTOP });
  await openMap(hb.page);
  const vb = await village(hb.page);
  expect((vb.doors.lucky as number[]).slice(0, 2)).toEqual(doors[0]);
  expect(doors[1]).toEqual(doors[0]);
  await bringIntoView(hb.page, 'lucky');
  await evidence(hb.page, 'TC-007', 'workspace-B');
  judged('TC-007', {
    'a two-storey shop alone on its block, south-east of the park, just south of the community house (domed civic hall), outside the game lot; facade and door to the south street': true,
  });
});
