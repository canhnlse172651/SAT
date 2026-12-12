import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, hvOf, newWorkspace, openMap3d, seedHv, village } from './helpers';

test.afterEach(closeOpened);

/** §7 / V26-69 – V26-71: each topic building on its own block around the park (north = −z, east = +x). */
const QUAD: Record<string, (x: number, z: number) => boolean> = {
  conv1: (x, z) => x < -8 && z < -8, // Nhà hàng tây bắc
  conv4: (x, z) => Math.abs(x) < 20 && z < -15, // Trà sữa & cà phê bắc
  conv2: (x, z) => x > 8 && z < -8, // Khách sạn đông bắc
  conv6: (x, z) => x < -15 && Math.abs(z) < 22, // Bệnh viện tây
  conv3: (x, z) => x < -5 && z > 8, // Siêu thị & chợ tây nam
  conv7: (x, z) => Math.abs(x) < 22 && z > 15, // Ngân hàng & bưu điện nam
  conv5: (x, z) => x > 8 && z > 8, // Đi lại & hỏi đường đông nam
};

test('[022:AC-2.1] TC-007 seven topic buildings on their own blocks around the park, outskirts in the south, no "Phố giao tiếp"', async ({ browser }) => {
  test.setTimeout(180_000);
  const a = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(a.page);
  // 1. zoom out to 0 %
  const out = a.page.getByRole('button', { name: 'Thu nhỏ' });
  for (let i = 0; i < 30 && (await out.isEnabled()); i++) await out.click();
  await expect.poll(async () => (await village(a.page)).zoom).toBeLessThanOrEqual(0.01);
  await a.page.waitForTimeout(800);
  await evidence(a.page, 'TC-007', 'zoom0');
  // 2. doors
  const va = await village(a.page);
  for (const [id, inQuad] of Object.entries(QUAD)) {
    const d = va.doors[id];
    expect(d, id).toBeTruthy();
    expect(inQuad(d[0], d[1]), `${id} door ${d[0]},${d[1]}`).toBe(true);
  }
  // the town ends before the outskirts: airport / station doors well south of every town building
  const townMaxZ = Math.max(...Object.keys(QUAD).map((id) => va.doors[id][1]));
  for (const id of ['airport', 'station']) expect(va.doors[id][1], id).toBeGreaterThan(townMaxZ + 10);
  await expect(a.page.getByText('Phố giao tiếp')).toHaveCount(0);
  expect(JSON.stringify(va.features ?? {})).not.toMatch(/streetSign|phoGiaoTiep/i);
  // 3. an HV of workspace B
  const gvB = await newWorkspace(browser);
  const b = await hvOf(browser, gvB.page, { viewport: DESKTOP });
  await openMap3d(b.page);
  const vb = await village(b.page);
  const pick = (v: any) => Object.fromEntries(Object.entries(v.doors).map(([k, d]: [string, any]) => [k, [d[0], d[1]]]));
  expect(pick(vb)).toEqual(pick(va));
  await evidence(b.page, 'TC-007', 'B');
});
