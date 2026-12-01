import { expect, test } from '@playwright/test';
import { HD, api, closeOpened, enterHall, evidence, myPrayers, newHv, openPrayer, openTemple, prayApi, prayerBox, prayerField, sitOn } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-8.2] TC-051 the 11th prayer of the day is refused, the box keeps "Lời 11"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: HD });
  // hôm nay đã gửi 10 lời (qua API)
  for (let i = 1; i <= 10; i++) expect((await prayApi(page, `Lời ${i}`)).status).toBe(201);
  await openTemple(page);
  await enterHall(page);
  await sitOn(page, 9);
  // 1. "Cầu nguyện", gõ "Lời 11"
  await openPrayer(page);
  await expect(prayerBox(page).getByText('Hôm nay: 10/10 lời cầu nguyện', { exact: true })).toBeVisible();
  await prayerField(page).fill('Lời 11');
  // 2. Gửi
  await prayerBox(page).getByRole('button', { name: 'Gửi lời cầu nguyện' }).click();
  await expect(prayerBox(page).getByText('Hôm nay bạn đã gửi đủ 10 lời cầu nguyện. Hãy quay lại vào ngày mai.', { exact: true })).toBeVisible();
  await expect(prayerBox(page)).toBeVisible();
  await expect(prayerField(page)).toHaveValue('Lời 11');
  await expect(page.getByText('Lời cầu nguyện của bạn đã được gửi.')).toHaveCount(0);
  await evidence(page, 'TC-051', 1);
  const mine = await myPrayers(page);
  expect(mine).toHaveLength(10);
  expect(mine.map((p) => p.text)).not.toContain('Lời 11');
  expect((await api(page, 'GET', '/api/temple')).prayersToday).toBe(10);
});
