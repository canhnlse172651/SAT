import { expect, test } from '@playwright/test';
import { WIDE, anchors, closeOpened, evidence, newHv, openTopic, story } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-15.7] TC-196 decorative surroundings of the hotel; tapping them never walks the chibi outside', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: WIDE });
  // 1. S31 Khách sạn at 1900 × 1000: sidewalk, entrance canopy, plants, street lamps (screenshot).
  await openTopic(page, 'khach-san');
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-196', 1);
  const box = (await page.locator('.story-stage').boundingBox())!;
  // Tap the sidewalk at the left and right edges and in front of the entrance: the chibi never goes there.
  for (const [x, y] of [
    [20, box.height / 2],
    [box.width - 20, box.height / 2],
    [box.width / 2 + 120, box.height - 6],
  ] as const) {
    await page.mouse.click(box.x + x, box.y + y);
    await page.waitForTimeout(2500);
    const you = (await anchors(page)).you;
    expect(Math.hypot(you.x - x, you.y - y), `chibi at ${you.x},${you.y} after tapping ${x},${y}`).toBeGreaterThan(60);
    expect((await story(page)).phase).toBe('await');
  }
  await evidence(page, 'TC-196', 2);
});
