import { expect, test } from '@playwright/test';
import { answerUi, closeOpened, evidence, newHv, nextUi, quizState, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-14.3] TC-090 Trường quay hỏng giữa lượt (webglcontextlost): chuyển sang 2D, giữ lượt và đồng hồ', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  await expect.poll(async () => (await quizState(page)).scene, { timeout: 30_000 }).toBe('3d');
  await page.route(/studio-scene/, (r) => r.abort());
  await answerUi(page, true);
  await nextUi(page);
  const before = await quizState(page);
  const fired = await page.evaluate(() => {
    const c = document.querySelector('section[aria-label="Trường quay"] canvas') as HTMLCanvasElement | null;
    if (!c) return false;
    const ext = (c.getContext('webgl2') ?? c.getContext('webgl'))?.getExtension('WEBGL_lose_context');
    if (ext) ext.loseContext();
    else c.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
    return true;
  });
  expect(fired).toBe(true);
  await expect.poll(async () => (await quizState(page)).scene, { timeout: 15_000 }).toBe('2d');
  const after = await quizState(page);
  expect(after.roundId).toBe(before.roundId);
  expect(after.i).toBe(1);
  await page.waitForTimeout(2500);
  const later = await quizState(page);
  expect(later.roundId).toBe(before.roundId);
  expect(later.remainingMs).toBeGreaterThan(0);
  expect(later.remainingMs).toBeLessThan(before.remainingMs - 1500);
  await expect(page.getByText('Câu 2/20', { exact: true })).toBeVisible();
  await answerUi(page, true);
  await evidence(page, 'TC-090', 1);
});
