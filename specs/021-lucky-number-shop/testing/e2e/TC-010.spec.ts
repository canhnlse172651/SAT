import { type Page, expect, test } from '@playwright/test';
import { DESKTOP, bodyPoint, bringIntoView, closeOpened, evidence, label, newHv, openMap, settleBoxes, village, waitLoaded } from './helpers';

test.afterEach(closeOpened);

async function backOnMap(page: Page) {
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect.poll(async () => (await village(page).catch(() => ({}))).scene, { timeout: 30_000 }).toBe('3d');
  await page.waitForTimeout(1200);
}

test('[021:AC-2.4] TC-010 back from S28: the chibi at the shop\'s door, back to it, zoom 50 %, centred, focus on the building / list item', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await openMap(page);
  // 1. the building → S28 → "Quay lại"
  await bringIntoView(page, 'lucky');
  const [x, y] = await bodyPoint(page, 'lucky');
  await page.mouse.click(x, y);
  await expect(page).toHaveURL(/so-may-man$/, { timeout: 30_000 });
  await waitLoaded(page);
  await settleBoxes(page);
  await backOnMap(page);
  const v = await village(page);
  const d = v.doors.lucky as number[];
  const f = ((v.player.facing % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  console.log('back', JSON.stringify({ player: v.player, zoom: v.zoom, door: d }));
  expect(Math.hypot(v.player.x - d[0]!, v.player.z - d[1]!)).toBeLessThan(0.8);
  // the door faces south (019: facing π = towards a south-facing door), back to it = facing 0
  expect(Math.min(f, 2 * Math.PI - f), `facing ${v.player.facing}`).toBeLessThan(0.35);
  expect(v.zoom).toBeCloseTo(0.5, 2);
  const vp = page.viewportSize()!;
  expect(Math.abs(v.player.sx - vp.width / 2)).toBeLessThan(vp.width * 0.08);
  expect(Math.abs(v.player.sy - vp.height / 2)).toBeLessThan(vp.height * 0.12);
  expect(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset?.item)).toBe('lucky');
  await evidence(page, 'TC-010', 'building');
  // 2. from the list item → "Quay lại"
  await label(page, 'lucky').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/so-may-man$/);
  await waitLoaded(page);
  await backOnMap(page);
  expect(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset?.item)).toBe('lucky');
  await evidence(page, 'TC-010', 'list');
});
