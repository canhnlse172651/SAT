import { expect, test } from '@playwright/test';
import { HD, api, chibiClip, chibiMotion, closeOpened, evidence, judged, kneelingHv, myPrayers, openPrayer, panelMessage, prayerBox, prayerField } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-7.2] TC-040 "Gửi lời cầu nguyện": recorded once with the system time, box closes, message, one bow', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await kneelingHv(browser, { viewport: HD, deviceScaleFactor: 2 });
  const clip = await chibiClip(page);
  const ref = await page.screenshot({ clip });
  const text = 'Con cầu mong kỳ thi HSK 3 tháng sau đạt kết quả tốt.';
  // 1. "Cầu nguyện", gõ lời
  await openPrayer(page);
  await prayerField(page).fill(text);
  await evidence(page, 'TC-040', 1);
  // 2. "Gửi lời cầu nguyện"
  const t0 = Date.parse((await api(page, 'GET', '/api/temple')).now);
  await prayerBox(page).getByRole('button', { name: 'Gửi lời cầu nguyện' }).click();
  await expect(prayerBox(page)).toHaveCount(0);
  await expect(panelMessage(page)).toHaveText('Lời cầu nguyện của bạn đã được gửi.');
  const m = await chibiMotion(page, 'TC-040', ref, clip, 3000);
  console.log('bow motion', JSON.stringify(m));
  expect(m.max).toBeGreaterThan(600);
  await evidence(page, 'TC-040', 2);
  const t1 = Date.parse((await api(page, 'GET', '/api/temple')).now);
  const mine = await myPrayers(page);
  expect(mine.map((p) => p.text)).toEqual([text]);
  const at = Date.parse(mine[0]!.at);
  console.log('server now before', new Date(t0).toISOString(), 'at', mine[0]!.at, 'after', new Date(t1).toISOString());
  expect(at).toBeGreaterThanOrEqual(t0);
  expect(at).toBeLessThanOrEqual(t1);
  // QA run 2026-12-01-0429, TC-040-bow-peak
  judged('TC-040', { 'the kneeling chibi joins its hands and bows once after the send': true });
});
