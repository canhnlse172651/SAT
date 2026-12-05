import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-16.5] TC-102 tapping the chef while stage 1 waits: no move, "Bây giờ hãy nói chuyện với Phục vụ."', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await page.waitForTimeout(1500);
  const a = await anchors(page);
  const box = (await page.locator('.story-stage').boundingBox())!;
  await page.mouse.click(box.x + a.chef.x, box.y + (a.chef.y + a.chef.head) / 2);
  await expect(page.locator('.story-panel').last()).toContainText('Bây giờ hãy nói chuyện với Phục vụ.');
  await page.waitForTimeout(1000);
  const b = await anchors(page);
  expect(Math.hypot(b.you.x - a.you.x, b.you.y - a.you.y)).toBeLessThan(3);
  expect((await story(page)).phase).toBe('await');
  await evidence(page, 'TC-102', 1);
});
