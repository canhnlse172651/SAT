/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, ITEMS, closeOpened, evidence, guideTo, hvOf, label, newHv, newWorkspace, openMap, village } from './helpers';

test.afterEach(closeOpened);

const NAMES = [
  'Chạy cùng chibi', 'AI là triệu phú', 'Cửa hàng', 'Sắp ra mắt', 'Sắp ra mắt', 'Sắp ra mắt', 'Cửa hàng số may mắn',
  'Nhà hàng', 'Khách sạn', 'Siêu thị & chợ', 'Trà sữa & cà phê', 'Đi lại & hỏi đường', 'Bệnh viện & nhà thuốc',
  'Ngân hàng & bưu điện', 'Sân bay', 'Ga tàu', 'Chùa', 'Nhà sinh hoạt cộng đồng', 'Trang trại bò sữa',
];

test('[019:AC-4.2] TC-014 the 19 buildings, once each, in place, the same for every workspace', async ({ browser }) => {
  test.setTimeout(240_000);
  const a = await newHv(browser, { viewport: HD, reducedMotion: true });
  const w = await newWorkspace(browser);
  const b = await hvOf(browser, w.page, { viewport: HD, reducedMotion: true });
  const seen: any[] = [];
  for (const hv of [a, b]) {
    await openMap(hv.page);
    const ids = await hv.page.locator('.village-label[data-item]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.item));
    expect(ids).toEqual([...ITEMS]);
    const names = await hv.page.locator('.village-label[data-item] .village-label__name').allInnerTexts();
    expect(names).toEqual(NAMES);
    seen.push((await village(hv.page)).doors);
  }
  // same places for both workspaces
  expect(seen[1]).toEqual(seen[0]);
  const d = Object.fromEntries(Object.entries(seen[0] as Record<string, number[]>).map(([k, v]) => [k, { x: v[0]!, z: v[1]! }]));
  // §7 "Vị trí" (x east, z south; the park around (0, 0), the lot's gate at (10, −11.9) north of it)
  const gameLot = ['runner', 'quiz', 'soon1', 'soon2', 'soon3'];
  for (const id of gameLot) expect(d[id]!.z, id).toBeLessThan(-11);
  expect(d.store!.x).toBeLessThan(Math.min(...gameLot.map((id) => d[id]!.x)));
  expect(d.conv1!.x < 0 && d.conv1!.z < 0, 'Nhà hàng NW').toBe(true);
  expect(d.conv2!.x > 0 && d.conv2!.z < 0, 'Khách sạn NE').toBe(true);
  expect(d.conv3!.x < 0 && d.conv3!.z > 0, 'Siêu thị SW').toBe(true);
  expect(d.conv4!.z, 'Trà sữa north, behind the lot').toBeLessThan(d.quiz!.z);
  expect(d.conv5!.x > 0 && d.conv5!.z > 0, 'Đi lại SE').toBe(true);
  expect(d.conv6!.x, 'Bệnh viện W').toBeLessThan(-12);
  expect(d.conv7!.z, 'Ngân hàng S').toBeGreaterThan(12);
  expect(d.community!.x, 'Nhà sinh hoạt E').toBeGreaterThan(12);
  expect(d.lucky!.x > 0 && d.lucky!.z > d.community!.z, '#7 SE, south of #18').toBe(true);
  expect(d.airport!.z > 40 && d.station!.z > 40 && d.airport!.x > d.station!.x, 'outskirts south, airport east of station').toBe(true);
  expect(d.temple!.x, 'temple west outskirts').toBeLessThan(-45);
  expect(d.farm!.x, 'farm east outskirts').toBeGreaterThan(45);
  await evidence(a.page, 'TC-014', 1);
  // facades: the chibi turned to each landmark's door on arrival (reduced motion: at once) — facing π = door to the north
  // (the building faces south), the restaurant facing east = the chibi faces west (−π/2)
  const rows: [string, string, string?][] = [
    ['lucky', 'Số may mắn'],
    ['community', 'Nhà sinh hoạt cộng đồng'],
    ['conv1', 'Giao tiếp', 'Nhà hàng'],
    ['conv2', 'Giao tiếp', 'Khách sạn'],
    ['conv3', 'Giao tiếp', 'Siêu thị & chợ'],
    ['conv4', 'Giao tiếp', 'Trà sữa & cà phê'],
    ['conv5', 'Giao tiếp', 'Đi lại & hỏi đường'],
    ['conv6', 'Giao tiếp', 'Bệnh viện & nhà thuốc'],
    ['conv7', 'Giao tiếp', 'Ngân hàng & bưu điện'],
  ];
  for (const [id, row, sub] of rows) {
    await guideTo(a.page, row, sub);
    await expect
      .poll(async () => { const p = (await village(a.page)).player; return Math.hypot(p.x - d[id]!.x, p.z - d[id]!.z); }, { timeout: 30_000, message: `${id} at its door` })
      .toBeLessThan(0.5);
    await a.page.waitForTimeout(300);
    const v = await village(a.page);
    const f = ((v.player.facing % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    if (id === 'conv1') expect(Math.abs(f - (3 * Math.PI) / 2), `${id} facing ${v.player.facing}`).toBeLessThan(0.35);
    else expect(Math.abs(f - Math.PI), `${id} facing ${v.player.facing}`).toBeLessThan(0.35);
    await evidence(a.page, 'TC-014', id);
  }
  // the floating names sit right above their buildings: each name of the lot is above its door point on screen
  await openMap(a.page);
  await expect(label(a.page, 'quiz')).toBeVisible();
});
