import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, newHv, stagesViaApi, story, waitPhase } from './helpers';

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

// V26-96 / V26-97 rewrite (lần 2): a tap on the companion while the HV walks to a far floor point stops the walk at once
test('[022:AC-16.5] TC-102 (lần 2) tapping the companion while walking to a far floor point: stops at once, "Bây giờ hãy nói chuyện với {vai}."', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await stagesViaApi(page, 'nha-hang', 1);
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await'], 60_000);
  expect((await story(page)).stage).toBe(2);
  await page.waitForTimeout(1500);
  const box = (await page.locator('.story-stage').boundingBox())!;
  const a = await anchors(page);
  const role = (await page.locator('.story-panel__talk').last().innerText()).replace(/^Nói chuyện với /, '').trim();
  // the farthest meeting point from the HV = a far floor point
  const meets = Object.keys(a).filter((k) => k.startsWith('meet:')).map((k) => a[k]).sort((p, q) => Math.hypot(q.x - a.you.x, q.y - a.you.y) - Math.hypot(p.x - a.you.x, p.y - a.you.y));
  const far = meets[0];
  await page.mouse.click(box.x + far.x + 30, box.y + far.y + 10);
  await expect.poll(async () => { const n = (await anchors(page)).you; return Math.hypot(n.x - a.you.x, n.y - a.you.y); }, { timeout: 5000, intervals: [100] }).toBeGreaterThan(8);
  await page.waitForTimeout(400);
  const m = await anchors(page);
  await page.mouse.click(box.x + m.friend.x, box.y + (m.friend.y + m.friend.head) / 2);
  // the QA anchors refresh at most every 250 ms: the stop position is read once they have caught up
  await page.waitForTimeout(350);
  const stopAt = (await anchors(page)).you;
  await page.waitForTimeout(800);
  const after = (await anchors(page)).you;
  const moved = Math.hypot(after.x - stopAt.x, after.y - stopAt.y);
  console.log('[TC-102] lần 2', JSON.stringify({ role, far, start: a.you, stopAt, after, moved }));
  await expect(page.locator('.story-panel').last()).toContainText(`Bây giờ hãy nói chuyện với ${role}.`);
  expect(moved, 'stopped at once (feet unchanged after 0,8 s)').toBeLessThan(3);
  expect(Math.hypot(after.x - far.x, after.y - far.y), 'did not reach the far point').toBeGreaterThan(20);
  await evidence(page, 'TC-102', 2);
});
