import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openMap, openMap3d, sameHvOtherDevice, stagesViaApi } from './helpers';
import type { Page } from '@playwright/test';

test.afterEach(closeOpened);

async function labels(page: Page, cls: string) {
  const get = async (id: string) => (await page.locator(`.${cls}[data-item="${id}"] .village-label__count`).innerText()).trim();
  return { conv1: await get('conv1'), conv2: await get('conv2'), airport: await get('airport'), station: await get('station') };
}

test('[022:AC-14.1] TC-086 labels "Hôm nay {k}/{n}" on the floating names, the list and the 2D cards', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page, ctx } = await newHv(browser, { viewport: DESKTOP });
  const flat = await sameHvOtherDevice(browser, ctx, { viewport: DESKTOP, noWebGL: true });
  const check = async (want: Record<string, string>, shot: string) => {
    await openMap3d(page);
    expect(await labels(page, 'village-label')).toEqual(want);
    // the list = the floating names' buttons: their accessible names carry the same label
    for (const [id, l] of Object.entries(want)) await expect(page.locator(`.village-label[data-item="${id}"]`)).toHaveAttribute('aria-label', new RegExp(` ${l}\\. `));
    await openMap(flat.page);
    await expect(flat.page.locator('.village-card').first()).toBeVisible();
    expect(await labels(flat.page, 'village-card')).toEqual(want);
    await evidence(page, 'TC-086', shot);
  };
  await check({ conv1: 'Hôm nay 0/5', conv2: 'Hôm nay 0/5', airport: 'Hôm nay 0/4', station: 'Hôm nay 0/3' }, 1);
  const run = await stagesViaApi(page, 'nha-hang', 2);
  await stagesViaApi(page, 'san-bay', 1);
  await check({ conv1: 'Hôm nay 2/5', conv2: 'Hôm nay 0/5', airport: 'Hôm nay 1/4', station: 'Hôm nay 0/3' }, 2);
  await stagesViaApi(page, 'nha-hang', 5, 3, run);
  await check({ conv1: 'Hôm nay 5/5', conv2: 'Hôm nay 0/5', airport: 'Hôm nay 1/4', station: 'Hôm nay 0/3' }, 3);
});
