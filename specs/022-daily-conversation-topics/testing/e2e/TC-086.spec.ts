import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openMap3d, stagesViaApi } from './helpers';
import type { Page } from '@playwright/test';

test.afterEach(closeOpened);

async function labels(page: Page) {
  const get = async (id: string) => (await page.locator(`.village-label[data-item="${id}"] .village-label__count`).innerText()).trim();
  return { conv1: await get('conv1'), conv2: await get('conv2'), airport: await get('airport'), station: await get('station') };
}

// V26-96: no 2D cards — the floating names and the equivalent list (the same buttons' accessible names) carry the label
test('[022:AC-14.1] TC-086 labels "Hôm nay {k}/{n}" on the floating names and the equivalent list, no 2D card', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  const check = async (want: Record<string, string>, shot: number | string) => {
    await openMap3d(page);
    expect(await labels(page)).toEqual(want);
    for (const [id, l] of Object.entries(want)) await expect(page.locator(`.village-label[data-item="${id}"]`)).toHaveAttribute('aria-label', new RegExp(` ${l}\. `));
    expect(await page.locator('.village-card').count(), 'no 2D card').toBe(0);
    await evidence(page, 'TC-086', shot);
  };
  await check({ conv1: 'Hôm nay 0/5', conv2: 'Hôm nay 0/5', airport: 'Hôm nay 0/4', station: 'Hôm nay 0/3' }, 1);
  const run = await stagesViaApi(page, 'nha-hang', 2);
  await stagesViaApi(page, 'san-bay', 1);
  await check({ conv1: 'Hôm nay 2/5', conv2: 'Hôm nay 0/5', airport: 'Hôm nay 1/4', station: 'Hôm nay 0/3' }, 2);
  await stagesViaApi(page, 'nha-hang', 5, 3, run);
  await check({ conv1: 'Hôm nay 5/5', conv2: 'Hôm nay 0/5', airport: 'Hôm nay 1/4', station: 'Hôm nay 0/3' }, 3);
});
