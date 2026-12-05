import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, stagesViaApi, waitPhase } from './helpers';
import { playAllRecording } from './v58';

test.afterEach(closeOpened);

test('[022:AC-25.2] TC-176 Ngân hàng stages 2 – 3: only the stage character speaks; the post clerk only in stage 3, after the interlude', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await stagesViaApi(page, 'ngan-hang-buu-dien', 1);
  await page.goto(TOPIC('ngan-hang-buu-dien'));
  await waitPhase(page, ['await']);
  const r = await playAllRecording(page);
  const sp = Object.fromEntries(Object.entries(r.speakers).map(([k, v]) => [k, [...v].filter((w) => w !== 'you')]));
  console.log('[TC-176] speakers per stage', JSON.stringify(sp), 'first', JSON.stringify(r.firstWho));
  expect(sp['2']).toHaveLength(1);
  expect(sp['3']).toHaveLength(1);
  expect(sp['2']![0]).not.toBe(sp['3']![0]);
  expect(r.firstWho[1]).toMatch(/bưu điện/i);
  expect(r.firstWho[0]).not.toMatch(/bưu điện/i);
  await evidence(page, 'TC-176', 1);
});
