import { expect, test } from '@playwright/test';
import { city, closeOpened as closeCity, guideTo, openCity, player, waitWalk } from '../../../020-online-city-chat/testing/e2e/helpers';
import { closeOpened, evidence, standaloneScript } from './helpers';

test.afterEach(async () => {
  await closeCity();
  await closeOpened();
});

test('[025:AC-6.3] TC-037 installed app, 2 HVs of one workspace on S26: HV2 sees HV1\'s chibi start walking within 500 ms, as in the browser (020)', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['', '']);
  // Giả lập ứng dụng đã cài on both devices
  await a!.ctx.addInitScript(standaloneScript);
  await b!.ctx.addInitScript(standaloneScript);
  await openCity(a!.page);
  await openCity(b!.page);
  expect(await a!.page.evaluate(() => matchMedia('(display-mode: standalone)').matches)).toBe(true);
  // HV2 (b) samples HV1's (a) position every 50 ms from the moment HV1 chooses a destination
  const seen: { t: number; walking: boolean }[] = [];
  let t0 = 0;
  const sampling = (async () => {
    while (!t0) await b!.page.waitForTimeout(10);
    for (let k = 0; k < 400; k++) {
      const p = await player(b!.page, a!.id);
      if (p) seen.push({ t: Date.now() - t0, walking: p.walking });
      if (p?.walking) break;
      await b!.page.waitForTimeout(50);
    }
  })();
  // 1. HV1 đi bộ tới một điểm ("Chỉ đường" → "Cửa hàng")
  await a!.page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
  const row = a!.page.getByRole('menuitem', { name: 'Cửa hàng', exact: true });
  await row.waitFor();
  t0 = Date.now();
  await row.click();
  // 2. HV2 quan sát
  await sampling;
  const start = seen.find((s) => s.walking);
  console.log('TC-037 HV2 sees HV1 walking after', start?.t, 'ms');
  expect(start, 'HV2 sees HV1 walk').toBeTruthy();
  expect(start!.t).toBeLessThanOrEqual(500);
  await evidence(b!.page, 'TC-037', 1);
  await waitWalk(a!.page).catch(() => undefined);
  void guideTo;
});
