import { expect, test } from '@playwright/test';
import { DESKTOP, anchors, closeOpened, evidence, newHv, openTopic, playStage, story, waitPhase, watchInterlude, youTo } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-19.9] TC-221 airport: after stage 1 the chibi stays at the check-in counter, then walks to the exchange', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await openTopic(page, 'san-bay');
  // 1. Learn stage 1 (interlude "suitcase on the belt").
  await playStage(page);
  await watchInterlude(page);
  await page.waitForTimeout(800);
  // 2. `at` and the chibi's position.
  expect((await story(page)).at).toBe('checkin');
  const a = await anchors(page);
  expect(youTo(a, 'checkin'), 'chibi at the check-in counter').toBeLessThan(60);
  expect(youTo(a, 'door'), 'not at the entrance').toBeGreaterThan(100);
  await evidence(page, 'TC-221', 1);
  // 3. "Nói chuyện với Nhân viên đổi tiền": walks from check-in to the exchange, then stage 2.
  await page.getByRole('button', { name: 'Nói chuyện với Nhân viên đổi tiền' }).click();
  const path: { x: number; y: number }[] = [];
  for (let i = 0; i < 60; i++) {
    const s = await story(page);
    path.push((await anchors(page)).you);
    if (s.phase === 'stage') break;
    await page.waitForTimeout(150);
  }
  await waitPhase(page, ['stage']);
  expect((await story(page)).at).toBe('exchange');
  const moved = path.filter((p, i) => i > 0 && Math.hypot(p.x - path[i - 1]!.x, p.y - path[i - 1]!.y) > 2).length;
  expect(moved, 'the chibi walked').toBeGreaterThan(1);
  await evidence(page, 'TC-221', 2);
});
