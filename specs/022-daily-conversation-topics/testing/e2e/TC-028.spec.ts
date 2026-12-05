/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, playStage, setOption, story, waitPhase, watchBubbles } from './helpers';

test.afterEach(closeOpened);

async function run(page: any, voice: boolean) {
  await page.goto(TOPIC('sieu-thi-cho'));
  await waitPhase(page, ['await']);
  if (!voice) await setOption(page, 'Tự động đọc', false);
  else expect(await setOption(page, 'Tự động đọc', true)).toBe(true);
  await watchBubbles(page);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  const t0 = await page.evaluate(() => performance.now());
  await playStage(page);
  const b: { t: number; who: string; han: string }[] = await page.evaluate(() => (window as any).__bubbles);
  const first = b.find((x) => x.t >= t0 - 50) ?? b[0]!;
  const gaps: number[] = [];
  for (let i = 1; i < b.length; i++) if (b[i]!.who !== 'you') gaps.push(Math.round(b[i]!.t - b[i - 1]!.t));
  return { firstDelay: Math.round(first.t - t0), gaps, b };
}

test('[022:AC-5.3] TC-028 the other character\'s next line comes 0.8 – 1.5 s after the previous (no voice), right after the reading (voice)', async ({ browser }) => {
  test.setTimeout(240_000);
  const a = await newHv(browser, { viewport: DESKTOP });
  const r1 = await run(a.page, false);
  console.log('[TC-028 no voice]', r1.firstDelay, r1.gaps);
  await evidence(a.page, 'TC-028', 1);
  expect.soft(r1.firstDelay, 'first line at once').toBeLessThan(500);
  expect(r1.gaps.length).toBeGreaterThan(2);
  for (const g of r1.gaps) {
    expect(g).toBeGreaterThanOrEqual(800 - 40);
    expect(g).toBeLessThanOrEqual(1500 + 60);
  }
  const b = await newHv(browser, { viewport: DESKTOP, voice: true });
  const r2 = await run(b.page, true);
  console.log('[TC-028 voice]', r2.firstDelay, r2.gaps);
  await evidence(b.page, 'TC-028', 2);
  expect.soft(r2.firstDelay, 'first line at once (voice)').toBeLessThan(500);
  // the fake voice ends 400 ms after it starts: the next line follows right after it
  for (const g of r2.gaps) {
    expect(g).toBeGreaterThanOrEqual(380);
    expect(g).toBeLessThanOrEqual(900);
  }
  expect((await story(b.page)).voice).toBeTruthy();
});
