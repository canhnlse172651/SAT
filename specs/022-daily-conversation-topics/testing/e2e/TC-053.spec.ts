import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, openMap3d, playStage, sameHvOtherDevice, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-10.4] TC-053 progress follows the HV to another device: "Hôm nay 1/3" and "Tiếp tục từ chặng 2/3"', async ({ browser }) => {
  test.setTimeout(180_000);
  const a = await newHv(browser, { viewport: DESKTOP });
  await a.page.goto(TOPIC('ngan-hang-buu-dien'));
  await waitPhase(a.page, ['await']);
  await playStage(a.page);
  await expect.poll(async () => (await story(a.page)).saved, { timeout: 15_000 }).toBe('saved');
  const b = await sameHvOtherDevice(browser, a.ctx, { viewport: DESKTOP });
  await openMap3d(b.page);
  await expect(b.page.locator('.village-label[data-item="conv7"] .village-label__count')).toHaveText('Hôm nay 1/3');
  await expect(b.page.getByText(/Hôm nay đã hoàn thành \d\/3 tình huống|Hôm nay: (Đã hoàn thành|Chưa học)/)).toHaveCount(0);
  await evidence(b.page, 'TC-053', 1);
  await b.page.goto(TOPIC('ngan-hang-buu-dien'));
  await waitPhase(b.page, ['await']);
  await expect(b.page.getByText(/^Tiếp tục từ chặng 2\/3: .+/)).toBeVisible();
  await expect(b.page.getByText(/Hôm nay đã hoàn thành \d\/3 tình huống|Hôm nay: (Đã hoàn thành|Chưa học)/)).toHaveCount(0);
  await evidence(b.page, 'TC-053', 2);
});
