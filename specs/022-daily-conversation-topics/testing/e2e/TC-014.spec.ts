import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, openGuide, openMap3d, seedHv, toDoor, village } from './helpers';

test.afterEach(closeOpened);

const ROWS: [string, string][] = [
  ['conv1', 'Nhà hàng'],
  ['conv2', 'Khách sạn'],
  ['conv3', 'Siêu thị & chợ'],
  ['conv4', 'Trà sữa & cà phê'],
  ['conv5', 'Đi lại & hỏi đường'],
  ['conv6', 'Bệnh viện & nhà thuốc'],
  ['conv7', 'Ngân hàng & bưu điện'],
];

test('[022:AC-2.8] TC-014 every topic door in town is reached from the plaza within 12 s', async ({ browser }) => {
  test.setTimeout(400_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  const times: Record<string, number> = {};
  for (const [id, name] of ROWS) {
    await page.goto('about:blank');
    await openMap3d(page);
    const v0 = await village(page);
    expect(Math.hypot(v0.player.x - v0.spawn.x, v0.player.z - v0.spawn.z), 'starts at the plaza').toBeLessThan(1.5);
    await openGuide(page);
    await page.getByRole('menu', { name: 'Chỉ đường' }).getByRole('menuitem', { name: 'Giao tiếp' }).click();
    const row = page.getByRole('menu', { name: 'Giao tiếp' }).getByRole('menuitem', { name, exact: true });
    const t0 = Date.now();
    await row.click();
    let t = -1;
    let started = false;
    while (Date.now() - t0 < 30_000) {
      const v = await village(page);
      if (v.player.walking) started = true;
      if (started && !v.player.walking && !v.goal) {
        t = Date.now() - t0;
        expect(toDoor(v, id), `${name} at the door`).toBeLessThan(1.5);
        break;
      }
      await page.waitForTimeout(50);
    }
    times[name] = t;
  }
  console.log('[TC-014]', JSON.stringify(times));
  await evidence(page, 'TC-014', 1);
  for (const [, name] of ROWS) {
    expect(times[name], name).toBeGreaterThan(0);
    expect(times[name], name).toBeLessThanOrEqual(12_000);
  }
});
