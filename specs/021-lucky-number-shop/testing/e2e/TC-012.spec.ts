import { expect, test } from '@playwright/test';
import { HD, clickAt, closeOpened, evidence, guideButton, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-2.6] TC-012 "Chỉ đường" → "Số may mắn" walks the chibi to the door (highlighted), turns it to the door, opens nothing', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  const start = (await village(page)).player;
  expect(Math.hypot(start.x, start.z - 2.5)).toBeLessThan(1);
  await clickAt(page, guideButton(page));
  await clickAt(page, page.getByRole('menuitem', { name: 'Số may mắn', exact: true }));
  let highlighted = false;
  let walked = false;
  for (let k = 0; k < 300; k++) {
    const v = await village(page);
    if (v.player.walking) walked = true;
    if (v.player.walking && v.highlight === 'lucky') highlighted = true;
    if (walked && !v.player.walking) break;
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(1500);
  const v = await village(page);
  const d = v.doors.lucky as number[];
  const f = ((v.player.facing % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  console.log(JSON.stringify({ player: v.player, door: d.slice(0, 2), highlighted }));
  expect(walked).toBe(true);
  expect(highlighted).toBe(true);
  expect(Math.hypot(v.player.x - d[0]!, v.player.z - d[1]!)).toBeLessThan(0.8);
  expect(Math.abs(f - Math.PI), `facing ${v.player.facing} (π = towards the south-facing door)`).toBeLessThan(0.35);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await evidence(page, 'TC-012');
});
