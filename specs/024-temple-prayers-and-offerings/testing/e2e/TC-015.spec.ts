import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, dragMapTo, evidence, guideTo, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-2.6] TC-015 reduced motion: incense smoke, gate lanterns and bamboo stand still; S26 keeps working', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, reducedMotion: true });
  // 1. Mở S26, đi tới chùa
  await openMap(page);
  await guideTo(page, 'Chùa');
  await expect.poll(async () => (await village(page)).player.x, { timeout: 60_000 }).toBeLessThan(-63);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 10_000 }).toBe(false);
  // the compound in the middle of the window (drag), one zoom step
  const mid = async (): Promise<[number, number]> => {
    const p = (await village(page)).parts.temple;
    return [(p.hall[0] + p.gate[0]) / 2, (p.hall[1] + p.gate[1]) / 2];
  };
  await dragMapTo(page, mid);
  await page.getByRole('button', { name: 'Phóng to' }).click();
  await page.waitForTimeout(1200);
  await dragMapTo(page, mid);
  await page.waitForTimeout(1500);
  const p = (await village(page)).parts.temple;
  const xs = [p.gate[0], p.hall[0], p.smoke[0], p.lantern1[0], p.lantern2[0], p.bamboo1[0], p.bamboo2[0]];
  const ys = [p.gate[1], p.hall[1], p.smoke[1], p.lantern1[1], p.lantern2[1], p.bamboo1[1], p.bamboo2[1]];
  const x0 = Math.max(0, Math.min(...xs) - 60);
  const y0 = Math.max(70, Math.min(...ys) - 60);
  const clip = { x: x0, y: y0, width: Math.min(DESKTOP.width - 80, Math.max(...xs) + 60) - x0, height: Math.min(DESKTOP.height - 10, Math.max(...ys) + 60) - y0 };
  // 2. Chụp hai ảnh cách 2 giây
  const a = await page.screenshot({ clip });
  await page.waitForTimeout(2000);
  const b = await page.screenshot({ clip });
  await evidence(page, 'TC-015', 1, clip);
  expect(a.equals(b), 'the temple area is the same in both pictures').toBe(true);
  // S26 still works: zoom, "Chỉ đường"
  const z = (await village(page)).zoom;
  await page.getByRole('button', { name: 'Thu nhỏ' }).click();
  await expect.poll(async () => (await village(page)).zoom).toBeLessThan(z);
  await page.getByRole('button', { name: 'Chỉ đường' }).click();
  await page.getByRole('menuitem', { name: 'Công viên' }).click(); // V26-91: "Quảng trường" sits in the "Công viên" submenu
  await expect(page.getByRole('menuitem', { name: 'Quảng trường' })).toBeVisible();
  await page.getByRole('menuitem', { name: 'Quảng trường' }).click();
  await expect.poll(async () => (await village(page)).player.x, { timeout: 60_000 }).toBeGreaterThan(-5);
  await evidence(page, 'TC-015', 2);
});
