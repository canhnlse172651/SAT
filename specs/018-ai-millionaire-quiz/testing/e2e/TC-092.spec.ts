import { expect, test, type Page } from '@playwright/test';
import { api, answerUi, closeOpened, evidence, newHv, nextUi, quizState, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 300_000 });
test.use({ actionTimeout: 60_000 });

/**
 * The visible timer (seconds) against the server's remainingMs of the open question (round view, not an action). Under 30×
 * throttling reading the page text itself takes time, so the shown value belongs to a moment between tA and tB: the gap is the
 * distance from the shown value to the server's remaining time over that interval (server read at tC, right after).
 */
async function clockGap(page: Page): Promise<{ shown: number; server: number; gap: number; readMs: number } | null> {
  const tA = Date.now();
  const shownTxt = await page.locator('.quiz-timer').first().innerText({ timeout: 30_000 }).catch(() => '');
  const tB = Date.now();
  const srv = (await api(page, 'GET', '/api/game/quiz')).round;
  const tC = Date.now();
  const shown = Number(shownTxt);
  const rem = srv?.question?.remainingMs;
  if (!shownTxt || !Number.isFinite(shown) || rem == null || srv.question.graded) return null;
  const hi = (rem + (tC - tA)) / 1000; // remaining at tA
  const lo = (rem + (tC - tB)) / 1000; // remaining at tB
  const gap = shown > hi ? shown - hi : shown < lo ? lo - shown : 0;
  return { shown, server: rem / 1000, gap, readMs: tB - tA };
}

test('[018:AC-14.5] TC-092 Máy chậm (CPU 30×): trường quay hạ chất lượng (quality ≥ 1) nhưng vẫn chuyển động, scene luôn "3d"; hết chậm thì quality về 0', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  await expect.poll(async () => (await quizState(page)).scene, { timeout: 30_000 }).toBe('3d');
  await answerUi(page, true);
  await nextUi(page);
  const s0 = await quizState(page);
  expect(s0.scene).toBe('3d');
  expect(s0.quality).toBe(0);
  const gaps: number[] = [];
  // 1. CPU 30×
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 30 });
  const t0 = Date.now();
  const log1: string[] = [];
  let firstQ = -1;
  let shot10: Buffer | null = null;
  let shot11: Buffer | null = null;
  const scenes = new Set<string>();
  const studio = page.locator('section[aria-label="Trường quay"]');
  while (Date.now() - t0 < 15_000) {
    const s = await quizState(page);
    const sec = Math.round((Date.now() - t0) / 1000);
    scenes.add(s.scene);
    log1.push(`${sec}s fps=${s.fps} q=${s.quality} scene=${s.scene}`);
    if (s.quality >= 1 && firstQ < 0) firstQ = (Date.now() - t0) / 1000;
    if (!shot10 && Date.now() - t0 >= 10_000) shot10 = await studio.screenshot({ timeout: 60_000, animations: 'allow' });
    else if (shot10 && !shot11 && Date.now() - t0 >= 11_000) shot11 = await studio.screenshot({ timeout: 60_000, animations: 'allow' });
    const g = await clockGap(page);
    if (g) gaps.push(g.gap);
    await page.waitForTimeout(1000);
  }
  if (!shot11) shot11 = await studio.screenshot({ timeout: 60_000, animations: 'allow' });
  console.log('step1', log1.join(' | '));
  const errShown = await page.locator('[data-scene3d="error"]').count();
  const alerts = await page.getByRole('alert').allInnerTexts();
  await evidence(page, 'TC-092', 'cham');
  // 2. back to normal
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  // the QA attribute is refreshed by a 1 s interval that lags under 30× throttling: its first value after the throttle ends
  // is the step reached during the slow period (quality only steps up while frames are slow)
  const endOfSlow = await quizState(page);
  console.log('end of slow period', JSON.stringify({ q: endOfSlow.quality, scene: endOfSlow.scene, fps: endOfSlow.fps }));
  if (firstQ < 0 && endOfSlow.quality >= 1) firstQ = 15;
  scenes.add(endOfSlow.scene);
  const t1 = Date.now();
  const log2: string[] = [];
  const qs: number[] = [];
  const drops: { at: number; to: number }[] = [];
  while (Date.now() - t1 < 40_000) {
    const s = await quizState(page);
    scenes.add(s.scene);
    if (qs.length && s.quality < qs[qs.length - 1]!) drops.push({ at: (Date.now() - t1) / 1000, to: s.quality });
    qs.push(s.quality);
    log2.push(`${Math.round((Date.now() - t1) / 1000)}s q=${s.quality} scene=${s.scene}`);
    const g = await clockGap(page);
    if (g) gaps.push(g.gap);
    if (s.quality === 0 && qs.length > 1) break;
    await page.waitForTimeout(1000);
  }
  console.log('step2', log2.join(' | '), 'drops', JSON.stringify(drops));
  // 3. answer (q2 or, if it timed out, q3)
  if (await page.getByRole('button', { name: 'Câu tiếp' }).isVisible()) await nextUi(page);
  const g3 = await clockGap(page);
  if (g3) gaps.push(g3.gap);
  await answerUi(page, true);
  await evidence(page, 'TC-092', 'cham-xong');
  console.log('first quality>=1 at', firstQ, 's', 'shots', shot10?.length, shot11?.length, 'equal', shot10 && shot11 ? shot10.equals(shot11) : null);
  console.log('clock gaps (s)', gaps.map((x) => x.toFixed(2)).join(','));
  // expectations
  expect([...scenes]).toEqual(['3d']);
  expect(firstQ, 'quality ≥ 1 trong 15 giây chậm').toBeGreaterThan(0);
  expect(firstQ, 'không trước 2 s khởi động + 3 s chậm').toBeGreaterThanOrEqual(3);
  expect(shot10 && shot11 && !shot10.equals(shot11), 'trường quay vẫn chuyển động (ảnh giây 10 ≠ giây 11)').toBe(true);
  expect(errShown).toBe(0);
  expect(alerts.filter((a) => a.trim())).toEqual([]);
  expect(qs[qs.length - 1], 'quality về 0 trong 40 giây').toBe(0);
  drops.forEach((d, k) => expect(d.at - (k ? drops[k - 1]!.at : 0), 'mỗi bậc sau ≥ 10 giây mượt').toBeGreaterThanOrEqual(9));
  expect(Math.max(...gaps), 'đồng hồ lệch ≤ 1 giây').toBeLessThanOrEqual(1);
});
