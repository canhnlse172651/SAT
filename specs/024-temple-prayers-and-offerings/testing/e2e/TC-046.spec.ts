import { expect, test } from '@playwright/test';
import { HD, closeOpened, evidence, kneelingHv, myPrayers, openPrayer, panelMessage, prayerBox, prayerField } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-7.6] TC-046 "Gửi lời cầu nguyện" pressed 3 times quickly on a slow network records one prayer', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await kneelingHv(browser, { viewport: HD });
  let posts = 0;
  // mạng chậm: every prayer request waits 2 s
  await page.route('**/api/temple/prayers', async (r) => {
    if (r.request().method() === 'POST') {
      posts++;
      await new Promise((ok) => setTimeout(ok, 2000));
    }
    await r.continue();
  });
  const text = 'Cầu cho kỳ thi suôn sẻ.';
  await openPrayer(page);
  await prayerField(page).fill(text);
  const b = (await prayerBox(page).getByRole('button', { name: 'Gửi lời cầu nguyện' }).boundingBox())!;
  // 1. Bấm "Gửi lời cầu nguyện" 3 lần nhanh
  for (let i = 0; i < 3; i++) {
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await page.waitForTimeout(120);
  }
  await evidence(page, 'TC-046', 1);
  await expect(panelMessage(page)).toHaveText('Lời cầu nguyện của bạn đã được gửi.', { timeout: 15_000 });
  await page.waitForTimeout(3000);
  await evidence(page, 'TC-046', 2);
  console.log('POST requests', posts);
  const mine = await myPrayers(page);
  expect(mine.map((p) => p.text)).toEqual([text]);
});
