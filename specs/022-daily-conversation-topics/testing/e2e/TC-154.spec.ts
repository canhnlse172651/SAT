import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, openMap, openMap3d, seedHv } from './helpers';

test.afterEach(closeOpened);

const IDS = ['conv1', 'conv2', 'conv3', 'conv4', 'conv5', 'conv6', 'conv7', 'airport', 'station'];

async function pics(page: Page) {
  let n = 0;
  for (const id of IDS) n += await page.locator(`[data-item="${id}"] [data-pic], [data-pic][data-item="${id}"], .village-card[data-item="${id}"]`).count();
  return n;
}

// V26-96 (AC-22.6 withdrawn): no 2D card or 2D picture of a topic building, with or without WebGL
test('[022:AC-22.6] TC-154 no 2D card / [data-pic] picture of the 9 topic buildings, WebGL off and on', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP, noWebGL: true });
  await openMap(page);
  await page.waitForTimeout(3000);
  const off = await pics(page);
  const offAll = await page.locator('[data-pic]').count();
  await evidence(page, 'TC-154', 1);
  const g = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(g.page);
  const on = await pics(g.page);
  const onAll = await g.page.locator('[data-pic]').count();
  console.log('[TC-154]', JSON.stringify({ off, offAll, on, onAll, offError: await page.locator('[data-scene3d="error"]').count() }));
  expect(off, 'WebGL off: no topic picture / card').toBe(0);
  expect(offAll).toBe(0);
  expect(on, 'WebGL on: no topic picture / card').toBe(0);
  expect(onAll).toBe(0);
  await evidence(g.page, 'TC-154', 2);
});
