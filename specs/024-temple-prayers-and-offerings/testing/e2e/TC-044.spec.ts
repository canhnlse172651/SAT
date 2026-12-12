import { expect, test } from '@playwright/test';
import { HD, closeOpened, evidence, kneelingHv, myPrayers, openPrayer, panelMessage, prayerBox, prayerField } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-7.5] TC-044 a failed send (no network) keeps the box and the text, "Chưa gửi được lời cầu nguyện. Vui lòng thử lại."', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await kneelingHv(browser, { viewport: HD });
  const text = 'Cầu cho cả nhà bình an.';
  // mất mạng: the prayer request never reaches the system
  await page.route('**/api/temple/prayers', (r) => (r.request().method() === 'POST' ? r.abort('internetdisconnected') : r.continue()));
  // 1. Gõ lời, "Gửi lời cầu nguyện"
  await openPrayer(page);
  await prayerField(page).fill(text);
  await prayerBox(page).getByRole('button', { name: 'Gửi lời cầu nguyện' }).click();
  await expect(prayerBox(page).getByText('Chưa gửi được lời cầu nguyện. Vui lòng thử lại.', { exact: true })).toBeVisible();
  await expect(prayerBox(page)).toBeVisible();
  await expect(prayerField(page)).toHaveValue(text);
  await expect(page.getByText('Lời cầu nguyện của bạn đã được gửi.')).toHaveCount(0);
  await expect(panelMessage(page)).toHaveCount(0);
  await evidence(page, 'TC-044', 1);
  await page.unroute('**/api/temple/prayers');
  expect(await myPrayers(page)).toEqual([]);
});
