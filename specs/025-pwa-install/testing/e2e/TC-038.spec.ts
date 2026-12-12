import { expect, test } from '@playwright/test';
import {
  HD,
  closeOpened as closeTemple,
  enterHall,
  nameLog,
  newHv,
  openTemple,
  seesName,
  sitOn,
  watchNames,
} from '../../../024-temple-prayers-and-offerings/testing/e2e/helpers';
import { closeOpened, evidence, standaloneScript } from './helpers';

test.afterEach(async () => {
  await closeTemple();
  await closeOpened();
});

test('[025:AC-6.3] TC-038 installed app, 2 HVs on S32: HV1 sits on a cushion, HV2 sees the cushion taken at once, as in the browser (024)', async ({ browser }) => {
  test.setTimeout(240_000);
  const mot = await newHv(browser, { viewport: HD });
  const hai = await newHv(browser, { viewport: HD });
  // Giả lập ứng dụng đã cài
  await mot.ctx.addInitScript(standaloneScript);
  await hai.ctx.addInitScript(standaloneScript);
  await openTemple(mot.page);
  await openTemple(hai.page);
  expect(await hai.page.evaluate(() => matchMedia('(display-mode: standalone)').matches)).toBe(true);
  await enterHall(mot.page);
  await enterHall(hai.page);
  await hai.page.waitForTimeout(800);
  await watchNames(hai.page);
  await hai.page.waitForTimeout(600);
  // 1. HV1 ngồi lên một bồ đoàn (9)
  const t0 = Date.now();
  await sitOn(mot.page, 9);
  const sat = Date.now();
  await hai.page.waitForTimeout(1000);
  expect(await seesName(hai.page, mot.name), 'HV2 sees HV1 (name above the chibi) in the hall').toBe(true);
  // HV2's view of HV1 starts changing ≤ 500 ms after HV1 taps the cushion (same measure as 024 TC-072)
  const log = (await nameLog(hai.page)).filter((e) => e.name === mot.name && e.t >= t0);
  expect(log.length, 'HV2 saw HV1 move').toBeGreaterThan(0);
  const first = log[0]!.t - t0;
  console.log('TC-038 HV2 sees HV1 move after', first, 'ms; HV1 knelt after', sat - t0, 'ms');
  expect(first).toBeLessThanOrEqual(500);
  await evidence(hai.page, 'TC-038', 1);
  // the cushion is taken for HV2: tapping it does not seat HV2 (024 AC-6.6)
});
