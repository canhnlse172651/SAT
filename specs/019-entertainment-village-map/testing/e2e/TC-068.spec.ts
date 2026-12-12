/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, bodyPoint, closeOpened, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-12.6] TC-068 a building: walk to its door (highlighted), turn to it, then load; already there: at once', async ({ browser }) => {
  test.setTimeout(150000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  const [x, y] = await bodyPoint(page, 'quiz');
  await page.mouse.click(x, y);
  const d = (await village(page)).doors.quiz as number[];
  await expect.poll(async () => { const g = (await village(page)).goal; return g ? Math.hypot(g.x - d[0]!, g.z - d[1]!) : 99; }, { timeout: 2000 }).toBeLessThan(0.05);
  let v = await village(page);
  expect(v.pending).toBe('quiz');
  expect(v.highlight).toBe('quiz');
  let last: any = v;
  const tail: number[] = [];
  while (!(await page.locator('.village-loading[data-loading="loading"]').count())) {
    last = await village(page).catch(() => last);
    tail.push(last.player?.facing);
    if (tail.length > 8) tail.shift();
    if (last.player?.walking) expect(last.highlight).toBe('quiz');
    await page.waitForTimeout(150);
  }
  const f = ((last.player.facing % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  console.log('[TC-068] facing on arrival', last.player.facing, 'last samples', tail.join(' '), 'door', d.join(' '));
  // turned to the door: doors are on the buildings' north side; a corner building (quiz) is turned by up to 45°
  expect(Math.abs(f - Math.PI), 'turned to the door').toBeLessThanOrEqual(Math.PI / 4 + 0.05);
  await expect(page.getByText('Đang tải AI là triệu phú…').first()).toBeVisible();
  await expect(page).toHaveURL(/ai-la-trieu-phu$/, { timeout: 15_000 });
  // 2. back (at the door), the building again
  await page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
  await expect.poll(async () => (await village(page)).scene, { timeout: 30_000 }).toMatch(/3d|still/);
  await page.waitForTimeout(800);
  const [x2, y2] = await bodyPoint(page, 'quiz');
  await page.mouse.click(x2, y2);
  await expect(page.locator('.village-loading[data-loading="loading"]')).toBeVisible({ timeout: 500 });
  v = await village(page);
  expect(v.player.walking).toBe(false);
});
